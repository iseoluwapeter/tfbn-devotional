import React, { useEffect, useState } from "react";
import DOMPurify from "dompurify";
import { supabase } from "../components/supabaseClient";
import { useParams } from "react-router-dom";
import ShareButton from "../components/ShareButton";

/* ───────── helpers ───────── */

const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      })
    : "";

const isToday = (iso) =>
  iso ? new Date(iso).toDateString() === new Date().toDateString() : false;

// Older devotionals were saved as plain text (blank line = paragraph,
// "## " = heading). Convert them so the page renders old and new posts alike.
const escapeHtml = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const toHtml = (text = "") => {
  if (!text.trim()) return "";
  if (/^\s*<(p|h[1-6]|ul|ol|blockquote)\b/i.test(text)) return text;
  return text
    .trim()
    .split(/\n{2,}/)
    .map((block) => {
      const b = block.trim();
      if (b.startsWith("## ")) return `<h2>${escapeHtml(b.slice(3))}</h2>`;
      return `<p>${escapeHtml(b).replace(/\n/g, "<br>")}</p>`;
    })
    .join("");
};

const stripHtml = (html = "") =>
  new DOMParser().parseFromString(html, "text/html").body.textContent ?? "";

// Only allow the tags the admin editor can produce
const clean = (text) => {
  const html = DOMPurify.sanitize(toHtml(text ?? ""), {
    ALLOWED_TAGS: [
      "p",
      "br",
      "strong",
      "em",
      "h2",
      "ul",
      "ol",
      "li",
      "blockquote",
    ],
    ALLOWED_ATTR: [],
  });
  return stripHtml(html).trim() ? html : "";
};

const estimateReadTime = (html = "") => {
  const words = stripHtml(html).trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
};

// First block = the question, the rest = the supporting prompt.
const parseReflection = (html = "") => {
  const nodes = [
    ...new DOMParser().parseFromString(html, "text/html").body.children,
  ];
  return {
    question: nodes[0]?.innerHTML || undefined,
    prompt:
      nodes
        .slice(1)
        .map((n) => n.outerHTML)
        .join("") || undefined,
  };
};

// Map a DB row to the shape the view expects
const mapRow = (row) => {
  const content = clean(row.content);
  const reading = clean(row.reading);
  return {
    id: row.id, // needed for view tracking
    slug: row.slug,
    commentary: stripHtml(content).replace(/\s+/g, " ").trim(),
    verseText: stripHtml(reading).replace(/\s+/g, " ").trim(),
    label: isToday(row.publish_at) ? "Today’s devotional" : "Devotional",
    date: formatDate(row.publish_at),
    title: row.title,
    readTime: estimateReadTime(content),
    scripture: row.scripture,
    image: row.image_url,
    imageAlt: row.title ?? "",
    verse: reading ? { html: reading, reference: row.scripture } : undefined,
    body: content,
    reflection: {
      ...parseReflection(clean(row.reflection)),
      image: row.reflection_img,
      prayer: clean(row.prayer) || undefined,
    },
  };
};

/* ───────── rich text styles ───────── */

const bodyCls =
  "[&_p]:mt-6 [&_p]:text-[16px] [&_p]:leading-[27px] [&_p]:text-neutral-600 lg:[&_p]:text-[17px] lg:[&_p]:leading-[29px] " +
  "[&_h2]:mt-8 [&_h2]:max-w-[500px] [&_h2]:font-['Lora',serif] [&_h2]:text-[26px] [&_h2]:font-normal [&_h2]:leading-[1.25] [&_h2]:tracking-[-0.005em] [&_h2]:text-[#11117C] lg:[&_h2]:mt-[37px] lg:[&_h2]:text-[32px] lg:[&_h2]:leading-[39px] " +
  "[&_ul]:mt-6 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mt-6 [&_ol]:list-decimal [&_ol]:pl-6 " +
  "[&_li]:mt-2 [&_li]:text-[16px] [&_li]:leading-[27px] [&_li]:text-neutral-600 lg:[&_li]:text-[17px] lg:[&_li]:leading-[29px] " +
  "[&_blockquote]:mt-6 [&_blockquote]:border-l-4 [&_blockquote]:border-[#D3D5EA] [&_blockquote]:pl-5 [&_blockquote]:italic " +
  "[&_strong]:font-semibold [&_strong]:text-neutral-800";

