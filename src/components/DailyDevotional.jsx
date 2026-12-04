import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { devotionalImage } from "../assets";
import ShareButton from "./ShareButton";

const ease = [0.22, 1, 0.36, 1];

const DailyDevotional = ({
  date = "Monday, June 16",
  readTime = "5 min read",
  tag = "Trust",
  title = "Grace for the unhurried soul",
  verse = "“Be still, and know that I am God.”",
  reference = "Psalm 46:10 · KJV",
  excerpt = "You don’t have to carry tomorrow before it comes. Today, we’re making space to slow down, release what we cannot control, and rest in the God who holds it all.",
  commentary = "", // full commentary/reflection from Supabase (HTML is fine, it gets stripped and truncated)
  slug = "grace-for-the-unhurried-soul",
  image = devotionalImage,
  href = "/",
}) => {
  const reduce = useReducedMotion();

  // Plays once, when the section scrolls into view.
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

  // Text column: its own stagger, starting just after the image.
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

        {/* card */}
        <motion.article
          variants={fade}
          className="grid rounded-lg bg-[#EBEBF3] lg:h-120 lg:grid-cols-[480fr_784fr]"
        >
          {/* image wrapper clips the zoom so the rounded corners stay intact */}
          <div className="h-full w-full overflow-hidden rounded-t-lg lg:rounded-l-lg lg:rounded-tr-none">
            <motion.img
              variants={imageReveal}
              src={image}
              alt="Olive branch in a clay vase on a sunlit window ledge"
              className="aspect-4/3 h-full w-full object-cover lg:aspect-auto"
            />
          </div>

          <motion.div
            variants={textColumn}
            className="flex flex-col justify-start px-6 py-8 sm:px-10 sm:py-10 lg:px-14 lg:pb-0 lg:pt-12"
          >
            <motion.p
              variants={fade}
              className="text-[11px] uppercase tracking-[0.04em] text-[#11117C]"
            >
              Today’s devotional
              <span className="mx-2">·</span>
              {tag}
            </motion.p>

            <motion.h3
              variants={fade}
              className="mt-6 max-w-85 font-['Lora',serif] text-[34px] font-normal leading-[1.24] tracking-[-0.01em] text-[#11117C] sm:text-[38px] lg:text-[42px] lg:leading-13"
            >
              {title}
            </motion.h3>

            <motion.p
              variants={fade}
              className="mt-4 font-['Lora',serif] text-[18px] leading-7 text-[#11117C] lg:text-[20px]"
            >
              {verse}
            </motion.p>

            <motion.p
              variants={fade}
              className="mt-4.5 text-[10px] uppercase tracking-[0.06em] text-neutral-500"
            >
              {reference}
            </motion.p>

            <motion.p
              variants={fade}
              className="mt-5 max-w-165 text-[16px] leading-6 text-neutral-500"
            >
              {excerpt}
            </motion.p>

            <motion.div
              variants={fade}
              className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 lg:mt-5"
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
                reference={reference}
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
