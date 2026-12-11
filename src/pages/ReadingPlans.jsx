import React from "react";
import { FiArrowRight } from "react-icons/fi";
import PlanLibrary from "../components/PlanLibrary";
import Encouragement from "../components/Encouragement";

const featuredPlan = {
  slug: "when-your-heart-needs-rest",
  eyebrow: "A good place to begin",
  days: 7,
  title: "When your heart needs rest",
  description:
    "A seven-day invitation to trade anxious thoughts for the steady peace of God's presence.",
  preview: [
    { day: "01", scripture: "Psalm 46:10", title: "Permission to pause" },
    { day: "02", scripture: "Matthew 11:28–30", title: "Held, not hurried" },
    {
      day: "03",
      scripture: "Philippians 4:6–7",
      title: "Peace in the present",
    },
  ],
};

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

const FeaturedPlan = ({ plan }) => (
  <section className="grid gap-10 rounded-lg bg-[#11117C] p-8 font-poppins text-white sm:p-10 lg:grid-cols-2 lg:gap-16">
    {/* Left: plan info */}
    <div>
      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/70">
        {plan.eyebrow} <span className="mx-2">·</span> {plan.days} days
      </p>

      <h2 className="mt-6 max-w-sm font-['Lora',serif] text-3xl font-normal leading-tight sm:text-4xl">
        {plan.title}
      </h2>

      <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-white/75">
        {plan.description}
      </p>

      <a
        href={`/plans/${plan.slug}`}
        className="group mt-6 inline-flex items-center gap-2 text-sm font-medium text-white"
      >
        Begin this plan
        <FiArrowRight className="transition-transform group-hover:translate-x-1" />
      </a>
    </div>

    {/* Right: first days preview */}
    <ul className="space-y-6">
      {plan.preview.map((item) => (
        <li key={item.day}>
          <p className="text-[11px] uppercase tracking-wider text-white/60">
            Day {item.day} <span className="mx-1">/</span> {item.scripture}
          </p>
          <p className="mt-1 font-['Lora',serif] text-xl font-normal">
            {item.title}
          </p>
        </li>
      ))}
    </ul>
  </section>
);

const ReadingPlans = () => {
  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
        <PlansHeader />
        <div className="mt-14">
          <FeaturedPlan plan={featuredPlan} />
        </div>
        <div className="mt-20">
          <PlanLibrary />
        </div>
      </div>
      <Encouragement />
    </main>
  );
};

export default ReadingPlans;
