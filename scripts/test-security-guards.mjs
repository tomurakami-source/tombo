#!/usr/bin/env node
/**
 * The Tonbo Bunch LP セキュリティ＆TOCTOU回帰テスト（PND-15 正式資産化・完全オフライン実行）
 *
 * 使い方：
 *   node scripts/test-security-guards.mjs
 *
 * 検証対象（本番コード非変更・モック環境で決定論的に検証）：
 *  1. Origin 厳格検証（本番URLへの http://localhost:3000 は 403、ローカル開発の同一オリジンは 200）
 *  2. 非オブジェクト JSON（null / 配列 / 数値 / 文字列 / 破損JSON）→ 500 にならず 400
 *  3. reserve.ts の date/venue 必須＆金額フィールド非負検証 → 400
 *  4. gas/notify.js の非オブジェクト JSON・必須項目・負数金額の拒否
 *  5. gas/notify.js の LockService ロック内キャッシュ再確認（TOCTOU 同時連打重複防止）
 *  6. gas/notify.js の MailApp 例外耐性（シート書込維持＋ status: "ok" 返却）
 */

import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function loadTsFunction(relPath) {
  const fullPath = path.join(ROOT, relPath);
  const src = fs.readFileSync(fullPath, "utf-8");
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const mod = { exports: {} };
  const fn = new Function(
    "exports",
    "module",
    "fetch",
    "Request",
    "Response",
    "URL",
    "AbortSignal",
    "console",
    outputText
  );
  return (mockFetch) => {
    mod.exports = {};
    fn(mod.exports, mod, mockFetch, Request, Response, URL, AbortSignal, { error: () => {} });
    return mod.exports.onRequestPost;
  };
}

const reserveFactory = loadTsFunction("functions/api/reserve.ts");
const notifyFactory = loadTsFunction("functions/api/notify.ts");

const okFetch = async () => new Response(JSON.stringify({ status: "ok" }), { status: 200 });
const reservePost = reserveFactory(okFetch);
const notifyPost = notifyFactory(okFetch);
const env = { GAS_WEBHOOK_URL: "https://example.invalid/gas", GAS_WEBHOOK_SECRET: "secret_123456" };

// 1. Production blocks Origin: http://localhost:3000 -> 403; local same-origin -> 200
for (const [name, fn, apiPath] of [
  ["reserve", reservePost, "/api/reserve"],
  ["notify", notifyPost, "/api/notify"],
]) {
  const rProd = await fn({
    request: new Request(`https://the-tonbo-bunch.pages.dev${apiPath}`, {
      method: "POST",
      headers: { Origin: "http://localhost:3000", "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "T",
        email: "a@b.co",
        count: 1,
        date: "2027-01-30",
        venue: "高円寺グリーンアップル",
        consent: true,
      }),
    }),
    env,
  });
  assert.equal(rProd.status, 403, `${name}: prod must reject localhost:3000`);

  const rLocal = await fn({
    request: new Request(`http://localhost:3000${apiPath}`, {
      method: "POST",
      headers: { Origin: "http://localhost:3000", "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "T",
        email: "a@b.co",
        count: 1,
        date: "2027-01-30",
        venue: "高円寺グリーンアップル",
        consent: true,
      }),
    }),
    env,
  });
  assert.equal(rLocal.status, 200, `${name}: local dev same-origin localhost:3000 must succeed`);
}
console.log("[PASS] 1. Origin strict check (prod localhost->403, local same-origin->200)");

// 2. Non-object & malformed JSON -> 400 (never 500)
for (const badBody of ["null", "[]", "123", '"str"', "{bad"]) {
  for (const [name, fn, apiPath] of [
    ["reserve", reservePost, "/api/reserve"],
    ["notify", notifyPost, "/api/notify"],
  ]) {
    const r = await fn({
      request: new Request(`https://the-tonbo-bunch.pages.dev${apiPath}`, {
        method: "POST",
        headers: { Origin: "https://the-tonbo-bunch.pages.dev", "Content-Type": "application/json" },
        body: badBody,
      }),
      env,
    });
    assert.equal(r.status, 400, `${name}: body=${badBody} must return 400`);
  }
}
console.log("[PASS] 2. Non-object & malformed JSON -> 400 (0 five-hundreds)");

