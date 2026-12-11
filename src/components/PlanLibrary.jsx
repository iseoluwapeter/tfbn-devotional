import React, { useEffect, useState } from "react";
import { FiArrowRight } from "react-icons/fi";
import { supabase } from "./supabaseClient";
import { Link } from "react-router-dom";

const ALL = "all";

const PlanCard = ({ plan }) => (
  <article
    className={`flex min-h-[280px] flex-col rounded-md p-7 ${
      plan.accent === "warm" ? "bg-[#F1E6D8]" : "bg-[#ECECF5]"
    }`}
  >
    <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#11117C]">
      {plan.plan_categories?.name}
    </p>

    <h3 className="mt-8 font-['Lora',serif] text-[26px] font-normal leading-tight text-[#11117C]">
      {plan.title}
    </h3>

    <p className="mt-5 text-[15px] leading-relaxed text-gray-500">
      {plan.description}
    </p>

    <div className="mt-auto flex items-center justify-between pt-8">
      <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-gray-500">
        {plan.reading_plan_days?.[0]?.count ?? 0} days
      </span>

      <Link to={`/plans/${plan.slug}`}>
        View plan
        <FiArrowRight className="transition-transform group-hover:translate-x-1" />
      </Link>
    </div>
  </article>
);

const CardSkeleton = () => (
  <div className="min-h-[280px] animate-pulse rounded-md bg-[#ECECF5]" />
);

const PlanLibrary = () => {
  const [categories, setCategories] = useState([]);
  const [plans, setPlans] = useState([]);
  const [active, setActive] = useState(ALL);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);

      const [categoriesRes, plansRes] = await Promise.all([
        supabase
          .from("plan_categories")
          .select("id, name, slug")
          .eq("show_as_filter", true)
          .order("sort_order"),
        supabase
          .from("reading_plans")
          .select(
            "id, slug, title, description, accent, plan_categories(name, slug), reading_plan_days(count)",
          )
          .eq("status", "published")
          .order("sort_order"),
      ]);

      if (cancelled) return;

      if (categoriesRes.error || plansRes.error) {
        console.error(categoriesRes.error || plansRes.error);
        setError("We couldn't load the reading plans. Please try again.");
      } else {
        setCategories(categoriesRes.data);
        setPlans(plansRes.data);
      }
      setLoading(false);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const visiblePlans =
    active === ALL
      ? plans
      : plans.filter((plan) => plan.plan_categories?.slug === active);

  return (
    <section className="font-poppins">
      <h2 className="font-['Lora',serif] text-3xl font-normal text-[#11117C] sm:text-4xl">
        Find your next small step
      </h2>

      {/* Filter pills */}
      <div className="mt-8 flex flex-wrap gap-3">
        {[{ slug: ALL, name: "All plans" }, ...categories].map((filter) => (
          <button
            key={filter.slug}
            type="button"
            onClick={() => setActive(filter.slug)}
            className={`rounded-full px-5 py-2.5 text-sm transition-colors ${
              active === filter.slug
                ? "bg-[#11117C] text-white"
                : "bg-[#ECECF5] text-[#11117C] hover:bg-[#DEDEEE]"
            }`}
          >
            {filter.name}
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {loading &&
          Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}

        {!loading &&
          !error &&
          visiblePlans.map((plan) => <PlanCard key={plan.id} plan={plan} />)}
      </div>

      {error && <p className="mt-8 text-sm text-red-600">{error}</p>}

      {!loading && !error && visiblePlans.length === 0 && (
        <p className="mt-8 text-sm text-gray-500">
          No plans in this category yet.
        </p>
      )}
    </section>
  );
};

export default PlanLibrary;
