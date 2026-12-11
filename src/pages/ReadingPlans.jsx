import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { supabase } from "../components/supabaseClient";
import PlanLibrary from "../components/PlanLibrary";
import Encouragement from "../components/Encouragement";

/* ───────── data ───────── */

const useFeaturedPlan = () => {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    (async () => {
      const published = () =>
        supabase.from("reading_plans").select("*").eq("status", "published");

      // 1. the plan flagged as featured
      let { data: row, error } = await published()
        .eq("is_featured", true)
        .order("published_at", { ascending: false, nullsFirst: false })
        .limit(1)
        .maybeSingle();

      if (error) console.error("Featured plan fetch failed:", error);

      // 2. fallback: first published plan by sort order, then newest
      if (!row) {
        ({ data: row } = await published()
          .order("sort_order", { ascending: true })
          .order("published_at", { ascending: false, nullsFirst: false })
          .limit(1)
          .maybeSingle());
      }

      if (!active) return;
      if (!row) {
        setLoading(false);
        return;
      }

      const { data: days, count } = await supabase
        .from("reading_plan_days")
        .select("day_number, title, scripture", { count: "exact" })
        .eq("plan_id", row.id)
        .order("day_number", { ascending: true })
        .limit(3);

      if (!active) return;

      setPlan({
        slug: row.slug,
        title: row.title,
        description: row.description,
        eyebrow: row.featured_label || "A good place to begin",
        days: count ?? days?.length ?? 0,
        preview: (days ?? []).map((d) => ({
          day: String(d.day_number).padStart(2, "0"),
          scripture: d.scripture,
          title: d.title,
        })),
      });
      setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, []);

  return { plan, loading };
};

/* ───────── components ───────── */

const PlansHeader = () => (
  <header className="font-poppins">
    <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#11117C]">
      Reading Plans
    </p>

    <h1 className="mt-6 max-w-xl font-['Lora',serif] text-4xl font-normal leading-[1.15] text-[#11117C] sm:text-5xl lg:text-[56px]">
      A little guidance for your walk with God.
    </h1>

    <p className="mt-6 max-w-md text-base leading-relaxed text-gray-500">
      Follow a simple path through Scripture, one day at a time. Find a reading
      plan for the season you're in.
    </p>
  </header>
);

const FeaturedPlanSkeleton = () => (
  <div
    className="h-72 animate-pulse rounded-lg bg-[#11117C]/10"
    aria-busy="true"
  />
);

const FeaturedPlan = ({ plan }) => (
  <section className="grid gap-10 rounded-lg bg-[#11117C] p-8 font-poppins text-white sm:p-10 lg:grid-cols-2 lg:gap-16">
    {/* Left: plan info */}
    <div className="min-w-0">
      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/70">
        {plan.eyebrow}
        {plan.days > 0 && (
          <>
            <span className="mx-2">·</span>
            {plan.days} {plan.days === 1 ? "day" : "days"}
          </>
        )}
      </p>

      <h2 className="mt-6 max-w-sm wrap-break-word font-['Lora',serif] text-3xl font-normal leading-tight sm:text-4xl">
        {plan.title}
      </h2>

      {plan.description && (
        <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-white/75">
          {plan.description}
        </p>
      )}

      <Link
        to={`/plans/${plan.slug}`}
        className="group mt-6 inline-flex items-center gap-2 text-sm font-medium text-white"
      >
        Begin this plan
        <FiArrowRight className="transition-transform group-hover:translate-x-1" />
      </Link>
    </div>

    {/* Right: first days preview */}
    {plan.preview.length > 0 && (
      <ul className="min-w-0 space-y-6">
        {plan.preview.map((item) => (
          <li key={item.day}>
            <p className="text-[11px] uppercase tracking-wider text-white/60">
              Day {item.day}
              {item.scripture && (
                <>
                  <span className="mx-1">/</span> {item.scripture}
                </>
              )}
            </p>
            <p className="mt-1 wrap-break-word font-['Lora',serif] text-xl font-normal">
              {item.title}
            </p>
          </li>
        ))}
      </ul>
    )}
  </section>
);

const ReadingPlans = () => {
  const { plan, loading } = useFeaturedPlan();

  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
        <PlansHeader />

        {loading ? (
          <div className="mt-14">
            <FeaturedPlanSkeleton />
          </div>
        ) : (
          plan && (
            <div className="mt-14">
              <FeaturedPlan plan={plan} />
            </div>
          )
        )}

        <div className="mt-20">
          <PlanLibrary />
        </div>
      </div>
      <Encouragement />
    </main>
  );
};

export default ReadingPlans;
