// The jar shelf: Netlify Database stores every finished jar so share links stay short,
// and visitors can opt in to put theirs on the public shelf and heart other jars.
import { getDatabase } from "@netlify/database";

const json = (body, status = 200, cache = "no-store") =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": cache } });

const SLUG = /^[a-z0-9]{6,16}$/;

export default async (req, context) => {
  const db = getDatabase();
  const { slug, action } = context.params || {};

  if (!slug) {
    if (req.method !== "GET") return json({ error: "Use GET." }, 405);
    const [{ count }] = await db.sql`SELECT COUNT(*)::int AS count FROM jars WHERE hidden = FALSE`;
    const jars = await db.sql`
      SELECT slug, name, jar_name, headline, aura, hearts, data->'top_three' AS top_three, created_at
      FROM jars WHERE on_shelf = TRUE AND hidden = FALSE
      ORDER BY created_at DESC LIMIT 60`;
    return json({ count, jars }, 200, "public, max-age=0, must-revalidate");
  }

  if (!SLUG.test(slug)) return json({ error: "No jar here." }, 404);

  if (!action) {
    if (req.method !== "GET") return json({ error: "Use GET." }, 405);
    const [row] = await db.sql`SELECT slug, data, on_shelf, hearts FROM jars WHERE slug = ${slug} AND hidden = FALSE`;
    if (!row) return json({ error: "That jar rolled away." }, 404);
    return json({ slug: row.slug, on_shelf: row.on_shelf, hearts: row.hearts, ...row.data });
  }

  if (req.method !== "POST") return json({ error: "Use POST." }, 405);
  if (action === "shelf") {
    const [row] = await db.sql`UPDATE jars SET on_shelf = TRUE WHERE slug = ${slug} AND hidden = FALSE RETURNING slug`;
    return row ? json({ ok: true }) : json({ error: "That jar rolled away." }, 404);
  }
  if (action === "heart") {
    const [row] = await db.sql`UPDATE jars SET hearts = hearts + 1 WHERE slug = ${slug} AND hidden = FALSE RETURNING hearts`;
    return row ? json({ hearts: row.hearts }) : json({ error: "That jar rolled away." }, 404);
  }
  return json({ error: "Unknown action." }, 404);
};

export const config = {
  path: ["/api/jars", "/api/jars/:slug", "/api/jars/:slug/:action"],
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ["ip", "domain"] }
};
