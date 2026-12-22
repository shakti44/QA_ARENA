// Fixed status codes for the element playground's "broken links" page.
const ALLOWED = new Set([200, 301, 404, 500]);

export async function GET(_: Request, { params }: { params: Promise<{ code: string }> }) {
  const code = Number((await params).code);
  if (!ALLOWED.has(code)) return new Response("Unsupported status", { status: 400 });
  if (code === 301) return new Response(null, { status: 301, headers: { Location: "/lab/web/playground" } });
  return new Response(`Status ${code}`, { status: code, headers: { "Content-Type": "text/plain" } });
}
