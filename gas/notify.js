/**
 * The Tonbo Bunch ライブ予約＆お知らせメール管理 GAS スクリプト（セキュリティ強化版・DEC-051 / DEC-059）
 *
 * 【セキュリティ対策】
 *  1. Fail-Closed 共有シークレット認証（GAS_WEBHOOK_SECRET 未設定または不一致は即拒否）
 *  2. スプレッドシート数式インジェクション対策（先頭 = / + / - / @ 等を無害化）
 *  3. 入力必須・文字数・人数上限・メール形式・配信同意チェック（スパム・異常データ遮断）
 *  4. 排他制御（LockService）＋書込成功後の重複防止キャッシュ＋時間バケット通知上限（30通/時）
 *  5. 特定電子メール法準拠の同意証跡列（「同意確認」）記録＆最小レスポンス返却
 *
 * 【更新手順（既存デプロイURLを維持したまま60秒で反映）】
 * 1. Apps Script エディタのコード全文をこのファイルの内容へ上書き保存（Cmd + S）
 *    ※スクリプト プロパティ（GAS_WEBHOOK_SECRET）は既に設定済みなら変更不要です
 * 2. 右上「デプロイ」→「デプロイを管理」→ 鉛筆アイコン（編集）→ バージョン「新バージョン」→「デプロイ」
 *    ※「デプロイを管理」から更新するとウェブアプリURLは変わらないため、Cloudflare側のURL再設定不要です！
 */

const SHEET_HEADERS = [
  "受付時刻",
  "お名前",
  "メールアドレス",
  "券種",
  "人数",
  "チケット小計",
  "当日総額",
  "公演日時",
  "会場",
  "知ったきっかけ",
  "紹介者",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "次回案内希望",
];

const NOTIFY_SHEET_NAME = "お知らせ登録";
const NOTIFY_HEADERS = [
  "登録時刻",
  "メールアドレス",
  "登録経路",
  "同意確認",
  "utm_source",
  "utm_medium",
  "utm_campaign",
];

/** スプレッドシート数式インジェクション対策（CSV/Formula Injection 防御） */
function safeCell(val, maxLen) {
  const s = String(val === undefined || val === null ? "" : val)
    .replace(/[\r\n]+/g, " ")
    .trim()
    .slice(0, maxLen || 200);
  if (/^[=+\-@\t\r]/.test(s)) {
    return "'" + s;
  }
  return s;
}

/** 定数時間に近いトークン比較（タイミング攻撃軽減） */
function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length === 0 || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function isValidEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function hashKey(prefix, rawInput) {
  const bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(rawInput),
    Utilities.Charset.UTF_8
  );
  return prefix + Utilities.base64EncodeWebSafe(bytes);
}

/** 時間バケット単位（JST YYYYMMDDHH）の通知上限ガード（TTLドリフト防止） */
function consumeMailQuota(cache) {
  const bucketKey = "mail_hr_" + Utilities.formatDate(new Date(), "Asia/Tokyo", "yyyyMMddHH");
  const count = Number(cache.get(bucketKey) || "0");
  if (count >= 30) return false;
  cache.put(bucketKey, String(count + 1), 3900);
  return true;
}

function isPlainObject(val) {
  return Boolean(val) && typeof val === "object" && !Array.isArray(val);
}

function parseOptionalNonNegativeNumber(val) {
  if (val === undefined || val === null || val === "") {
    return { ok: true, value: "" };
  }
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) {
    return { ok: false, value: "" };
  }
  return { ok: true, value: n };
}

function doPost(e) {
  try {
    const props = PropertiesService.getScriptProperties();
    const expectedSecret = props.getProperty("GAS_WEBHOOK_SECRET") || "";
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : "";
    if (!raw || raw.length > 4096) {
      return jsonOut({ status: "invalid" });
    }

    let data;
    try {
      data = JSON.parse(raw);
    } catch (_parseErr) {
      return jsonOut({ status: "invalid" });
    }
    if (!isPlainObject(data)) {
      return jsonOut({ status: "invalid" });
    }

    // Fail-Closed：シークレット未設定または不一致のリクエストは記録・メール送信せず即拒否
    if (!expectedSecret || !safeEqual(String(data.token || ""), expectedSecret)) {
      return jsonOut({ status: "unauthorized" });
    }

    if (data.action === "notify_signup") {
      return handleNotifySignup(data);
    }

    return handleReservation(data);
  } catch (err) {
    console.error("doPost error:", err);
    return jsonOut({ status: "error" });
  }
}

