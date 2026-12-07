/**
 * ザ・トンボバンチ 予約通知 GAS スクリプト
 *
 * 設定手順:
 * 1. https://script.google.com で新規プロジェクト作成
 * 2. このコードを貼り付け
 * 3. LINE_CHANNEL_ACCESS_TOKEN と LINE_USER_ID を設定
 *    → 「プロジェクトの設定」→「スクリプトのプロパティ」で追加
 * 4. 「デプロイ」→「新しいデプロイ」→ 種類「ウェブアプリ」
 *    → 実行ユーザー「自分」、アクセス「全員」で公開
 * 5. 発行されたURLを .env.local / Vercel の GAS_WEBHOOK_URL に設定
 */

const LINE_CHANNEL_ACCESS_TOKEN = PropertiesService.getScriptProperties().getProperty("LINE_CHANNEL_ACCESS_TOKEN");
const LINE_USER_ID = PropertiesService.getScriptProperties().getProperty("LINE_USER_ID");

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const name = data.name || "";
    const email = data.email || "";
    const count = data.count || 1;
    const ticketType = data.ticketType === "pair" ? "ペア割" : "通常";
    const date = data.date || data.liveLabel || "";
    const venue = data.venue || data.liveVenue || "";
    const grandTotal = data.grandTotal ? `¥${Number(data.grandTotal).toLocaleString()}` : "";
    const source = data.source || "";
    const referrer = data.referrer || "";
    const submittedAt = data.submittedAt || "";

    const lines = [
      "🎸 新規予約が届きました！",
      "",
      `👤 名前: ${name}`,
      `🎫 券種・人数: ${ticketType} / ${count}名`,
      grandTotal ? `💴 当日総額(1D込): ${grandTotal}` : "",
      `📅 日時: ${date}`,
      `📍 会場: ${venue}`,
      source ? `📣 経路: ${source}` : "",
      referrer ? `🤝 紹介者: ${referrer}` : "",
      `🕐 受付時刻: ${submittedAt}`,
    ].filter(Boolean);

    sendLineMessage(lines.join("\n"));
    logToSheet({
      submittedAt,
      name,
      email,
      ticketType,
      count,
      grandTotal: data.grandTotal || "",
      date,
      venue,
      source,
      referrer,
      utmSource: data.utmSource || "",
      utmMedium: data.utmMedium || "",
      utmCampaign: data.utmCampaign || "",
    });

    return ContentService
      .createTextOutput(JSON.stringify({ status: "ok" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function sendLineMessage(text) {
  if (!LINE_CHANNEL_ACCESS_TOKEN || !LINE_USER_ID) return;

  UrlFetchApp.fetch("https://api.line.me/v2/bot/message/push", {
    method: "post",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${LINE_CHANNEL_ACCESS_TOKEN}`,
    },
    payload: JSON.stringify({
      to: LINE_USER_ID,
      messages: [{ type: "text", text }],
    }),
  });
}

function logToSheet(row) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet()?.getActiveSheet();
  if (!sheet) return;

  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "受付時刻",
      "お名前",
      "メール",
      "券種",
      "人数",
      "当日総額(1D込)",
      "日時",
      "会場",
      "経路",
      "紹介者",
      "utm_source",
      "utm_medium",
      "utm_campaign",
    ]);
  }

  sheet.appendRow([
    row.submittedAt,
    row.name,
    row.email,
    row.ticketType,
    row.count,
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

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ status: "ok" }))
    .setMimeType(ContentService.MimeType.JSON);
}
