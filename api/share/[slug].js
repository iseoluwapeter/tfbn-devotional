import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY,
);

const esc = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const strip = (html = "") =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const trunc = (text, max = 200) =>
  text.length <= max ? text : text.slice(0, max).replace(/\s+\S*$/, "") + "…";

export default async function handler(req, res) {
  const { slug } = req.query;
  const proto = req.headers["x-forwarded-proto"] || "https";
  const origin = `${proto}://${req.headers.host}`;

  const { data: d, error } = await supabase
    .from("devotionals")
    .select("slug,title,scripture,image_url,content,reflection")
    .eq("slug", slug)
    .eq("is_published", true)
    .lte("publish_at", new Date().toISOString())
    .maybeSingle();

  // if (error || !d) {
  //   res.writeHead(302, { Location: origin });
  //   return res.end();
  // }

  if (error || !d) {
  return res.status(200).json({
    error: error?.message,
    slug,
    hasUrl: !!process.env.SUPABASE_URL,
    hasKey: !!process.env.SUPABASE_ANON_KEY,
    found: !!d,
  });
}

  const page = `${origin}/devotional/${d.slug}`; // must match your router path
  const title = esc(d.title);
  const description = esc(trunc(strip(d.content || d.reflection || "")));
  const image = esc(d.image_url || "");

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=300, stale-while-revalidate=86400",
  );

  res.status(200).send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${title}</title>
  <meta name="description" content="${description}">

  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Tfbn Devotional">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${image}">
  <meta property="og:url" content="${esc(page)}">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${image}">

  <meta http-equiv="refresh" content="0;url=${esc(page)}">
</head>
<body>
  <script>location.replace(${JSON.stringify(page).replace(/</g, "\\u003c")});</script>
  <p><a href="${esc(page)}">Continue to the devotional</a></p>
</body>
</html>`);
}
