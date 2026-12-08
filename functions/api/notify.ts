/**
 * 次回ライブ・初ワンマン先行お知らせメール登録用 Cloudflare Pages Function（無料枠）
 * セキュリティ対策（DEC-051 / DEC-059）：
 *  1. 同一オリジン厳格検証（本番での localhost 許可を廃止・同一オリジンと明示ドメインのみ許可）
 *  2. 2KB ペイロード上限・JSONオブジェクト型ガード・メール形式＆配信同意フラグ（consent === true）検証
 *  3. サーバー間共有シークレット（GAS_WEBHOOK_SECRET）付与＆10秒タイムアウト＆Fail-Closed
 */
type PagesContext = {
  request: Request;
  env: {
    GAS_WEBHOOK_URL?: string;
    GAS_WEBHOOK_SECRET?: string;
  };
};

const ALLOWED_ORIGINS = new Set(["https://the-tonbo-bunch.pages.dev"]);

function matchesAllowedOrigin(origin: string, requestUrl: string): boolean {
  try {
    if (origin === new URL(requestUrl).origin) return true;
  } catch {
    // malformed request URL falls through to explicit allowlist
  }
  if (ALLOWED_ORIGINS.has(origin)) return true;
  return /^https:\/\/[a-z0-9-]+\.the-tonbo-bunch\.pages\.dev$/i.test(origin);
}

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("Origin");
  if (origin) return matchesAllowedOrigin(origin, request.url);

  const referer = request.headers.get("Referer");
  if (referer) {
    try {
      return matchesAllowedOrigin(new URL(referer).origin, request.url);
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

function parseJsonObject(rawText: string): Record<string, unknown> | null {
  try {
    const parsed: unknown = JSON.parse(rawText);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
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

    const body = parseJsonObject(rawText);
    if (!body) {
      return new Response(JSON.stringify({ status: "invalid" }), {
        status: 400,
        headers: jsonHeaders,
      });
    }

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
      signal: AbortSignal.timeout(10000),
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
    const errName = error instanceof Error ? error.name : "UnknownError";
    console.error("Notify signup webhook failed:", errName);
    return new Response(JSON.stringify({ status: "error" }), {
      status: 500,
      headers: jsonHeaders,
    });
  }
};
