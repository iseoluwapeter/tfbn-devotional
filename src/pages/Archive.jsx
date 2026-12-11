import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "../components/supabaseClient";

/* ───────── helpers ───────── */

const PAGE_SIZE = 6;
const ALL_MONTHS = "All months";

// Parse rich-text HTML into a DOM we can read plain text from (runs client-side only)
const parseHTML = (html = "") =>
  new DOMParser().parseFromString(html, "text/html");

const clean = (s = "") => s.replace(/\s+/g, " ").trim();

const estimateReadTime = (html = "") => {
  const text = clean(parseHTML(html).body.textContent);
  const words = text.split(" ").filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
};

// First real paragraph (skips headings), as plain text, trimmed to a short teaser
const makeSummary = (html = "", max = 130) => {
  const body = parseHTML(html).body;

  // Headings (h1–h6) are skipped because we only look at body-copy blocks
  const first =
    [...body.querySelectorAll("p, blockquote, li")]
      .map((el) => clean(el.textContent))
      .find(Boolean) ?? clean(body.textContent);

  if (!first) return "";
  if (first.length <= max) return first;
  const cut = first.slice(0, max);
  const end = cut.lastIndexOf(" ") > 60 ? cut.lastIndexOf(" ") : max;
  return `${cut.slice(0, end).trim()}…`;
};

