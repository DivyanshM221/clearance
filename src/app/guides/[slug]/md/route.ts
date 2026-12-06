import { getGuide } from "@/lib/store";
import { guideToMarkdown } from "@/lib/format";

export async function GET(req: Request, ctx: RouteContext<"/guides/[slug]/md">) {
  const { slug } = await ctx.params;
  const g = await getGuide(slug);
  if (!g) return new Response("Not found", { status: 404 });
  return new Response(guideToMarkdown(g, new URL(req.url).origin), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${slug}-oauth-guide.md"`,
    },
  });
}
