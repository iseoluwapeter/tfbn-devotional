import React from "react";
import { motion, useReducedMotion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1];

const defaultSteps = [
  {
    title: "Read slowly",
    description:
      "Begin with Scripture. Let a few living words speak into your ordinary day.",
  },
  {
    title: "Make room",
    description:
      "Pause with a guided reflection. Listen for what God might be inviting you into.",
  },
  {
    title: "Carry it with you",
    description:
      "Close with a simple prayer. Take a little truth into whatever comes next.",
  },
];

const DailyRhythm = ({
  eyebrow = "Less noise. More presence.",
  heading = "A small rhythm. A lasting change.",
  steps = defaultSteps,
}) => {
  const reduce = useReducedMotion();

  // Plays once, when the section scrolls into view.
  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.12 } },
  };

  const fade = {
    hidden: { opacity: 0, y: reduce ? 0 : 20 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0.01 : 0.8, ease },
    },
  };

  // Steps: their own stagger, starting just after the header.
  const stepList = {
    hidden: {},
    show: { transition: { staggerChildren: 0.18, delayChildren: 0.15 } },
  };

  return (
    <section
      aria-labelledby="daily-rhythm-heading"
      className="w-full bg-white font-['Inter',sans-serif]"
    >
      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.3 }}
        className="mx-auto w-full max-w-360 px-5 pb-14 pt-8 sm:px-8 lg:px-22 lg:pb-16"
      >
        {/* header */}
        <div className="text-center">
          <motion.p
            variants={fade}
            className="text-[10px] uppercase leading-3.5 tracking-[0.04em] text-[#11117C]"
          >
            {eyebrow}
          </motion.p>
          <motion.h2
            variants={fade}
            id="daily-rhythm-heading"
            className="mt-2.5 font-['Lora',serif] text-[28px] font-normal leading-[1.3] tracking-[-0.01em] text-[#11117C] sm:text-[32px] lg:text-[36px] lg:leading-11.5"
          >
            {heading}
          </motion.h2>
        </div>

        {/* steps */}
        <motion.ol
          variants={stepList}
          className="mt-10 grid gap-10 sm:grid-cols-2 lg:mt-10.5 lg:grid-cols-3 lg:gap-x-16.25"
        >
          {steps.map((step, i) => (
            <motion.li key={step.title} variants={fade}>
              <span
                aria-hidden="true"
                className="block font-['Lora',serif] text-[30px] font-normal leading-9 text-[#8C8EC0]"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 font-['Lora',serif] text-[22px] font-normal leading-8 text-[#11117C] lg:text-[24px]">
                {step.title}
              </h3>
              <p className="mt-2.5 max-w-94.5 text-[14px] leading-5.5 text-neutral-500">
                {step.description}
              </p>
            </motion.li>
          ))}
        </motion.ol>
      </motion.div>
    </section>
  );
};

export default DailyRhythm;