function handleNotifySignup(data) {
  const rawEmail = String(data.email || "").trim().slice(0, 160);
  if (!isValidEmail(rawEmail) || data.consent !== true) {
    return jsonOut({ status: "invalid" });
  }

  const email = safeCell(rawEmail, 160);
  const submittedAt = safeCell(
    data.submittedAt || Utilities.formatDate(new Date(), "Asia/Tokyo", "yyyy/MM/dd HH:mm:ss"),
    40
  );
  const source = safeCell(data.source || "lp_notify_section", 64);
  const utmSource = safeCell(data.utmSource, 64);
  const utmMedium = safeCell(data.utmMedium, 64);
  const utmCampaign = safeCell(data.utmCampaign, 64);

  const cache = CacheService.getScriptCache();
  const dedupKey = hashKey("notify_", rawEmail.toLowerCase());
  if (cache.get(dedupKey)) {
    return jsonOut({ status: "ok" });
  }

  const entry = {
    submittedAt,
    email,
    source,
    consentProof: "同意済(LP)",
    utmSource,
    utmMedium,
    utmCampaign,
  };

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) {
    return jsonOut({ status: "busy" });
  }

  let added = false;
  let skippedByDedup = false;
  try {
    // TOCTOU競合対策：ロック取得後に重複キャッシュを再検証
    if (cache.get(dedupKey)) {
      skippedByDedup = true;
    } else {
      added = logNotifySignup(entry);
      // 書込成功後のみ60秒重複ガードをセット（障害時リトライでのロストを防止）
      cache.put(dedupKey, "1", 60);
    }
  } finally {
    lock.releaseLock();
  }

  if (skippedByDedup) {
    return jsonOut({ status: "ok" });
  }

  if (added && consumeMailQuota(cache)) {
    try {
      if (MailApp.getRemainingDailyQuota() > 5) {
        sendNotifySignupEmail(entry);
      }
    } catch (mailErr) {
      console.error("Notify email failed after sheet write:", mailErr);
    }
  }

  return jsonOut({ status: "ok" });
}

function handleReservation(data) {
  const name = safeCell(data.name, 80);
  const rawEmail = String(data.email || "").trim().slice(0, 160);
  const email = safeCell(rawEmail, 160);
  const date = safeCell(data.date || data.liveLabel, 120);
  const venue = safeCell(data.venue || data.liveVenue, 120);
  const count = Number(data.count || 0);
  const ticketPriceParsed = parseOptionalNonNegativeNumber(data.ticketPriceTotal);
  const grandTotalParsed = parseOptionalNonNegativeNumber(data.grandTotal);

  if (
    !name ||
    !isValidEmail(rawEmail) ||
    !date ||
    !venue ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > 10 ||
    !ticketPriceParsed.ok ||
    !grandTotalParsed.ok
  ) {
    return jsonOut({ status: "invalid" });
  }

  const submittedAt = safeCell(
    data.submittedAt || Utilities.formatDate(new Date(), "Asia/Tokyo", "yyyy/MM/dd HH:mm:ss"),
    40
  );
  const ticketType = data.ticketType === "pair" ? "ペア割" : "通常";
  const ticketPriceTotal = ticketPriceParsed.value;
  const grandTotal = grandTotalParsed.value;
  const source = safeCell(data.source, 80);
  const referrer = safeCell(data.referrer, 64);
  const utmSource = safeCell(data.utmSource, 64);
  const utmMedium = safeCell(data.utmMedium, 64);
  const utmCampaign = safeCell(data.utmCampaign, 64);
  const optInNews = data.optInNews === true;

  const row = {
    submittedAt,
    name,
    email,
    ticketType,
    count,
    ticketPriceTotal,
    grandTotal,
    date,
    venue,
    source,
    referrer,
    utmSource,
    utmMedium,
    utmCampaign,
    optInNewsLabel: optInNews ? "希望する" : "希望しない",
  };

  const cache = CacheService.getScriptCache();
  const dedupKey = hashKey("dup_", rawEmail.toLowerCase() + "|" + date + "|" + venue);
  if (cache.get(dedupKey)) {
    return jsonOut({ status: "ok" });
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) {
    return jsonOut({ status: "busy" });
  }

  let skippedByDedup = false;
  try {
    // TOCTOU競合対策：ロック取得後に重複キャッシュを再検証
    if (cache.get(dedupKey)) {
      skippedByDedup = true;
    } else {
      logToSheet(row);

      // 予約時に次回案内オプトインを希望した方も「お知らせ登録」タブへ同意証跡付きで自動同期
      if (optInNews) {
        logNotifySignup({
          submittedAt,
          email,
          source: "reserve_form_optin",
          consentProof: "同意済(予約フォーム)",
          utmSource,
          utmMedium,
          utmCampaign,
        });
      }

      // 書込成功後のみ60秒重複ガードをセット
      cache.put(dedupKey, "1", 60);
    }
  } finally {
    lock.releaseLock();
  }

  if (skippedByDedup) {
    return jsonOut({ status: "ok" });
  }

  if (consumeMailQuota(cache)) {
    try {
      if (MailApp.getRemainingDailyQuota() > 5) {
        sendNotificationEmail(row);
      }
    } catch (mailErr) {
      console.error("Reservation email failed after sheet write:", mailErr);
    }
  }

  return jsonOut({ status: "ok" });
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function logToSheet(row) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error("Active spreadsheet not found");
  const sheet = ss.getSheets()[0];

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(SHEET_HEADERS);
  } else if (sheet.getLastColumn() < SHEET_HEADERS.length) {
    sheet.getRange(1, 1, 1, SHEET_HEADERS.length).setValues([SHEET_HEADERS]);
  }

  sheet.appendRow([
    row.submittedAt,
    row.name,
    row.email,
    row.ticketType,
    row.count,
    row.ticketPriceTotal,
    row.grandTotal,
    row.date,
    row.venue,
    row.source,
    row.referrer,
    row.utmSource,
    row.utmMedium,
    row.utmCampaign,
    row.optInNewsLabel,
  ]);
}