// Local YYYY-MM-DD so the day shown matches the reader's calendar
const toLocalISODate = (iso) => {
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const monthLabel = (iso) =>
  new Date(iso).toLocaleDateString("en-US", { month: "long", year: "numeric" });

const parseDate = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const mapRow = (row) => ({
  id: row.id,
  date: toLocalISODate(row.publish_at),
  month: monthLabel(row.publish_at),
  title: row.title ?? "Untitled",
  summary: makeSummary(row.content),
  scripture: row.scripture,
  readTime: estimateReadTime(row.content),
  href: `/devotionals/${row.slug || row.id}`,
});

/* ───────── data hook ───────── */

const useArchive = () => {
  const [state, setState] = useState({
    devotionals: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const { data, error } = await supabase
        .from("devotionals")
        .select("id, slug, title, content, scripture, publish_at")
        .eq("is_published", true)
        .lte("publish_at", new Date().toISOString())
        .order("publish_at", { ascending: false });

      if (cancelled) return;
      setState({
        devotionals: (data ?? []).map(mapRow),
        loading: false,
        error,
      });
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
};

/* ───────── page ───────── */

const Archive = ({ todayHref = "/devotional-today" }) => {
  const { devotionals, loading, error } = useArchive();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const [query, setQuery] = useState("");
  const [month, setMonth] = useState(ALL_MONTHS);
  const [page, setPage] = useState(1);

  // Months that actually have devotionals, newest first
  const months = useMemo(
    () => [ALL_MONTHS, ...new Set(devotionals.map((d) => d.month))],
    [devotionals],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return devotionals.filter(
      (d) =>
        (month === ALL_MONTHS || d.month === month) &&
        (!q || `${d.title} ${d.scripture ?? ""}`.toLowerCase().includes(q)),
    );
  }, [devotionals, query, month]);

  const total = filtered.length;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const from = total ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
  const to = total ? from + visible.length - 1 : 0;

  const updateQuery = (v) => {
    setQuery(v);
    setPage(1);
  };
  const updateMonth = (v) => {
    setMonth(v);
    setPage(1);
  };
  const goToPage = (n) => {
    if (n < 1 || n > pageCount) return;
    setPage(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const arrowProps = {
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.4",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  const boxClass =
    "relative block h-[54px] rounded-[4px] border border-[#D3D5EA] bg-white transition-colors hover:border-[#B9BCDC] focus-within:border-[#11117C] focus-within:ring-1 focus-within:ring-[#11117C]";

  return (
    <main className="w-full bg-white font-['Inter',sans-serif]">
      {/* ───────── archive header ───────── */}
      <header className="mx-auto w-full max-w-280 px-5 pb-10 pt-10 sm:px-8 lg:px-0 lg:pb-11 lg:pt-14.5">
        <p className="text-[11px] uppercase leading-3.5 tracking-[0.02em] text-[#11117C]">
          The devotional archive
        </p>
        <h1 className="mt-5 font-['Lora',serif] text-[44px] font-normal leading-[1.15] tracking-[-0.015em] text-[#11117C] sm:text-[56px] lg:mt-6.5 lg:text-[70px] lg:leading-20">
          Words to return to.
        </h1>
        <p className="mt-5 max-w-130 text-[16px] leading-6.5 text-neutral-500 lg:mt-5.5 lg:text-[17px] lg:leading-6.75">
          Some truths meet us differently the second time. Browse past
          devotionals and find a little light for the moment you’re in.
        </p>
      </header>

      {/* ───────── filters ───────── */}
      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="mx-auto flex w-full max-w-280 flex-col gap-3 px-5 sm:px-8 lg:max-w-270 lg:flex-row lg:gap-4 lg:px-0"
      >
        <label className={`${boxClass} lg:flex-1`}>
          <span className="sr-only">Search devotionals</span>
          <input
            type="text"
            value={query}
            onChange={(e) => updateQuery(e.target.value)}
            placeholder="Search by title or Scripture"
            className="h-full w-full bg-transparent px-5.25 text-[14px] text-[#11117C] outline-none placeholder:text-neutral-500"
          />
        </label>

        <label className={`${boxClass} lg:w-60 lg:shrink-0`}>
          <span className="sr-only">Filter by month</span>
          <span className="flex h-full items-center gap-3.75 px-5.25 text-[14px] text-neutral-500">
            {month}
            <svg {...arrowProps} className="h-3.5 w-3.5">
              <path d="M8 3v10M4 9l4 4 4-4" />
            </svg>
          </span>
          <select
            value={month}
            onChange={(e) => updateMonth(e.target.value)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          >
            {months.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
      </form>

      {/* ───────── previous devotionals ───────── */}
      <section
        aria-labelledby="archive-month"
        className="mx-auto w-full max-w-280 px-5 pb-14 pt-10 sm:px-8 lg:px-0 lg:pb-18"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <h2
            id="archive-month"
            className="font-['Lora',serif] text-[26px] font-normal leading-[1.3] text-[#11117C] lg:text-[30px] lg:leading-9.5"
          >
            {month === ALL_MONTHS ? "All devotionals" : month}
          </h2>
          {!loading && !error && (
            <p className="text-[12px] leading-4 text-neutral-500 sm:pt-1.25">
              {total
                ? `Showing ${from}–${to} of ${total} devotionals`
                : "No devotionals found"}
            </p>
          )}
        </div>

        {loading && (
          <ul aria-busy="true" className="animate-pulse">
            {Array.from({ length: 3 }).map((_, i) => (
              <li key={i} className="border-b border-[#E3E4F0] py-9">
                <div className="h-7 w-2/3 bg-[#EBEBF3]" />
                <div className="mt-3 h-4 w-1/2 bg-[#EBEBF3]" />
              </li>
            ))}
          </ul>
        )}

        {error && (
          <p className="py-16 text-center text-neutral-500">
            We couldn’t load the archive. Please refresh and try again.
          </p>
        )}

        {!loading && !error && total === 0 && (
          <p className="py-16 text-center text-neutral-500">
            {devotionals.length === 0
              ? "No devotionals have been published yet. Check back soon."
              : "Nothing matches your search. Try a different title, Scripture, or month."}
          </p>
        )}

        <ul>
          {visible.map((d) => {
            const date = parseDate(d.date);
            const meta = [d.scripture, d.readTime].filter(Boolean);

            return (
              <li key={d.id} className="border-b border-[#E3E4F0]">
                <a
                  href={d.href}
                  aria-label={`Read ${d.title}`}
                  className="group grid grid-cols-[56px_1fr_auto] items-center gap-x-4 pb-6.75 pt-9 focus:outline-none focus-visible:bg-[#F6F6FA] sm:grid-cols-[102px_1fr_auto] sm:gap-x-0 lg:pt-12.75"
                >
                  {/* day */}
                  <div>
                    <span className="block font-['Lora',serif] text-[28px] font-normal leading-9 text-[#11117C] lg:text-[34px] lg:leading-10">
                      {date.getDate()}
                    </span>
                    <span className="mt-1 block text-[10px] uppercase leading-3.5 tracking-[0.04em] text-neutral-500">
                      {date.toLocaleDateString("en-US", { weekday: "short" })}
                    </span>
                  </div>

                  {/* copy */}
                  <div>
                    <h3 className="font-['Lora',serif] text-[22px] font-normal leading-tight text-[#11117C] transition-colors group-hover:text-[#2a2ab0] lg:text-[28px] lg:leading-8.5">
                      {d.title}
                    </h3>
                    {d.summary && (
                      <p className="mt-2.5 text-[15px] leading-6 text-neutral-500">
                        {d.summary}
                      </p>
                    )}
                    <ul className="mt-2.5 flex flex-wrap items-center text-[10px] uppercase leading-3.5 tracking-[0.04em] text-neutral-500">
                      {meta.map((item, i) => (
                        <li key={`${item}-${i}`} className="flex items-center">
                          {i > 0 && (
                            <span className="mx-2" aria-hidden="true">
                              ·
                            </span>
                          )}
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* read */}
                  <span className="inline-flex items-center gap-2.5 text-[14px] text-[#11117C]">
                    <span className="hidden sm:inline">Read</span>
                    <svg
                      {...arrowProps}
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    >
                      <path d="M3 8h10M9 4l4 4-4 4" />
                    </svg>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>

        {/* pagination */}
        {pageCount > 1 && (
          <nav
            aria-label="Pagination"
            className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-[14px] leading-5.5 text-[#11117C] lg:mt-6.25"
          >
            {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => goToPage(n)}
                aria-current={n === currentPage ? "page" : undefined}
                className={`rounded px-1 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-[#11117C] ${
                  n === currentPage
                    ? "font-medium"
                    : "opacity-80 hover:opacity-100"
                }`}
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage >= pageCount}
              className="group inline-flex items-center gap-2.5 rounded transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-[#11117C] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Older devotionals
              <svg
                {...arrowProps}
                className="h-4 w-4 transition-transform duration-200 group-enabled:group-hover:translate-x-1"
              >
                <path d="M3 8h10M9 4l4 4-4 4" />
              </svg>
            </button>
          </nav>
        )}
      </section>

      {/* ───────── invitation ───────── */}
      <section
        aria-labelledby="archive-invitation"
        className="w-full bg-[#11117C]"
      >
        <div className="mx-auto w-full max-w-280 px-5 pb-12 pt-12 sm:px-8 lg:px-0 lg:pb-13 lg:pt-13.5">
          <p className="text-[11px] uppercase leading-3.5 tracking-[0.02em] text-white/75">
            A fresh word for each new day
          </p>
          <h2
            id="archive-invitation"
            className="mt-5 font-['Lora',serif] text-[30px] font-normal leading-[1.2] tracking-[-0.01em] text-white sm:text-[36px] lg:mt-5.75 lg:text-[40px] lg:leading-12"
          >
            Meet God in today’s moment.
          </h2>
          <p className="mt-5 max-w-140 text-[16px] leading-6 text-white/80 lg:mt-5.75">
            Return to today’s devotional for Scripture, reflection, and a simple
            prayer.
          </p>
          <a
            href={todayHref}
            className="group mt-6 inline-flex items-center gap-4 rounded text-[15px] leading-5.5 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-[#11117C] lg:mt-6.25"
          >
            Read today’s devotional
            <svg
              {...arrowProps}
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
            >
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </a>
        </div>
      </section>
    </main>
  );
};

export default Archive;
