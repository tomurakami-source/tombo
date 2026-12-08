/**
 * 移行期・補助取り置き用 Cloudflare Pages Function（無料枠）
 * セキュリティ対策（DEC-051 / DEC-059 / DEC-062）：
 *  1. 同一オリジン厳格検証（Origin 必須、欠落時は Referer のオリジン一致のみ許可／本番での localhost 許可を廃止）
 *  2. 4KB ペイロード上限・JSONオブジェクト型ガード・必須項目（name/email/date/venue/count）・金額非負チェック
 *  3. サーバー間共有シークレット（GAS_WEBHOOK_SECRET）付与＆10秒タイムアウト＆Fail-Closed（未設定=503 / 上流失敗=502）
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
    // 同一オリジン判定（ローカル開発時の http://localhost:3000 や将来の独自ドメインにも安全追従）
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

/** 任意金額フィールドの厳格検証（未指定/空文字は ""、数値は 0 以上の有限数のみ許可、それ以外は不正） */
function parseOptionalNonNegativeAmount(val: unknown): { ok: true; value: number | "" } | { ok: false } {
  if (val === undefined || val === null || val === "") {
    return { ok: true, value: "" };
  }
  if (typeof val !== "number" || !Number.isFinite(val) || val < 0) {
    return { ok: false };
  }
  return { ok: true, value: val };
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
    if (!rawText || rawText.length > 4096) {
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

    const name = clampStr(body.name, 80);
    const email = clampStr(body.email, 160);
    const date = clampStr(body.date || body.liveLabel, 120);
    const venue = clampStr(body.venue || body.liveVenue, 120);
    const count = Number(body.count ?? 1);

    const ticketPriceParsed = parseOptionalNonNegativeAmount(body.ticketPriceTotal);
    const drinkTotalParsed = parseOptionalNonNegativeAmount(body.drinkTotal);
    const grandTotalParsed = parseOptionalNonNegativeAmount(body.grandTotal);

    if (
      !name ||
      !email ||
      !date ||
      !venue ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !Number.isInteger(count) ||
      count < 1 ||
      count > 10 ||
      !ticketPriceParsed.ok ||
      !drinkTotalParsed.ok ||
      !grandTotalParsed.ok
    ) {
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
      name,
      email,
      count,
      ticketType: body.ticketType === "pair" ? "pair" : "regular",
      ticketPriceTotal: ticketPriceParsed.value,
      drinkTotal: drinkTotalParsed.value,
      grandTotal: grandTotalParsed.value,
      date,
      venue,
      source: clampStr(body.source, 80),
      referrer: clampStr(body.referrer, 64),
      optInNews: body.optInNews === true,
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
    console.error("Reserve webhook failed:", errName);
    return new Response(JSON.stringify({ status: "error" }), {
      status: 500,
      headers: jsonHeaders,
    });
  }
};
