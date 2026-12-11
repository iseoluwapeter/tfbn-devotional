import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft, FiArrowRight, FiClock, FiCalendar } from "react-icons/fi";
import { supabase } from "./supabaseClient";

export default function PlanDetail() {
  const { slug } = useParams();
  const [plan, setPlan] = useState(null);
  const [days, setDays] = useState([]);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setNotFound(false);

      // 1. Plan (two separate queries, so no FK relationship is needed in the schema cache)
      const { data: planData, error } = await supabase
        .from("reading_plans")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();

      if (cancelled) return;

      if (error || !planData) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      // 2. Days
      const { data: dayData } = await supabase
        .from("reading_plan_days")
        .select("*")
        .eq("plan_id", planData.id)
        .order("day_number", { ascending: true });

      // 3. Category (separate query, no FK relationship needed)
      let categoryData = null;
      if (planData.category_id) {
        const { data } = await supabase
          .from("plan_categories")
          .select("id, name, slug")
          .eq("id", planData.category_id)
          .maybeSingle();
        categoryData = data;
      }

      if (cancelled) return;

      setPlan(planData);
      setDays(dayData || []);
      setCategory(categoryData);
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] font-[Poppins]">
        <div className="mx-auto max-w-5xl px-6 py-20 animate-pulse">
          <div className="h-4 w-32 rounded bg-[#11117C]/10" />
          <div className="mt-6 h-12 w-2/3 rounded bg-[#11117C]/10" />
          <div className="mt-4 h-5 w-1/2 rounded bg-[#11117C]/10" />
          <div className="mt-12 space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 rounded-2xl bg-white" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] font-[Poppins] flex items-center justify-center px-6">
        <div className="text-center">
          <h1 className="font-[Lora] text-3xl text-[#11117C]">
            Plan not found
          </h1>
          <p className="mt-3 text-gray-600">
            This reading plan may have been moved or is no longer available.
          </p>
          <Link
            to="/plans"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#11117C] px-6 py-3 text-sm font-medium text-white hover:bg-[#0d0d63]"
          >
            <FiArrowLeft /> Back to reading plans
          </Link>
        </div>
      </div>
    );
  }

  const firstDay = days[0];
  const heroImage = days.find((d) => d.hero_image_url)?.hero_image_url;
  const avgMinutes = days.length
    ? Math.round(
        days.reduce((sum, d) => sum + (d.read_time_minutes || 0), 0) /
          days.length,
      )
    : 0;

  return (
    <div className="min-h-screen bg-[#FAF8F3] font-[Poppins] text-gray-800">
      {/* Header */}
      <section className="bg-[#11117C]/6">
        <div className="mx-auto max-w-5xl px-6 pb-14 pt-10">
          <Link
            to="/plans"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#11117C] hover:underline"
          >
            <FiArrowLeft /> All reading plans
          </Link>

          <p className="mt-10 text-xs font-semibold uppercase tracking-[0.2em] text-[#11117C]">
            {category?.name || "Reading plan"}
          </p>
          <h1 className="mt-3 font-[Lora] text-4xl font-semibold leading-tight text-gray-900 md:text-5xl">
            {plan.title}
          </h1>
          {plan.description && (
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-gray-600">
              {plan.description}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-5 text-sm text-gray-600">
            <span className="inline-flex items-center gap-2">
              <FiCalendar className="text-[#11117C]" />
              {days.length} {days.length === 1 ? "day" : "days"}
            </span>
            <span className="inline-flex items-center gap-2">
              <FiClock className="text-[#11117C]" />
              {avgMinutes
                ? `About ${avgMinutes} minutes a day`
                : "A few minutes a day"}
            </span>
          </div>

          {firstDay && (
            <Link
              to={`/plans/${plan.slug}/day/${firstDay.day_number}`}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#11117C] px-7 py-3 text-sm font-medium text-white transition hover:bg-[#0d0d63]"
            >
              Begin this plan <FiArrowRight />
            </Link>
          )}
        </div>
      </section>

      {/* Hero image */}
      {heroImage && (
        <div className="mx-auto -mt-2 max-w-5xl px-6 pt-10">
          <img
            src={heroImage}
            alt={plan.title}
            className="h-64 w-full rounded-3xl object-cover md:h-96"
          />
        </div>
      )}

      {/* Days list */}
      <section className="mx-auto max-w-5xl px-6 py-14">
        <h2 className="font-[Lora] text-2xl font-semibold text-gray-900">
          What you'll read
        </h2>

        {days.length === 0 ? (
          <p className="mt-6 text-gray-600">
            Days for this plan are coming soon.
          </p>
        ) : (
          <ol className="mt-6 space-y-4">
            {days.map((d) => (
              <li key={d.id}>
                <Link
                  to={`/plans/${plan.slug}/day/${d.day_number}`}
                  className="group flex items-center gap-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 transition hover:ring-[#11117C]/30"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#11117C]/10 font-[Lora] text-lg font-semibold text-[#11117C]">
                    {d.day_number}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#11117C]">
                      Day {d.day_number}
                    </p>
                    <h3 className="truncate font-[Lora] text-lg font-semibold text-gray-900">
                      {d.title}
                    </h3>
                    {d.scripture_reference && (
                      <p className="mt-0.5 text-sm text-gray-500">
                        {d.scripture_reference}
                      </p>
                    )}
                  </div>
                  <FiArrowRight className="shrink-0 text-gray-400 transition group-hover:translate-x-1 group-hover:text-[#11117C]" />
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* Encouragement band */}
      <section className="bg-[#11117C]/6">
        <div className="mx-auto max-w-5xl px-6 py-14 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#11117C]">
            Start small. Return often.
          </p>
          <p className="mx-auto mt-3 max-w-2xl font-[Lora] text-2xl text-gray-900 md:text-3xl">
            You don't have to do it perfectly. Just make a little room.
          </p>
        </div>
      </section>
    </div>
  );
}
