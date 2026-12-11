import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft, FiArrowRight, FiClock } from "react-icons/fi";
import { supabase } from "./supabaseClient";

// Body can be Tiptap HTML or plain text. Render either.
function Body({ html }) {
  if (!html) return null;
  const looksLikeHtml = /<\/?[a-z][\s\S]*>/i.test(html);

  const styles =
    "text-[17px] leading-8 text-gray-700 " +
    "[&_p]:mb-5 [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:font-[Lora] [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-gray-900 " +
    "[&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:font-[Lora] [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-gray-900 " +
    "[&_ul]:mb-5 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:pl-6 " +
    "[&_blockquote]:my-6 [&_blockquote]:border-l-4 [&_blockquote]:border-[#11117C]/30 [&_blockquote]:pl-5 [&_blockquote]:italic " +
    "[&_a]:text-[#11117C] [&_a]:underline";

  if (looksLikeHtml) {
    return (
      <div className={styles} dangerouslySetInnerHTML={{ __html: html }} />
    );
  }

  return (
    <div className={styles}>
      {html
        .split(/\n{2,}/)
        .filter(Boolean)
        .map((para, i) => (
          <p key={i}>{para}</p>
        ))}
    </div>
  );
}

export default function PlanDay() {
  const { slug, day } = useParams();
  const dayNumber = Number(day);

  const [plan, setPlan] = useState(null);
  const [days, setDays] = useState([]); // lightweight list for nav + progress
  const [current, setCurrent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setNotFound(false);

      const { data: planData } = await supabase
        .from("reading_plans")
        .select("id, slug, title")
        .eq("slug", slug)
        .maybeSingle();

      if (cancelled) return;
      if (!planData) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      // Fetch every day of the plan so prev/next and progress are simple
      const { data: dayData } = await supabase
        .from("reading_plan_days")
        .select("*")
        .eq("plan_id", planData.id)
        .order("day_number", { ascending: true });

      if (cancelled) return;

      const found = (dayData || []).find((d) => d.day_number === dayNumber);
      if (!found) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      setPlan(planData);
      setDays(dayData);
      setCurrent(found);
      setLoading(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [slug, dayNumber]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] font-[Poppins]">
        <div className="mx-auto max-w-3xl animate-pulse px-6 py-20">
          <div className="h-4 w-40 rounded bg-[#11117C]/10" />
          <div className="mt-6 h-10 w-3/4 rounded bg-[#11117C]/10" />
          <div className="mt-10 h-64 rounded-3xl bg-white" />
          <div className="mt-8 space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-4 rounded bg-white" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8F3] px-6 font-[Poppins]">
        <div className="text-center">
          <h1 className="font-[Lora] text-3xl text-[#11117C]">Day not found</h1>
          <p className="mt-3 text-gray-600">
            We couldn't find this day in the plan.
          </p>
          <Link
            to={`/plans/${slug}`}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#11117C] px-6 py-3 text-sm font-medium text-white hover:bg-[#0d0d63]"
          >
            <FiArrowLeft /> Back to the plan
          </Link>
        </div>
      </div>
    );
  }

  const index = days.findIndex((d) => d.id === current.id);
  const prev = days[index - 1];
  const next = days[index + 1];
  const progress = Math.round(((index + 1) / days.length) * 100);

  return (
    <div className="min-h-screen bg-[#FAF8F3] font-[Poppins] text-gray-800">
      {/* Progress bar */}
      <div className="h-1 w-full bg-[#11117C]/10">
        <div
          className="h-1 bg-[#11117C] transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      <article className="mx-auto max-w-3xl px-6 pb-20 pt-10">
        <Link
          to={`/plans/${plan.slug}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#11117C] hover:underline"
        >
          <FiArrowLeft /> {plan.title}
        </Link>

        {/* Header */}
        <header className="mt-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#11117C]">
            Day {current.day_number} of {days.length}
          </p>
          <h1 className="mt-3 font-[Lora] text-4xl font-semibold leading-tight text-gray-900 md:text-5xl">
            {current.title}
          </h1>
          <div className="mt-5 flex flex-wrap items-center gap-5 text-sm text-gray-600">
            {current.read_time_minutes && (
              <span className="inline-flex items-center gap-2">
                <FiClock className="text-[#11117C]" />
                {current.read_time_minutes} min read
              </span>
            )}
            {current.scripture_reference && (
              <span className="font-medium text-[#11117C]">
                {current.scripture_reference}
              </span>
            )}
          </div>
        </header>

        {current.hero_image_url && (
          <img
            src={current.hero_image_url}
            alt={current.title}
            className="mt-8 h-64 w-full rounded-3xl object-cover md:h-96"
          />
        )}

        {/* Scripture */}
        {current.scripture_text && (
          <blockquote className="mt-10 rounded-2xl bg-[#11117C]/[0.06] p-6 md:p-8">
            <p className="font-[Lora] text-xl italic leading-relaxed text-gray-900">
              {current.scripture_text}
            </p>
            {current.scripture_reference && (
              <footer className="mt-4 text-sm font-semibold text-[#11117C]">
                {current.scripture_reference}
              </footer>
            )}
          </blockquote>
        )}

        {/* Body */}
        <div className="mt-10">
          <Body html={current.body} />
        </div>

        {/* Prev / next */}
        <nav className="mt-14 grid gap-4 border-t border-black/10 pt-8 sm:grid-cols-2">
          {prev ? (
            <Link
              to={`/plans/${plan.slug}/day/${prev.day_number}`}
              className="group rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 transition hover:ring-[#11117C]/30"
            >
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
                <FiArrowLeft className="transition group-hover:-translate-x-1" />
                Previous
              </span>
              <p className="mt-1 font-[Lora] text-lg font-semibold text-gray-900">
                {prev.title}
              </p>
            </Link>
          ) : (
            <span />
          )}

          {next ? (
            <Link
              to={`/plans/${plan.slug}/day/${next.day_number}`}
              className="group rounded-2xl bg-[#11117C] p-5 text-right text-white transition hover:bg-[#0d0d63]"
            >
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/70">
                Next day
                <FiArrowRight className="transition group-hover:translate-x-1" />
              </span>
              <p className="mt-1 font-[Lora] text-lg font-semibold">
                {next.title}
              </p>
            </Link>
          ) : (
            <Link
              to={`/plans/${plan.slug}`}
              className="group rounded-2xl bg-[#11117C] p-5 text-right text-white transition hover:bg-[#0d0d63]"
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-white/70">
                You've finished
              </span>
              <p className="mt-1 font-[Lora] text-lg font-semibold">
                Back to {plan.title}
              </p>
            </Link>
          )}
        </nav>
      </article>
    </div>
  );
}
