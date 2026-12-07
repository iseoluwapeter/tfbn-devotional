import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { supabase } from "./supabaseClient";

// Adjust these two to match your router
const devotionalPath = (slug) => `/devotionals/${slug}`;
const ARCHIVE_PATH = "/archive";

const stripHtml = (html = "") =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const excerpt = (html, max = 110) => {
  const text = stripHtml(html);
  return text.length > max ? text.slice(0, max).trimEnd() + "…" : text;
};

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

function SkeletonCard() {
  return (
    <div className="animate-pulse">
      <div className="h-75 w-full rounded-2xl bg-slate-200" />
      <div className="mt-5 h-6 w-32 rounded-full bg-slate-200" />
      <div className="mt-3 h-6 w-3/4 rounded bg-slate-200" />
      <div className="mt-3 h-4 w-full rounded bg-slate-200" />
      <div className="mt-2 h-4 w-2/3 rounded bg-slate-200" />
    </div>
  );
}

export default function ExploreDevotions() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      const { data, error } = await supabase
        .from("devotionals")
        .select("id, slug, title, content, scripture, image_url, publish_at")
        .eq("is_published", true)
        .lte("publish_at", new Date().toISOString())
        .order("publish_at", { ascending: false })
        .limit(3);

      if (!active) return;
      if (error) setError(true);
      else setItems(data || []);
      setLoading(false);
    };

    load();
    return () => {
      active = false;
    };
  }, []);

  if (!loading && (error || items.length === 0)) return null;

  return (
    <section className="px-4 py-10 font-['Poppins'] sm:px-6">
      <div className="mx-auto max-w-350 rounded-3xl bg-white p-6 shadow-sm sm:p-9">
        <div className="mb-8 flex items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold text-slate-900 sm:text-4xl">
            Explore Other Devotions
          </h2>
          <Link
            to={ARCHIVE_PATH}
            className="group inline-flex shrink-0 items-center gap-2 text-sm font-medium text-slate-900 transition-colors hover:text-[#11117C]"
          >
            See All Devotions
            <FiArrowRight className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {loading
            ? [0, 1, 2].map((i) => <SkeletonCard key={i} />)
            : items.map((d) => (
                <Link
                  key={d.id}
                  to={devotionalPath(d.slug)}
                  className="group block"
                >
                  <div className="h-75 overflow-hidden rounded-2xl bg-slate-100">
                    {d.image_url && (
                      <img
                        src={d.image_url}
                        alt={d.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                  </div>

                  {d.scripture && (
                    <span className="mt-5 inline-block rounded-full bg-[#11117C]/10 px-3 py-1 text-xs font-semibold tracking-wide text-[#11117C]">
                      {d.scripture}
                    </span>
                  )}
                  <h3 className="mt-3 text-xl font-semibold leading-snug text-slate-900 transition-colors group-hover:text-[#11117C]">
                    {d.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
                    {excerpt(d.content)}
                  </p>
                  <p className="mt-3 text-sm text-slate-400">
                    {formatDate(d.publish_at)}
                  </p>
                </Link>
              ))}
        </div>
      </div>
    </section>
  );
}
