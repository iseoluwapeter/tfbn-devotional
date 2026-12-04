import React from "react";

const Arrow = ({ className = "" }) => (
  <svg
    viewBox="0 0 16 16"
    className={`h-4 w-4 transition-transform duration-200 ${className}`}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 8h10M9 4l4 4-4 4" />
  </svg>
);

// Card tints are soft blues + one warm sand so the set blends with #11117C
const defaultPlans = [
  {
    category: "Finding peace",
    title: ["When your heart", "needs rest"],
    description:
      "Trade anxious thoughts for the steady peace of God’s presence.",
    days: 7,
    href: "/reading-plans/finding-peace",
    bg: "bg-[#E7E8F3]",
  },
  {
    category: "Growing in faith",
    title: ["Trusting the", "unseen"],
    description:
      "Find courage to take the next step, even when the way isn’t clear.",
    days: 5,
    href: "/reading-plans/growing-in-faith",
    bg: "bg-[#EFEAE1]",
  },
  {
    category: "Everyday gratitude",
    title: ["The beauty", "in the ordinary"],
    description:
      "Notice the small gifts. Rediscover the sacred in your everyday.",
    days: 7,
    href: "/reading-plans/everyday-gratitude",
    bg: "bg-[#E3E6F2]",
  },
];

const ExploreBySeason = ({
  heading = "Faith for the season you’re in",
  subheading = "However you’re arriving today, there’s a place to begin.",
  allHref = "/reading-plans",
  plans = defaultPlans,
}) => {
  return (
    <section
      aria-labelledby="explore-season-heading"
      className="w-full bg-white font-['Inter',sans-serif]"
    >
      <div className="mx-auto w-full max-w-360 px-5 py-12 sm:px-8 lg:px-22lg:py-19.5">
        {/* header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <h2
            id="explore-season-heading"
            className="font-['Lora',serif] text-[30px] font-normal leading-tight tracking-[-0.01em] text-[#11117C] sm:text-[34px] lg:text-[38px]"
          >
            {heading}
          </h2>
          <a
            href={allHref}
            className="group inline-flex w-fit items-center gap-3 rounded text-[14px] leading-5 text-[#11117C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#11117C] focus-visible:ring-offset-4"
          >
            Explore all reading plans
            <Arrow className="group-hover:translate-x-1" />
          </a>
        </div>

        <p className="mt-3 text-[16px] leading-6 text-neutral-500 lg:mt-4">
          {subheading}
        </p>

        {/* cards */}
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan, i) => (
            <li key={plan.title.join(" ")}>
              <a
                href={plan.href}
                className={`group flex h-full min-h-70.75 flex-col rounded-md p-7.5 transition-shadow hover:shadow-[0_8px_24px_-12px_rgba(17,17,124,0.35)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#11117C] focus-visible:ring-offset-2 lg:h-70.75 ${plan.bg}`}
              >
                <p className="text-[10px] uppercase leading-3.5 tracking-[0.04em] text-[#11117C]">
                  {String(i + 1).padStart(2, "0")} / {plan.category}
                </p>

                <h3 className="mt-6.5 font-['Lora',serif] text-[28px] font-normal leading-8.5 tracking-[-0.01em] text-[#11117C] sm:text-[30px] lg:text-[32px] lg:leading-9.5">
                  {plan.title.map((line, j) => (
                    <React.Fragment key={j}>
                      {line}
                      {j < plan.title.length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </h3>

                <p className="mt-5 text-[14px] leading-5.5 text-neutral-500">
                  {plan.description}
                </p>

                <div className="mt-auto flex items-end justify-between pt-6">
                  <span className="text-[10px] uppercase leading-3.5 tracking-[0.04em] text-[#11117C]">
                    {plan.days} days
                  </span>
                  <span className="inline-flex items-center gap-2 text-[14px] leading-5 text-[#11117C]">
                    Explore plan
                    <Arrow className="group-hover:translate-x-1" />
                  </span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default ExploreBySeason;