function logNotifySignup(entry) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error("Active spreadsheet not found");
  let sheet = ss.getSheetByName(NOTIFY_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(NOTIFY_SHEET_NAME);
    sheet.appendRow(NOTIFY_HEADERS);
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(NOTIFY_HEADERS);
  } else if (sheet.getLastColumn() < NOTIFY_HEADERS.length) {
    sheet.getRange(1, 1, 1, NOTIFY_HEADERS.length).setValues([NOTIFY_HEADERS]);
  }

  // 既存メールアドレスの重複追記を防止
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    const existing = sheet.getRange(2, 2, lastRow - 1, 1).getValues();
    const targetLower = String(entry.email).replace(/^'/, "").toLowerCase();
    for (let i = 0; i < existing.length; i++) {
      if (String(existing[i][0] || "").trim().toLowerCase() === targetLower) {
        return false;
      }
    }
  }

  sheet.appendRow([
    entry.submittedAt,
    entry.email,
    entry.source,
    entry.consentProof || "同意済",
    entry.utmSource,
    entry.utmMedium,
    entry.utmCampaign,
  ]);
  return true;
}

function sendNotificationEmail(row) {
  const props = PropertiesService.getScriptProperties();
  const to = props.getProperty("NOTIFY_EMAIL") || Session.getEffectiveUser().getEmail();
  if (!to) return;

  const hasDrinkIncluded =
    row.ticketPriceTotal !== "" &&
    row.grandTotal !== "" &&
    Number(row.grandTotal) > Number(row.ticketPriceTotal);

  const priceLine =
    row.ticketPriceTotal === ""
      ? ""
      : hasDrinkIncluded
        ? `■ 当日お支払総額：¥${Number(row.grandTotal).toLocaleString()}（チケット ¥${Number(row.ticketPriceTotal).toLocaleString()}＋ドリンク代込）`
        : `■ チケット小計：¥${Number(row.ticketPriceTotal).toLocaleString()}（＋別途ドリンク代）`;

  const subject = `🎸【新規ライブ予約】${row.name}様（${row.count}名）｜${row.date} ${row.venue}`;
  const body = [
    "The Tonbo Bunch 公式LPから新規の取り置き予約が届きました。",
    "",
    `■ お名前：${row.name} 様`,
    `■ メール：${row.email}`,
    `■ 券種・人数：${row.ticketType} / ${row.count}名`,
    priceLine,
    `■ 公演日時：${row.date}`,
    `■ 会場：${row.venue}`,
    row.source ? `■ 知ったきっかけ：${row.source}` : "",
    row.referrer ? `■ 紹介者：${row.referrer}` : "",
    `■ 次回先行案内：${row.optInNewsLabel}`,
    row.utmSource ? `■ 流入UTM：${row.utmSource} / ${row.utmMedium} / ${row.utmCampaign}` : "",
    `■ 受付時刻：${row.submittedAt}`,
    "",
    `▼ 予約管理シート：${SpreadsheetApp.getActiveSpreadsheet().getUrl()}`,
  ]
    .filter((line) => line !== "")
    .join("\n");

  MailApp.sendEmail({
    to,
    subject,
    body,
  });
}

function sendNotifySignupEmail(entry) {
  const props = PropertiesService.getScriptProperties();
  const to = props.getProperty("NOTIFY_EMAIL") || Session.getEffectiveUser().getEmail();
  if (!to) return;

  const subject = "📬【お知らせメール新規登録】The Tonbo Bunch 公式LP";
  const body = [
    "The Tonbo Bunch 公式LPから次回ライブお知らせメールの新規登録が届きました。",
    "",
    `■ メール：${entry.email}`,
    `■ 登録経路：${entry.source}`,
    `■ 同意確認：${entry.consentProof}`,
    entry.utmSource ? `■ 流入UTM：${entry.utmSource} / ${entry.utmMedium} / ${entry.utmCampaign}` : "",
    `■ 登録時刻：${entry.submittedAt}`,
    "",
    `▼ 管理シート（「${NOTIFY_SHEET_NAME}」タブ）：${SpreadsheetApp.getActiveSpreadsheet().getUrl()}`,
  ]
    .filter((line) => line !== "")
    .join("\n");

  MailApp.sendEmail({
    to,
    subject,
    body,
  });
}

function doGet() {
  return jsonOut({ status: "ok" });
}
