// GET /j/:slug — a tiny page with this jar's own link-preview tags, then it opens the jar.
// Social apps read these tags; people get sent straight to the story.
import { getDatabase } from "@netlify/database";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export default async (req, context) => {
  const slug = String(context.params?.slug || "").toLowerCase();
  const origin = new URL(req.url).origin;
  if (!/^[a-z0-9]{6,16}$/.test(slug)) return Response.redirect(`${origin}/`, 302);
  let row;
  try { [row] = await getDatabase().sql`SELECT name, jar_name, headline, aura, (og_png IS NOT NULL) AS has_og FROM jars WHERE slug = ${slug} AND hidden = FALSE`; } catch { row = null; }
  if (!row) return Response.redirect(`${origin}/`, 302);
  const target = `${origin}/#j=${slug}`;
  const title = `${row.name}'s 2026 wrapped: ${row.jar_name || "a year in a jar"}`;
  const desc = `${row.headline || "A year in a jar"}${row.aura ? `. Aura: ${row.aura}.` : ""} Make yours at jamjar wrapped.`;
  const img = row.has_og ? `${origin}/api/jars/${slug}/og` : `${origin}/og-wrapped.png`;
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="jamjar wrapped">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(`${origin}/j/${slug}`)}">
<meta property="og:image" content="${esc(img)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(title)}">
<meta name="twitter:card" content="summary_large_image">
<meta http-equiv="refresh" content="0; url=${esc(target)}">
<link rel="canonical" href="${esc(`${origin}/j/${slug}`)}">
</head><body style="font-family:system-ui;background:#FFD6E8;color:#2A1033;padding:40px">
<p>Opening ${esc(row.name)}'s jar… <a href="${esc(target)}">tap here if it doesn't open</a>.</p>
<script>location.replace(${JSON.stringify(target)})</script>
</body></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" } });
};

export const config = { path: "/j/:slug" };
