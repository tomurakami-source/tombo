/**
 * The Tonbo Bunch ライブ予約管理 GAS スクリプト（スプレッドシート追記＋Gmail通知版）
 *
 * 【設定手順（初回60秒）】
 * 1. Googleスプレッドシート「The Tonbo Bunch_ライブ予約管理」を開く
 * 2. 上部メニュー「拡張機能」→「Apps Script」を開く
 * 3. エディタの既存コードをすべて消し、このファイル全文を貼り付けて保存（Cmd+S）
 * 4. 右上「デプロイ」→「新しいデプロイ」→ 種類の歯車から「ウェブアプリ」を選択
 *    - 説明: ライブ予約受付 v1
 *    - 次のユーザーとして実行: 自分
 *    - アクセスできるユーザー: 全員
 * 5. 「デプロイ」→ 権限承認（「詳細」→「（プロジェクト名）に移動」→「許可」）
 * 6. 表示された「ウェブアプリ URL（https://script.google.com/macros/s/.../exec）」をコピーし、
 *    チャットへ貼り付けていただければ、.env.local と Cloudflare Pages シークレットを即時差し替えます。
 *
 * ※通知先メールアドレスを変更したい場合のみ、「プロジェクトの設定」→「スクリプト プロパティ」に
 *   NOTIFY_EMAIL = 通知先メールアドレス を追加してください（未設定時はデプロイした自分のGmailへ届きます）。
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

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    const data = JSON.parse(raw);

    const submittedAt =
      data.submittedAt ||
      Utilities.formatDate(new Date(), "Asia/Tokyo", "yyyy/MM/dd HH:mm:ss");
    const name = data.name || "";
    const email = data.email || "";
    const count = Number(data.count || 1);
    const ticketType = data.ticketType === "pair" ? "ペア割" : "通常";
    const ticketPriceTotal =
      data.ticketPriceTotal !== undefined && data.ticketPriceTotal !== ""
        ? Number(data.ticketPriceTotal)
        : "";
    const grandTotal =
      data.grandTotal !== undefined && data.grandTotal !== ""
        ? Number(data.grandTotal)
        : "";
    const date = data.date || data.liveLabel || "";
    const venue = data.venue || data.liveVenue || "";
    const source = data.source || "";
    const referrer = data.referrer || "";
    const utmSource = data.utmSource || "";
    const utmMedium = data.utmMedium || "";
    const utmCampaign = data.utmCampaign || "";

    logToSheet({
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
    });

    sendNotificationEmail({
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
    });

    return ContentService.createTextOutput(
      JSON.stringify({ status: "ok" })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ status: "error", message: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function logToSheet(row) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error("Active spreadsheet not found (container-bound script required)");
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
  return ContentService.createTextOutput(
    JSON.stringify({ status: "ok", service: "tonbo-reserve-gas" })
  ).setMimeType(ContentService.MimeType.JSON);
}