// 3. Missing date/venue & negative money -> 400 on reserve.ts
for (const [label, payload] of [
  ["missing date", { name: "A", email: "a@b.co", count: 1, venue: "高円寺" }],
  ["missing venue", { name: "A", email: "a@b.co", count: 1, date: "2027/1/30" }],
  ["negative ticketPriceTotal", { name: "A", email: "a@b.co", count: 1, date: "2027/1/30", venue: "高円寺", ticketPriceTotal: -100 }],
  ["negative grandTotal", { name: "A", email: "a@b.co", count: 1, date: "2027/1/30", venue: "高円寺", grandTotal: -1 }],
  ["string ticketPriceTotal", { name: "A", email: "a@b.co", count: 1, date: "2027/1/30", venue: "高円寺", ticketPriceTotal: "3000" }],
]) {
  const r = await reservePost({
    request: new Request("https://the-tonbo-bunch.pages.dev/api/reserve", {
      method: "POST",
      headers: { Origin: "https://the-tonbo-bunch.pages.dev", "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
    env,
  });
  assert.equal(r.status, 400, `reserve ${label} must return 400`);
}
console.log("[PASS] 3. reserve.ts required date/venue & non-negative money validation -> 400");

// 4. GAS vm tests (TOCTOU, non-object JSON, missing date/venue, negative price, MailApp resilience)
function createGasSandbox({ toctouRace = false, throwOnMail = false } = {}) {
  const store = new Map();
  const sheetRows = [];
  const notifyRows = [];
  let mailCount = 0;
  let locked = false;

  const makeSheet = (rows) => ({
    getLastRow: () => rows.length,
    getLastColumn: () => (rows[0] ? rows[0].length : 0),
    appendRow: (r) => rows.push(r),
    getRange: (r, c, nr, nc) => ({
      getValues: () => rows.slice(r - 1, r - 1 + nr).map((row) => row.slice(c - 1, c - 1 + nc)),
      setValues: (vals) => {
        rows[0] = vals[0];
      },
    }),
  });
  const sheet0 = makeSheet(sheetRows);
  let notifySheet = null;

  const ctx = {
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => (k === "GAS_WEBHOOK_SECRET" ? "secret_123456" : "admin@example.com"),
      }),
    },
    CacheService: {
      getScriptCache: () => ({
        get: (k) => {
          if (toctouRace && k.startsWith("dup_") && locked) return "1";
          return store.get(k) || null;
        },
        put: (k, v) => store.set(k, v),
      }),
    },
    LockService: {
      getScriptLock: () => ({
        tryLock: () => {
          locked = true;
          return true;
        },
        releaseLock: () => {
          locked = false;
        },
      }),
    },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({
        getSheets: () => [sheet0],
        getSheetByName: () => notifySheet,
        insertSheet: () => {
          notifySheet = makeSheet(notifyRows);
          return notifySheet;
        },
        getUrl: () => "https://docs.google.com/spreadsheets/d/mock",
      }),
    },
    MailApp: {
      getRemainingDailyQuota: () => 50,
      sendEmail: () => {
        if (throwOnMail) throw new Error("Service invoked too many times");
        mailCount++;
      },
    },
    Session: { getEffectiveUser: () => ({ getEmail: () => "admin@example.com" }) },
    Utilities: {
      DigestAlgorithm: { SHA_256: "sha256" },
      Charset: { UTF_8: "utf8" },
      computeDigest: (_alg, str) =>
        Array.from(crypto.createHash("sha256").update(str, "utf8").digest()),
      base64EncodeWebSafe: (bytes) => Buffer.from(bytes).toString("base64url"),
      formatDate: () => "2026120822",
    },
    ContentService: {
      MimeType: { JSON: "application/json" },
      createTextOutput: (txt) => ({
        _txt: txt,
        setMimeType() {
          return this;
        },
      }),
    },
    console: { error: () => {} },
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "gas/notify.js"), "utf-8"), ctx);
  return {
    post: (raw) => JSON.parse(ctx.doPost({ postData: { contents: raw } })._txt),
    sheetRows,
    notifyRows,
    getMailCount: () => mailCount,
  };
}

// 4a. Non-object JSON, missing date/venue, negative price in GAS
const g1 = createGasSandbox();
assert.equal(g1.post("null").status, "invalid");
assert.equal(g1.post("[]").status, "invalid");
assert.equal(
  g1.post(JSON.stringify({ token: "secret_123456", name: "A", email: "a@b.co", count: 1, venue: "V" })).status,
  "invalid"
);
assert.equal(
  g1.post(JSON.stringify({ token: "secret_123456", name: "A", email: "a@b.co", count: 1, date: "D" })).status,
  "invalid"
);
assert.equal(
  g1.post(
    JSON.stringify({
      token: "secret_123456",
      name: "A",
      email: "a@b.co",
      count: 1,
      date: "D",
      venue: "V",
      ticketPriceTotal: -50,
    })
  ).status,
  "invalid"
);
assert.equal(g1.sheetRows.length, 0);
console.log("[PASS] 4a. gas/notify.js rejects non-object JSON, missing date/venue, negative amounts");

// 4b. TOCTOU race condition -> 0 writes, 0 mails, status=ok
const gRace = createGasSandbox({ toctouRace: true });
const raceRes = gRace.post(
  JSON.stringify({
    token: "secret_123456",
    name: "A",
    email: "a@b.co",
    count: 1,
    date: "2027/1/30 OPEN 18:30",
    venue: "高円寺",
  })
);
assert.equal(raceRes.status, "ok");
assert.equal(gRace.sheetRows.length, 0, "TOCTOU race must NOT write duplicate row!");
assert.equal(gRace.getMailCount(), 0, "TOCTOU race must NOT send duplicate email!");
console.log("[PASS] 4b. gas/notify.js TOCTOU lock-internal cache re-check blocks concurrent duplicate");

// 4c. MailApp throws -> sheet row still written, status=ok (no false error)
const gMailErr = createGasSandbox({ throwOnMail: true });
const mailErrRes = gMailErr.post(
  JSON.stringify({
    token: "secret_123456",
    name: "A",
    email: "a@b.co",
    count: 1,
    date: "2027/1/30 OPEN 18:30",
    venue: "高円寺",
    ticketPriceTotal: 3000,
  })
);
assert.equal(mailErrRes.status, "ok");
assert.equal(gMailErr.sheetRows.length, 2, "header + 1 reservation row written");
console.log("[PASS] 4c. gas/notify.js preserves sheet write & returns ok even if MailApp throws");

console.log("\n✅ ALL 6 SECURITY & TOCTOU REGRESSION TESTS PASSED!");
