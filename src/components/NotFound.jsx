import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { FiArrowRight, FiArrowLeft } from "react-icons/fi";

const ease = [0.22, 1, 0.36, 1];

const NotFound = ({
  title = "This page seems to have wandered off.",
  message = "The page you’re looking for doesn’t exist or may have moved. Let’s help you find your way back.",
}) => {
  const reduce = useReducedMotion();
  const navigate = useNavigate();

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.09 } },
  };

  const fade = {
    hidden: { opacity: 0, y: reduce ? 0 : 20 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0.01 : 0.7, ease },
    },
  };

  const links = [
    { to: "/", label: "Today’s devotional" },
    { to: "/plans", label: "Reading plans" },
  ];

  return (
    <main className="flex min-h-[70vh] w-full items-center bg-white font-['Inter',sans-serif]">
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="mx-auto w-full max-w-3xl px-6 py-20 text-center sm:py-28"
      >
        <motion.p
          variants={fade}
          aria-hidden="true"
          className="font-['Lora',serif] text-[96px] font-normal leading-none tracking-[-0.02em] text-[#11117C]/15 sm:text-[140px]"
        >
          404
        </motion.p>

        <motion.p
          variants={fade}
          className="mt-4 text-[11px] font-medium uppercase tracking-[0.14em] text-[#11117C]"
        >
          Page not found
        </motion.p>

        <motion.h1
          variants={fade}
          className="mx-auto mt-5 max-w-xl wrap-break-word font-['Lora',serif] text-3xl font-normal leading-[1.2] tracking-[-0.01em] text-[#11117C] sm:text-4xl lg:text-[42px]"
        >
          {title}
        </motion.h1>

        <motion.p
          variants={fade}
          className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-neutral-500 sm:text-base"
        >
          {message}
        </motion.p>

        <motion.div
          variants={fade}
          className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6"
        >
          <Link
            to="/"
            className="group inline-flex items-center gap-3 rounded bg-[#11117C] px-6 py-3 text-[15px] text-white transition-colors hover:bg-[#0c0c5c] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#11117C] focus-visible:ring-offset-4"
          >
            Back to home
            <FiArrowRight className="transition-transform duration-200 group-hover:translate-x-1" />
          </Link>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="group inline-flex items-center gap-2 rounded text-[15px] text-[#11117C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#11117C] focus-visible:ring-offset-4"
          >
            <FiArrowLeft className="transition-transform duration-200 group-hover:-translate-x-1" />
            Go back
          </button>
        </motion.div>

        <motion.div
          variants={fade}
          className="mx-auto mt-14 max-w-md border-t border-[#D3D5EA] pt-6"
        >
          <p className="text-[11px] uppercase tracking-[0.06em] text-neutral-500">
            Or try one of these
          </p>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[15px]">
            {links.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  className="text-[#11117C] underline-offset-4 hover:underline focus:outline-none focus-visible:underline"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </motion.div>
      </motion.div>
    </main>
  );
};

export default NotFound;
