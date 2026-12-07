/**
 * 移行期・補助取り置き用 Cloudflare Pages Function（無料枠）
 * ※基本方針は TIGET 一本化（GAS保守不要）。
 * 公演 frontmatter で enableReserveForm: true を指定した移行期のみ利用します。
 */
type PagesContext = {
  request: Request;
  env: { GAS_WEBHOOK_URL?: string };
};

export const onRequestPost = async (context: PagesContext): Promise<Response> => {
  try {
    const body = await context.request.json();
    const gasUrl = context.env.GAS_WEBHOOK_URL;
    if (gasUrl) {
      await fetch(gasUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    }
    return new Response(JSON.stringify({ status: "ok" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("GAS notification failed:", error);
    return new Response(JSON.stringify({ status: "ok" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }
};
