/**
 * 次回ライブ・初ワンマン先行お知らせメール登録用 Cloudflare Pages Function（無料枠）
 * セキュリティ対策（DEC-051 / DEC-059）：
 *  1. 同一オリジン（Origin）厳格チェック
 *  2. 2KB ペイロード上限・メールアドレス形式・配信同意フラグ（consent === true）検証
 *  3. サーバー間共有シークレット（GAS_WEBHOOK_SECRET）を付与して GAS へ転送（Fail-Closed）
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

function matchesAllowedOrigin(origin: string): boolean {
  if (ALLOWED_ORIGINS.has(origin)) return true;
  return /^https:\/\/[a-z0-9-]+\.the-tonbo-bunch\.pages\.dev$/i.test(origin);
}

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("Origin");
  if (origin) return matchesAllowedOrigin(origin);

  const referer = request.headers.get("Referer");
  if (referer) {
    try {
      return matchesAllowedOrigin(new URL(referer).origin);
    } catch {
      return false;
    }
  }
  return false;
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
    if (!rawText || rawText.length > 2048) {
      return new Response(JSON.stringify({ status: "invalid" }), {
        status: 400,
        headers: jsonHeaders,
      });
    }

    const body = JSON.parse(rawText) as Record<string, unknown>;
    const email = clampStr(body.email, 160);
    const consent = body.consent === true;

    if (!email || !consent || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return new Response(JSON.stringify({ status: "invalid" }), {
        status: 400,
        headers: jsonHeaders,
      });
    }

    const gasUrl = context.env.GAS_WEBHOOK_URL;
    const gasSecret = context.env.GAS_WEBHOOK_SECRET;
    if (!gasUrl || !gasSecret) {
      return new Response(JSON.stringify({ status: "unavailable" }), {
        status: 503,
        headers: jsonHeaders,
      });
    }

    const sanitizedPayload = {
      action: "notify_signup",
      email,
      consent: true,
      source: clampStr(body.source, 64) || "lp_notify_section",
      utmSource: clampStr(body.utmSource, 64),
      utmMedium: clampStr(body.utmMedium, 64),
      utmCampaign: clampStr(body.utmCampaign, 64),
      submittedAt: clampStr(body.submittedAt, 40),
      token: gasSecret,
    };

    const gasRes = await fetch(gasUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sanitizedPayload),
    });

    if (!gasRes.ok) {
      return new Response(JSON.stringify({ status: "error" }), {
        status: 502,
        headers: jsonHeaders,
      });
    }

    const gasJson = (await gasRes.json().catch(() => null)) as { status?: string } | null;
    if (!gasJson || gasJson.status !== "ok") {
      return new Response(JSON.stringify({ status: "error" }), {
        status: 502,
        headers: jsonHeaders,
      });
    }

    return new Response(JSON.stringify({ status: "ok" }), {
      status: 200,
      headers: jsonHeaders,
    });
  } catch (error) {
    console.error("Notify signup webhook failed:", error);
    return new Response(JSON.stringify({ status: "error" }), {
      status: 500,
      headers: jsonHeaders,
    });
  }
};
