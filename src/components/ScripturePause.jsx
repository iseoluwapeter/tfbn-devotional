import React from "react";
import { motion, useReducedMotion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1];

const ScripturePause = ({
  eyebrow = "Words to carry with you",
  verse = [
    "“He maketh me to lie down in green pastures:",
    "he leadeth me beside the still waters.”",
  ],
  reference = "Psalm 23:2 · KJV",
}) => {
  const reduce = useReducedMotion();

  // Plays once, when the section scrolls into view.
  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.28 } },
  };

  const fade = {
    hidden: { opacity: 0, y: reduce ? 0 : 16 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0.01 : 0.9, ease },
    },
  };

  return (
    <section
      aria-label="Scripture to carry with you"
      className="w-full bg-[#11117C] font-['Inter',sans-serif]"
    >
      <motion.figure
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.5 }}
        className="mx-auto flex w-full max-w-360] flex-col items-center px-5 py-14 text-center sm:px-8 lg:py-16"
      >
        <motion.figcaption
          variants={fade}
          className="order-first text-[11px] uppercase tracking-[0.04em] text-white/75"
        >
          {eyebrow}
        </motion.figcaption>

        <blockquote className="mt-6 max-w-180 font-['Lora',serif] text-[24px] font-normal leading-[1.3] tracking-[-0.005em] text-white sm:text-[30px] lg:mt-7 lg:text-[34px] lg:leading-10.25">
          {verse.map((line, i) => (
            <motion.span
              key={i}
              variants={fade}
              className="inline-block lg:block"
            >
              {line}
              {i < verse.length - 1 && <span className="lg:hidden"> </span>}
            </motion.span>
          ))}
        </blockquote>

        <motion.p
          variants={fade}
          className="mt-6 text-[11px] uppercase tracking-[0.04em] text-white/75 lg:mt-6.5"
        >
          {reference}
        </motion.p>
      </motion.figure>
    </section>
  );
};

export default ScripturePause;
