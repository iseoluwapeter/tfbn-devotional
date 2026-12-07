import React from "react";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import { Welcome } from "../assets";

/* ---------- Content ---------- */
const MINISTRY_NAME = "The Faithlife Believers Network";

const STORY_BLOCKS = [
  {
    title: "How it all began",
    text: "It began with a few believers who had a deep desire to know more of God’s Word, to discover their true identity in Christ, and to have their lives transformed by the power of the Word. What started as a small Bible seminar soon grew into weekly gatherings filled with the Word, worship, discipleship, and the love of Christ.",
  },
  {
    title: "Growing together in faith",
    text: "These meetings evolved into a movement centered on fellowship, the Word, and spiritual growth. As the vision expanded, we reached more people online and offline through discipleship programs, fellowships, devotionals, outreaches, and conferences such as The Word Conference, Believers Meetings, and Faith Seminars. Through these ministries, God has built a strong family of believers, connected in faith, united in purpose, and walking in love.",
  },
  {
    title: "Where we are today",
    text: "Today, The Faith Life Believers Network (TFBN) stands as a growing Christian community devoted to empowering hearts, nurturing souls, and raising faith-filled disciples for the Kingdom of God. Our mission remains the same: to raise and build stronger and bolder believers who are unashamed of the Gospel of Christ and bold to live out their faith.",
  },
];

const PURPOSE =
  "To help people grow daily in their relationship with God through His Word, prayer and a community that encourages them to live out their faith.";

const BELIEFS = [
  {
    title: "The Word of God",
    text: "We believe the Bible is God’s inspired Word and the foundation for how we live.",
  },
  {
    title: "Salvation in Christ",
    text: "We believe Jesus Christ is Lord and that new life is found in Him alone.",
  },
  {
    title: "The Power of Prayer",
    text: "We believe prayer connects us to God and changes us from the inside out.",
  },
  {
    title: "Love in Action",
    text: "We believe faith is shown through love, kindness and service to others.",
  },
];

const SERVICES = [
  {
    title: "MOT (Moment of Truth)",
    text: "A life-transforming gathering centered on the undiluted Word of God. MOT is where truth meets transformation, inspiring believers to walk in light, faith, and grace every week.",
    cta: "Join a Session",
    to: "/mot",
  },
  {
    title: "FaithLife Discipleship Academy",
    text: "An intensive yearly discipleship course designed to equip believers with deep biblical understanding and spiritual maturity. Build a solid foundation for your faith journey.",
    cta: "Enroll Now",
    to: "/academy",
  },
];

/* ---------- Abstract dotted + net background ---------- */
const BRAND_RGB = "17,17,124"; // #11117C

const FADES = {
  none: undefined,
  left: "linear-gradient(to left, #000 30%, transparent 100%)", // visible on the right
  right: "linear-gradient(to right, #000 30%, transparent 100%)", // visible on the left
  top: "linear-gradient(to top, #000 20%, transparent 95%)", // visible at the bottom
  bottom: "linear-gradient(to bottom, #000 30%, transparent 100%)", // visible at the top
  edges: "radial-gradient(ellipse at center, transparent 25%, #000 95%)", // clear behind content
};

/**
 * variant: "dots" = evenly spaced dots, "net" = grid lines with a dot at every crossing
 * dark: use white instead of brand blue (for dark backgrounds)
 * Position it with className, e.g. className="inset-0"
 */