const promptCls =
  "mt-5 text-[16px] leading-6 text-neutral-500 lg:mt-6 [&_p+p]:mt-4 [&_strong]:font-semibold";

const prayerCls =
  "[&_p]:mt-5 [&_p]:text-[16px] [&_p]:leading-[27px] [&_p]:text-neutral-600 lg:[&_p]:mt-6 lg:[&_p]:text-[17px] lg:[&_p]:leading-[29px] [&_strong]:font-semibold [&_strong]:text-neutral-800";

/* ───────── data hook ───────── */

const useDevotional = (slug) => {
  const [state, setState] = useState({
    devotional: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;
    setState({ devotional: null, loading: true, error: null });

    const load = async () => {
      let query = supabase
        .from("devotionals")
        .select("*")
        .eq("is_published", true)
        .lte("publish_at", new Date().toISOString());

      query = slug
        ? query.eq("slug", slug)
        : query.order("publish_at", { ascending: false }).limit(1);

      const { data, error } = await query.maybeSingle();
      if (cancelled) return;

      setState({
        devotional: data ? mapRow(data) : null,
        loading: false,
        error,
      });
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  return state;
};

export const DevotionalBySlug = () => {
  const { slug } = useParams();
  return <DevotionalPage key={slug} slug={slug} />;
};

const DevotionalPage = ({ slug }) => {
  const { devotional, loading, error } = useDevotional(slug);

  // Record one view per browser session per devotional
  useEffect(() => {
    if (!devotional?.id) return;

    const key = `viewed_${devotional.id}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1"); // set first so StrictMode can't double-insert

    supabase
      .from("devotional_views")
      .insert({ devotional_id: devotional.id })
      .then(({ error: insertError }) => {
        if (insertError) {
          console.error("view insert failed:", insertError);
          sessionStorage.removeItem(key); // allow a retry on next load
        }
      });
  }, [devotional?.id]);

  if (loading) {
    return (
      <div
        className="mx-auto w-full max-w-220 animate-pulse px-5 py-16"
        aria-busy="true"
      >
        <div className="h-3 w-48 bg-[#EBEBF3]" />
        <div className="mt-6 h-14 w-3/4 bg-[#EBEBF3]" />
        <div className="mt-8 aspect-11/4 w-full bg-[#EBEBF3]" />
      </div>
    );
  }

  if (error || !devotional) {
    return (
      <div className="mx-auto w-full max-w-190 px-5 py-24 text-center font-['Inter',sans-serif]">
        <h1 className="font-['Lora',serif] text-[32px] text-[#11117C]">
          {error ? "We couldn’t load this devotional" : "No devotional found"}
        </h1>
        <p className="mt-3 text-neutral-500">
          {error ? "Please refresh and try again." : "Check back soon."}
        </p>
      </div>
    );
  }

  return <DevotionalView devotional={devotional} />;
};

/* ───────── view ───────── */

const DevotionalView = ({ devotional }) => {
  const {
    slug,
    commentary,
    verseText,
    label = "Today’s devotional",
    date,
    title,
    readTime,
    theme,
    scripture,
    image,
    imageAlt = "",
    verse,
    body = "",
    reflection = {},
  } = devotional;

  const {
    eyebrow = "Make room to reflect",
    question,
    prompt,
    image: reflectionImage,
    prayerTitle = "A prayer for today",
    prayer,
  } = reflection;

  const meta = [readTime, theme, scripture].filter(Boolean);
  const hasReflection = question || prompt || prayer;
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <article className="w-full font-['Inter',sans-serif]">
      {/* ───────── header ───────── */}
      <header className="w-full bg-white">
        <div className="mx-auto w-full max-w-220 px-5 pb-10 pt-8 sm:px-8 lg:px-0 lg:pb-16 lg:pt-14.75">
          <p className="text-[11px] uppercase leading-3.5 tracking-[0.02em] text-[#11117C]">
            {label}
            {date && (
              <>
                <span className="mx-2" aria-hidden="true">
                  /
                </span>
                {date}
              </>
            )}
          </p>

          <h1 className="mt-5 max-w-140 font-['Lora',serif] text-[20px] font-normal leading-[1.2] tracking-[-0.015em] text-[#11117C] sm:text-[52px] lg:mt-6.5 lg:text-[30px] lg:font-bold">
            {title}
          </h1>

          {meta.length > 0 && (
            <ul className="mt-5 flex flex-wrap items-center text-[11px] uppercase leading-3.5 tracking-[0.02em] text-neutral-500 lg:mt-6.25">
              {meta.map((item, i) => (
                <li key={`${item}-${i}`} className="flex items-center">
                  {i > 0 && (
                    <span className="mx-2.5" aria-hidden="true">
                      ·
                    </span>
                  )}
                  {item}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5 lg:mt-6.25">
            <ShareButton
              slug={slug}
              title={title}
              verse={verseText}
              reference={scripture}
              commentary={commentary}
            />
          </div>

          {image && (
            <img
              src={image}
              alt={imageAlt}
              className="mt-5 aspect-4/3 w-full rounded-sm object-cover sm:aspect-11/4 lg:mt-6.5"
            />
          )}
        </div>
      </header>

      {/* ───────── daily reading ───────── */}
      {(verse?.html || body) && (
        <section aria-label="Daily reading" className="w-full bg-white">
          <div className="mx-auto w-full max-w-190 px-5 pb-14 pt-3 sm:px-8 lg:px-0 lg:pb-16">
            {verse?.html && (
              <figure className="border border-[#D3D5EA] px-5 pb-5 pt-4 sm:px-7.25 sm:pt-4.5">
                <blockquote
                  className="font-['Lora',serif] text-[22px] font-normal leading-[1.3] text-[#11117C] sm:text-[28px] sm:leading-9 [&_p+p]:mt-3"
                  dangerouslySetInnerHTML={{ __html: verse.html }}
                />
                {verse.reference && (
                  <figcaption className="mt-4 text-[11px] uppercase leading-3.5 tracking-[0.02em] text-neutral-500 sm:mt-5.75">
                    {verse.reference}
                  </figcaption>
                )}
              </figure>
            )}

            {body && (
              <div
                className={bodyCls}
                dangerouslySetInnerHTML={{ __html: body }}
              />
            )}
          </div>
        </section>
      )}

      {/* ───────── reflection & prayer ───────── */}
      {hasReflection && (
        <section
          aria-label="Reflection and prayer"
          className="w-full bg-[#EBEBF3]"
        >
          <div className="mx-auto w-full max-w-190 px-5 pb-12 pt-10 sm:px-8 lg:px-0 lg:pb-13 lg:pt-13.75">
            <p className="text-[11px] uppercase leading-3.5 tracking-[0.02em] text-[#11117C]">
              {eyebrow}
            </p>

            {question && (
              <p
                className="mt-5 text-[16px] font-normal leading-7.5 tracking-[-0.005em] text-neutral-600 lg:mt-6.75 "
                dangerouslySetInnerHTML={{ __html: question }}
              />
            )}

            {prompt && (
              <div
                className={promptCls}
                dangerouslySetInnerHTML={{ __html: prompt }}
              />
            )}

            {reflectionImage && (
              <img
                src={reflectionImage}
                alt=""
                className="mt-6 w-full rounded-sm object-cover lg:mt-8"
              />
            )}

            {prayer && (
              <>
                <h3 className="mt-6 font-['Lora',serif] text-[22px] font-normal leading-8 text-[#11117C] lg:mt-6.5 lg:text-[24px]">
                  {prayerTitle}
                </h3>
                <div
                  className={prayerCls}
                  dangerouslySetInnerHTML={{ __html: prayer }}
                />
              </>
            )}
          </div>
        </section>
      )}
    </article>
  );
};

export default DevotionalPage;
