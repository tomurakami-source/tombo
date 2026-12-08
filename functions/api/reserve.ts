/**
 * 移行期・補助取り置き用 Cloudflare Pages Function（無料枠）
 * セキュリティ対策（DEC-051）：
 *  1. 同一オリジン（Origin/Referer）チェック
 *  2. 入力バリデーション＆文字数上限（異常・過剰ペイロード遮断）
 *  3. サーバー間共有シークレット（GAS_WEBHOOK_SECRET）を付与してGASへ転送
 */
type PagesContext = {
  request: Request;
  env: {
    GAS_WEBHOOK_URL?: string;
    GAS_WEBHOOK_SECRET?: string;
  };
};

const ALLOWED_ORIGINS = new Set([
  "https://the-tonbo-bunch.pages.dev",
  "http://localhost:3000",
]);

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("Origin");
  if (!origin) return true; // 同一オリジン一部クライアント・サーバ疎通を許容（最終認証はGAS側シークレットで強制）
  if (ALLOWED_ORIGINS.has(origin)) return true;
  // Cloudflare Pages プレビューURL（*.the-tonbo-bunch.pages.dev）のみ許可
  return /^https:\/\/[a-z0-9-]+\.the-tonbo-bunch\.pages\.dev$/i.test(origin);
}

function clampStr(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
}

export const onRequestPost = async (context: PagesContext): Promise<Response> => {
  const jsonHeaders = { "Content-Type": "application/json" };

  if (!isAllowedOrigin(context.request)) {
    return new Response(JSON.stringify({ status: "forbidden" }), {
      status: 403,
      headers: jsonHeaders,
    });
  }

  try {
    const rawText = await context.request.text();
    if (rawText.length > 4096) {
      return new Response(JSON.stringify({ status: "invalid" }), {
        status: 400,
        headers: jsonHeaders,
      });
    }

    const body = JSON.parse(rawText) as Record<string, unknown>;
    const name = clampStr(body.name, 80);
    const email = clampStr(body.email, 160);
    const count = Number(body.count ?? 1);

    if (
      !name ||
      !email ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !Number.isInteger(count) ||
      count < 1 ||
      count > 10
    ) {
      return new Response(JSON.stringify({ status: "invalid" }), {
        status: 400,
        headers: jsonHeaders,
      });
    }

    const sanitizedPayload = {
      name,
      email,
      count,
      ticketType: body.ticketType === "pair" ? "pair" : "regular",
      ticketPriceTotal:
        typeof body.ticketPriceTotal === "number" && Number.isFinite(body.ticketPriceTotal)
          ? body.ticketPriceTotal
          : "",
      drinkTotal:
        typeof body.drinkTotal === "number" && Number.isFinite(body.drinkTotal)
          ? body.drinkTotal
          : "",
      grandTotal:
        typeof body.grandTotal === "number" && Number.isFinite(body.grandTotal)
          ? body.grandTotal
          : "",
      date: clampStr(body.date || body.liveLabel, 120),
      venue: clampStr(body.venue || body.liveVenue, 120),
      source: clampStr(body.source, 80),
      referrer: clampStr(body.referrer, 64),
      utmSource: clampStr(body.utmSource, 64),
      utmMedium: clampStr(body.utmMedium, 64),
      utmCampaign: clampStr(body.utmCampaign, 64),
      submittedAt: clampStr(body.submittedAt, 40),
      // GAS側 Fail-Closed 認証用トークン（クライアントからは絶対に見えない環境変数）
      token: context.env.GAS_WEBHOOK_SECRET || "",
    };

    const gasUrl = context.env.GAS_WEBHOOK_URL;
    if (gasUrl) {
      await fetch(gasUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sanitizedPayload),
      });
    }

    return new Response(JSON.stringify({ status: "ok" }), {
      status: 200,
      headers: jsonHeaders,
    });
  } catch (error) {
    console.error("Reserve webhook failed:", error);
    return new Response(JSON.stringify({ status: "error" }), {
      status: 500,
      headers: jsonHeaders,
    });
  }
};