const Pattern = ({
  variant = "net",
  size = 56,
  fade = "none",
  dark = false,
  className = "",
}) => {
  const c = dark ? "255,255,255" : BRAND_RGB;
  const half = size / 2;

  // Opacity levels (lower = fainter)
  const DOT = 0.16; // plain dots
  const NODE = 0.2; // dots at grid crossings
  const LINE = 0.055; // grid lines

  const style =
    variant === "dots"
      ? {
          backgroundImage: `radial-gradient(rgba(${c},${DOT}) 1.3px, transparent 1.7px)`,
          backgroundSize: "22px 22px",
        }
      : {
          backgroundImage: [
            `radial-gradient(circle at center, rgba(${c},${NODE}) 2px, transparent 2.6px)`,
            `linear-gradient(to right, rgba(${c},${LINE}) 1px, transparent 1px)`,
            `linear-gradient(to bottom, rgba(${c},${LINE}) 1px, transparent 1px)`,
          ].join(","),
          backgroundSize: `${size}px ${size}px`,
          backgroundPosition: `0 0, ${half}px 0, 0 ${half}px`,
        };

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute ${className}`}
      style={{
        ...style,
        WebkitMaskImage: FADES[fade],
        maskImage: FADES[fade],
      }}
    />
  );
};

/* Soft colour glow, like the tinted corners in the reference */
const Glow = ({ className = "", tone = "brand" }) => (
  <div
    aria-hidden
    className={`pointer-events-none absolute rounded-full blur-3xl ${
      tone === "mint" ? "bg-emerald-200/40" : "bg-[#11117C]/10"
    } ${className}`}
  />
);

/* ---------- Helpers ---------- */
const ease = [0.22, 1, 0.36, 1];

const Reveal = ({ children, delay = 0, className = "" }) => (
  <motion.div
    initial={{ opacity: 0, y: 28 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-80px" }}
    transition={{ duration: 0.8, delay, ease }}
    className={className}
  >
    {children}
  </motion.div>
);

const Eyebrow = ({ children, light = false }) => (
  <p
    className={`text-[11px] font-medium uppercase tracking-[0.22em] ${
      light ? "text-white/70" : "text-[#11117C]"
    }`}
  >
    {children}
  </p>
);

const Container = ({ children, className = "" }) => (
  <div className={`mx-auto max-w-6xl px-6 sm:px-10 lg:px-16 ${className}`}>
    {children}
  </div>
);

/* ---------- Page ---------- */
const OurStory = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <main className="bg-white font-sans text-slate-600 antialiased">
      {/* 1. Hero */}
      <section className="relative overflow-hidden">
        <Pattern variant="dots" fade="bottom" className="inset-0" />
        <Pattern
          variant="net"
          fade="left"
          className="inset-y-0 right-0 w-full md:w-3/5"
        />
        <Glow tone="mint" className="-left-24 top-10 h-72 w-72" />
        <Glow className="-right-24 -top-24 h-80 w-80" />

        <Container className="relative pb-20 pt-24 sm:pb-28 sm:pt-32">
          <Reveal>
            <Eyebrow>Our story &amp; what we believe</Eyebrow>
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className="mt-8 font-serif text-5xl leading-[1.08] tracking-tight text-slate-900 sm:text-6xl lg:text-7xl">
              Welcome to
              <br />
              <span className="text-[#11117C]">{MINISTRY_NAME}</span>
            </h1>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-8 max-w-xl text-base leading-relaxed sm:text-lg">
              Connecting believers across the world through shared faith,
              meaningful fellowship, spiritual growth, and a united purpose to
              inspire, support, and strengthen one another daily.
            </p>
          </Reveal>
        </Container>
      </section>

      {/* 2. Our story */}
      <section className="pb-24 sm:pb-32">
        <Container>
          <div className="grid items-start gap-12 md:grid-cols-2 lg:gap-20">
            <Reveal className="md:sticky md:top-24">
              <div className="relative">
                <div
                  aria-hidden
                  className="absolute -bottom-4 -left-4 h-full w-full rounded-md bg-[#11117C]/10"
                />
                <img
                  src={Welcome}
                  alt="Believers gathered in fellowship"
                  className="relative aspect-square w-full rounded-md object-cover shadow-[0_20px_50px_-20px_rgba(17,17,124,0.4)]"
                  loading="lazy"
                />
              </div>
            </Reveal>

            <div>
              <Reveal>
                <Eyebrow>Our story</Eyebrow>
                <h2 className="mt-6 font-serif text-4xl leading-tight text-slate-900 sm:text-5xl">
                  A journey of faith
                  <br />
                  and purpose.
                </h2>
                <p className="mt-6 text-[15px] leading-[1.8] sm:text-base">
                  From small beginnings, God has brought us into a thriving
                  network of believers united in faith, walking by faith, and
                  sharing the love of Jesus Christ.
                </p>
              </Reveal>

              <div className="mt-10 space-y-9">
                {STORY_BLOCKS.map(({ title, text }) => (
                  <Reveal key={title} delay={0.05}>
                    <div className="border-l-2 border-[#11117C]/20 pl-6 transition-colors duration-300 hover:border-[#11117C]">
                      <h3 className="font-serif text-2xl text-slate-900">
                        {title}
                      </h3>
                      <p className="mt-3 text-[15px] leading-[1.8]">{text}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 3. Purpose */}
      <section className="pb-24 sm:pb-32">
        <Container>
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-[#11117C] px-6 py-14 text-center text-white sm:px-16 sm:py-20">
              <Pattern variant="net" dark fade="edges" className="inset-0" />
              <div className="relative">
                <Eyebrow light>Our purpose</Eyebrow>
                <p className="mx-auto mt-6 max-w-3xl font-serif text-2xl leading-relaxed sm:text-3xl">
                  {PURPOSE}
                </p>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* 4. What we believe */}
      <section className="relative overflow-hidden bg-[#11117C]/5">
        <Pattern
          variant="net"
          fade="top"
          className="inset-x-0 bottom-0 h-3/4"
        />
        <Container className="relative py-20 sm:py-28">
          <Reveal>
            <Eyebrow>What we believe</Eyebrow>
            <h2 className="mt-6 font-serif text-3xl leading-tight text-slate-900 sm:text-4xl lg:text-5xl">
              The foundation of {MINISTRY_NAME}
            </h2>
            <p className="mt-5 text-base sm:text-lg">
              These convictions are at the heart of every reflection we share.
            </p>
          </Reveal>

          <div className="mt-14 grid gap-x-20 gap-y-12 sm:grid-cols-2">
            {BELIEFS.map(({ title, text }, i) => (
              <Reveal key={title} delay={(i % 2) * 0.1}>
                <div className="group border-t border-[#11117C]/20 pt-6">
                  <span className="font-serif text-2xl text-[#11117C]/40 transition-colors duration-300 group-hover:text-[#11117C]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-4 font-serif text-2xl leading-snug text-slate-900">
                    {title}
                  </h3>
                  <p className="mt-3 max-w-md text-[15px] leading-relaxed">
                    {text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* 5. President */}
      <section className="py-24 sm:py-32">
        <Container>
          <Reveal>
            <div className="mx-auto max-w-3xl border-y border-[#11117C]/15 py-14 text-center sm:py-16">
              <Eyebrow>Meet our president</Eyebrow>
              <h2 className="mt-6 font-serif text-4xl leading-tight text-slate-900 sm:text-5xl">
                Pastor Jesulayomi Oladejo
              </h2>
              <p className="mx-auto mt-8 max-w-2xl text-[15px] leading-[1.8] sm:text-base">
                Pastor Jesulayomi Oladejo is the president and founding pastor
                of The Faithlife Believers’ Network, and the writer of the
                devotionals shared on this platform. With a heart for people and
                a passion for the gospel, he continues to guide believers toward
                a deeper relationship with God through love, discipleship, and
                service.
              </p>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* 6. Services */}
      <section className="bg-[#11117C]/5">
        <Container className="py-20 sm:py-28">
          <Reveal>
            <Eyebrow>Our service experience</Eyebrow>
            <h2 className="mt-6 max-w-2xl font-serif text-3xl leading-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Gatherings that ignite faith and deepen truth.
            </h2>
            <p className="mt-5 max-w-xl text-base sm:text-lg">
              Discover powerful gatherings and spiritual growth programs that
              build lasting transformation.
            </p>
          </Reveal>

          <div className="mt-14 grid gap-6 md:grid-cols-2">
            {SERVICES.map(({ title, text, cta, to }, i) => (
              <Reveal key={title} delay={i * 0.1}>
                <div className="flex h-full flex-col rounded-2xl border border-[#11117C]/10 bg-white p-8 transition duration-300 hover:-translate-y-1 hover:border-[#11117C]/25 hover:shadow-xl hover:shadow-[#11117C]/10">
                  <h3 className="font-serif text-2xl text-slate-900">
                    {title}
                  </h3>
                  <p className="mt-4 flex-1 text-[15px] leading-relaxed">
                    {text}
                  </p>
                  <Link
                    to={to}
                    className="group mt-8 inline-flex items-center gap-2 text-sm font-medium text-[#11117C] hover:text-[#0b0b5c]"
                  >
                    {cta}
                    <FaArrowRight className="text-xs transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* 7. Invitation */}
      <section className="relative overflow-hidden">
        <Pattern variant="net" fade="edges" className="inset-0" />
        <Glow tone="mint" className="-left-20 bottom-0 h-64 w-64" />
        <Glow className="-right-20 top-0 h-64 w-64" />

        <div className="relative mx-auto max-w-3xl px-6 py-24 text-center sm:py-32">
          <Reveal>
            <h2 className="font-serif text-4xl text-slate-900 sm:text-5xl">
              There is room for you here.
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed sm:text-lg">
              Whether faith feels familiar or you’re finding your way back,
              begin with a little stillness.
            </p>
            <Link
              to="/"
              className="group mt-10 inline-flex items-center gap-3 rounded-md bg-[#11117C] px-7 py-4 text-sm font-medium text-white shadow-sm transition duration-300 hover:bg-[#0b0b5c] hover:shadow-lg hover:shadow-[#11117C]/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#11117C] focus-visible:ring-offset-2"
            >
              Read today’s devotional
              <FaArrowRight className="text-xs transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </section>
    </main>
  );
};

export default OurStory;
