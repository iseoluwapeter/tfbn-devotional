import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import ShareButton from "./ShareButton";
import useLatestDevotional from "./useLatestDevotional";

const ease = [0.22, 1, 0.36, 1];

const DailyDevotional = () => {
  const reduce = useReducedMotion();
  const { devotional, loading } = useLatestDevotional();

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.1 } },
  };

  const fade = {
    hidden: { opacity: 0, y: reduce ? 0 : 20 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0.01 : 0.8, ease },
    },
  };

  const textColumn = {
    hidden: {},
    show: { transition: { staggerChildren: 0.09, delayChildren: 0.2 } },
  };

  const imageReveal = {
    hidden: { opacity: 0, scale: reduce ? 1 : 1.06 },
    show: {
      opacity: 1,
      scale: 1,
      transition: { duration: reduce ? 0.01 : 1.2, ease },
    },
  };

  if (loading) {
    return (
      <section className="w-full bg-white">
        <div className="mx-auto w-full max-w-360 px-5 pb-12 pt-7 sm:px-8 lg:px-22 lg:pb-19">
          <div className="mb-5 h-8 w-64 animate-pulse rounded bg-[#EBEBF3] lg:mb-6" />
          <div className="h-120 animate-pulse rounded-lg bg-[#EBEBF3]" />
        </div>
      </section>
    );
  }

  if (!devotional) return null;

  const { date, readTime, title, verse, excerpt, commentary, slug, image } =
    devotional;
  const href = `/devotionals/${slug}`; // adjust to your devotional route

  return (
    <section
      aria-labelledby="daily-devotional-heading"
      className="w-full bg-white font-['Inter',sans-serif]"
    >
      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.25 }}
        className="mx-auto w-full max-w-360 px-5 pb-12 pt-7 sm:px-8 lg:px-22 lg:pb-19"
      >
        {/* heading row */}
        <motion.div
          variants={fade}
          className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between lg:mb-6"
        >
          <h2
            id="daily-devotional-heading"
            className="font-['Lora',serif] text-[28px] font-normal leading-[1.3] tracking-[-0.01em] text-[#11117C] sm:text-[32px] lg:text-[34px]"
          >
            A little light for today
          </h2>
          <p className="text-[11px] uppercase tracking-[0.06em] text-neutral-500 sm:pt-1.5">
            {date}
            <span className="mx-2.5">/</span>
            {readTime}
          </p>
        </motion.div>

        {/* card: min-height instead of fixed height so content can never overflow */}
        <motion.article
          variants={fade}
          className="grid rounded-lg bg-[#EBEBF3] lg:min-h-120 lg:grid-cols-[480fr_784fr]"
        >
          {/* image wrapper clips the zoom so the rounded corners stay intact */}
          <div className="relative w-full overflow-hidden rounded-t-lg lg:rounded-l-lg lg:rounded-tr-none">
            {image ? (
              <motion.img
                variants={imageReveal}
                src={image}
                alt={title}
                className="aspect-4/3 w-full object-cover lg:absolute lg:inset-0 lg:aspect-auto lg:h-full"
              />
            ) : (
              <div className="aspect-4/3 w-full bg-[#11117C]/10 lg:absolute lg:inset-0 lg:aspect-auto lg:h-full" />
            )}
          </div>

          <motion.div
            variants={textColumn}
            className="flex min-w-0 flex-col justify-center px-6 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-12"
          >
            <motion.p
              variants={fade}
              className="text-[11px] uppercase tracking-[0.04em] text-[#11117C]"
            >
              Today’s devotional
            </motion.p>

            <motion.h3
              variants={fade}
              className="mt-5 line-clamp-3 max-w-xl wrap-break-word font-['Lora',serif] text-[30px] font-normal leading-[1.2] tracking-[-0.01em] text-[#11117C] sm:text-[34px] lg:text-[38px]"
            >
              {title}
            </motion.h3>

            {verse && (
              <motion.p
                variants={fade}
                className="mt-4 line-clamp-3 bwrap-break-word font-['Lora',serif] text-[17px] leading-7 text-[#11117C] lg:text-[19px]"
              >
                {verse}
              </motion.p>
            )}

            <motion.p
              variants={fade}
              className="mt-4 line-clamp-3 max-w-165 wrap-break-word text-[15px] leading-6 text-neutral-500 lg:text-[16px]"
            >
              {excerpt}
            </motion.p>

            <motion.div
              variants={fade}
              className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3"
            >
              <a
                href={href}
                className="group inline-flex w-fit items-center gap-3 rounded text-[15px] text-[#11117C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#11117C] focus-visible:ring-offset-4"
              >
                Read the devotional
                <svg
                  viewBox="0 0 16 16"
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
              </a>

              <ShareButton
                slug={slug}
                title={title}
                verse={verse}
                commentary={commentary || excerpt}
              />
            </motion.div>
          </motion.div>
        </motion.article>
      </motion.div>
    </section>
  );
};

export default DailyDevotional;
