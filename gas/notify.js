/**
 * The Tonbo Bunch ライブ予約管理 GAS スクリプト（セキュリティ強化版・DEC-051）
 *
 * 【セキュリティ対策】
 *  1. Fail-Closed 共有シークレット認証（GAS_WEBHOOK_SECRET 未設定または不一致は即拒否）
 *  2. スプレッドシート数式インジェクション対策（先頭 = / + / - / @ 等を無害化）
 *  3. 入力必須・文字数・人数上限チェック（スパム・異常データ遮断）
 *  4. 最小レスポンス返却（doGet に内部情報を含めない）
 *
 * 【更新手順（既存デプロイURLを維持したまま60秒で反映）】
 * 1. Apps Script 左メニュー「プロジェクトの設定（歯車）」→「スクリプト プロパティ」→「スクリプト プロパティを追加」
 *    - プロパティ: GAS_WEBHOOK_SECRET
 *    - 値: （ご案内した64文字のランダムトークン）
 *    →「スクリプト プロパティを保存」
 * 2. エディタのコード全文をこのファイルの内容へ上書き保存（Cmd + S）
 * 3. 右上「デプロイ」→「デプロイを管理」→ 鉛筆アイコン（編集）→ バージョン「新バージョン」→「デプロイ」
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

function doPost(e) {
  try {
    const props = PropertiesService.getScriptProperties();
    const expectedSecret = props.getProperty("GAS_WEBHOOK_SECRET") || "";
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : "";
    if (!raw || raw.length > 4096) {
      return jsonOut({ status: "invalid" });
    }

    const data = JSON.parse(raw);

    // Fail-Closed：シークレット未設定または不一致のリクエストは記録・メール送信せず即拒否
    if (!expectedSecret || !safeEqual(String(data.token || ""), expectedSecret)) {
      return jsonOut({ status: "unauthorized" });
    }

    const name = safeCell(data.name, 80);
    const email = safeCell(data.email, 160);
    const count = Number(data.count || 0);
    if (!name || !email || !Number.isInteger(count) || count < 1 || count > 10) {
      return jsonOut({ status: "invalid" });
    }

    const submittedAt = safeCell(
      data.submittedAt || Utilities.formatDate(new Date(), "Asia/Tokyo", "yyyy/MM/dd HH:mm:ss"),
      40
    );
    const ticketType = data.ticketType === "pair" ? "ペア割" : "通常";
    const ticketPriceTotal =
      data.ticketPriceTotal !== undefined && data.ticketPriceTotal !== "" && Number.isFinite(Number(data.ticketPriceTotal))
        ? Number(data.ticketPriceTotal)
        : "";
    const grandTotal =
      data.grandTotal !== undefined && data.grandTotal !== "" && Number.isFinite(Number(data.grandTotal))
        ? Number(data.grandTotal)
        : "";
    const date = safeCell(data.date || data.liveLabel, 120);
    const venue = safeCell(data.venue || data.liveVenue, 120);
    const source = safeCell(data.source, 80);
    const referrer = safeCell(data.referrer, 64);
    const utmSource = safeCell(data.utmSource, 64);
    const utmMedium = safeCell(data.utmMedium, 64);
    const utmCampaign = safeCell(data.utmCampaign, 64);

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
    };

    // Bot連打・二重クリック対策（同一メアド×公演は60秒以内の重複登録をスキップ＆1時間あたり通知上限30件）
    const cache = CacheService.getScriptCache();
    const dedupKey = "dup_" + Utilities.base64EncodeWebSafe(email + "|" + date).slice(0, 60);
    if (cache.get(dedupKey)) {
      return jsonOut({ status: "ok" });
    }
    cache.put(dedupKey, "1", 60);

    logToSheet(row);

    const hrCount = Number(cache.get("mail_hr_count") || "0");
    if (hrCount < 30) {
      sendNotificationEmail(row);
      cache.put("mail_hr_count", String(hrCount + 1), 3600);
    }

    return jsonOut({ status: "ok" });
  } catch (err) {
    // 内部エラー詳細はレスポンスへ漏洩させない
    console.error("doPost error:", err);
    return jsonOut({ status: "error" });
  }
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
  ]);
}

function sendNotificationEmail(row) {
  const props = PropertiesService.getScriptProperties();
  const to = props.getProperty("NOTIFY_EMAIL") || Session.getEffectiveUser().getEmail();
  if (!to) return;

  const subject = `🎸【新規ライブ予約】${row.name}様（${row.count}名）｜${row.venue}`;
  const body = [
    "The Tonbo Bunch 公式LPから新規の取り置き予約が届きました。",
    "",
    `■ お名前：${row.name} 様`,
    `■ メール：${row.email}`,
    `■ 券種・人数：${row.ticketType} / ${row.count}名`,
    row.ticketPriceTotal !== "" ? `■ チケット小計：¥${Number(row.ticketPriceTotal).toLocaleString()}（＋別途ドリンク代）` : "",
    `■ 公演日時：${row.date}`,
    `■ 会場：${row.venue}`,
    row.source ? `■ 知ったきっかけ：${row.source}` : "",
    row.referrer ? `■ 紹介者：${row.referrer}` : "",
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

function doGet() {
  return jsonOut({ status: "ok" });
}
