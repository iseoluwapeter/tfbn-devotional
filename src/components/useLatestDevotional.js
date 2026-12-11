import { useEffect, useState } from "react";
import { supabase } from "../components/supabaseClient";

const strip = (html = "") =>
  new DOMParser()
    .parseFromString(html, "text/html")
    .body.textContent?.replace(/\s+/g, " ")
    .trim() ?? "";

const truncate = (text, n) =>
  text.length > n ? text.slice(0, n).replace(/\s+\S*$/, "") + "…" : text;

const readTimeOf = (content = "") => {
  const words = strip(content).split(" ").filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
};

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

export default function useLatestDevotional() {
  const [devotional, setDevotional] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    (async () => {
      const nowIso = new Date().toISOString();

      const { data, error } = await supabase
        .from("devotionals")
        .select("*")
        .eq("is_published", true)
        .lte("publish_at", nowIso)
        .order("publish_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!active) return;
      if (error) console.error("Devotional fetch failed:", error);

      if (data) {
        const body = strip(data.content);
        setDevotional({
          slug: data.slug,
          title: data.title,
          verse: strip(data.reading), // verse text
          reference: data.scripture, // e.g. "Psalm 46:10"
          excerpt: truncate(body, 190),
          commentary: body,
          image: data.image_url,
          date: formatDate(data.publish_at),
          readTime: readTimeOf(data.content),
        });
      }
      setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, []);

  return { devotional, loading };
}
