import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { HeroImg } from "../assets";

const ease = [0.22, 1, 0.36, 1];

const Hero = () => {
  const reduce = useReducedMotion();

  // One orchestrated page-load sequence: the content rises in, staggered.
  const container = {
    hidden: {},
    show: {
      transition: { staggerChildren: 0.12, delayChildren: 0.25 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: reduce ? 0 : 24 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0.01 : 0.8, ease },
    },
  };

  return (
    <section className="w-full bg-white font-['Inter',sans-serif]">
      <div className="mx-auto w-full max-w-360 px-5 pb-12 pt-8 sm:px-8 lg:px-22 lg:pb-14 lg:pt-10">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduce ? 0.01 : 0.6, ease }}
          className="relative isolate flex min-h-115 w-full overflow-hidden rounded-[28px] lg:min-h-130"
        >
          {/* background image: slow settle from a slight zoom */}
          <motion.img
            src={HeroImg}
            alt="Morning light over quiet hills with a path through the grass"
            initial={{ scale: reduce ? 1 : 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: reduce ? 0.01 : 2.2, ease }}
            className="absolute inset-0 -z-20 h-full w-full object-cover"
          />

          {/* overlay for text legibility */}
          <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#11117C]/90 via-[#11117C]/60 to-[#11117C]/10 sm:via-[#11117C]/50" />
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/50 via-transparent to-transparent" />

          {/* content */}
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="flex w-full flex-col justify-between gap-10 p-6 sm:p-10 lg:p-14"
          >
            <motion.p
              variants={item}
              className="text-[11px] font-normal uppercase tracking-[0.16em] text-white/90"
            >
              A moment with God. Every day.
            </motion.p>

            <div className="max-w-140">
              <motion.h1
                variants={item}
                className="font-['Lora',serif] text-[40px] font-normal leading-[1.16] tracking-[-0.015em] text-white sm:text-[52px] lg:text-[60px] lg:leading-18"
              >
                A little stillness.
                <br />A deeper faith.
              </motion.h1>

              <motion.p
                variants={item}
                className="mt-5 max-w-140 text-[16px] leading-6.5 text-white/80 lg:text-[17px]"
              >
                Step away from the noise and into His presence.
                <br className="hidden lg:block" /> Make room for daily
                Scripture, honest reflection,
                <br className="hidden lg:block" /> and a faith that meets you
                right where you are.
              </motion.p>

              <motion.div
                variants={item}
                className="mt-7 flex flex-wrap items-center gap-x-5.5 gap-y-4"
              >
                <motion.a
                  href="/devotional-today"
                  whileHover={reduce ? undefined : { y: -2 }}
                  whileTap={reduce ? undefined : { scale: 0.97 }}
                  transition={{ duration: 0.2, ease }}
                  className="group inline-flex h-12 items-center gap-3 rounded bg-white px-6 text-[15px] font-medium text-[#11117C] transition-colors hover:bg-[#E0E0F8] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#11117C]"
                >
                  Read today’s devotional
                  <svg
                    viewBox="0 0 16 16"
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 8h10M9 4l4 4-4 4" />
                  </svg>
                </motion.a>
                <span className="text-[13px] text-white/80">
                  A few minutes. A fresh perspective.
                </span>
              </motion.div>

              <motion.p
                variants={item}
                className="mt-8 text-[11px] uppercase tracking-[0.14em] text-white/70"
              >
                Rooted in Scripture. Made for real life.
              </motion.p>
            </div>
          </motion.div>

          {/* calendar button (bottom-right) */}
          <motion.a
            href="/"
            aria-label="Browse devotionals by date"
            initial={{ opacity: 0, scale: reduce ? 1 : 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: reduce ? 0.01 : 0.6,
              delay: reduce ? 0 : 1.1,
              ease,
            }}
            whileHover={reduce ? undefined : { scale: 1.06 }}
            whileTap={reduce ? undefined : { scale: 0.95 }}
            className="absolute bottom-6 right-6 flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-md transition-colors hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:bottom-8 sm:right-8 sm:h-19 sm:w-19"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-6 w-6 sm:h-7 sm:w-7"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
              <path d="M8 3v4M16 3v4M3.5 10h17" />
              <path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01M16 17h.01" />
            </svg>
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
