import React, { useState, useEffect } from "react";
import { logo } from "../assets";

const links = [
  { label: "Today’s devotional", href: "/devotional-today" },
  // { label: "Reading plans", href: "/reading-plans" },
  { label: "Archive", href: "/archive" },
];
const donate = { label: "Donate", href: "/donate" };

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [path, setPath] = useState("/");

  useEffect(() => {
    setPath(window.location.pathname);
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menu on desktop resize or Escape; lock page scroll while open
  useEffect(() => {
    const onResize = () => window.innerWidth >= 768 && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href) =>
    href === "/" ? path === "/" : path.startsWith(href);

  return (
    <header
      className={`sticky top-0 z-50 w-full bg-white transition-shadow font-['Inter',sans-serif] ${
        scrolled || open ? "shadow-[0_1px_0_0_rgb(224_224_248)]" : ""
      }`}
    >
      {/* Flex on mobile (logo left, toggle right); 3-column grid from md up */}
      <nav
        aria-label="Main"
        className="mx-auto flex h-18 max-w-360 items-center justify-between px-5 sm:px-8 md:grid md:h-24 md:grid-cols-[1fr_auto_1fr] md:px-12"
      >
        {/* logo (left) */}
        <a
          href="/"
          aria-label="Faith Life BN home"
          className="shrink-0 justify-self-start rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#11117C]"
        >
          <img
            src={logo}
            alt="faithlifebn"
            className="h-13 w-auto sm:h-13 md:h-16"
          />
        </a>

        {/* desktop links (center) */}
        <ul className="hidden items-center gap-9 md:flex">
          {links.map(({ label, href }) => (
            <li key={label}>
              <a
                href={href}
                aria-current={isActive(href) ? "page" : undefined}
                className={`relative rounded py-2 text-[15px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#11117C]
                  after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:bg-[#11117C] after:transition-transform after:duration-200
                  ${
                    isActive(href)
                      ? "text-[#11117C] after:scale-x-100"
                      : "text-[#11117C]/80 hover:text-[#11117C] after:scale-x-0 hover:after:scale-x-100"
                  }`}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        {/* donate (right, desktop) */}
        <a
          href={donate.href}
          className="hidden justify-self-end rounded bg-[#11117C] px-6 py-3 text-[15px] text-white transition-colors hover:bg-[#2121c4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#11117C] focus-visible:ring-offset-2 md:inline-block"
        >
          {donate.label}
        </a>

        {/* mobile toggle (right) */}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="-mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#11117C] transition-colors hover:bg-[#F0F0FC] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#11117C] md:hidden"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </nav>

      {/* mobile full-width panel */}
      <div
        id="mobile-menu"
        aria-hidden={!open}
        className={`fixed inset-x-0 bottom-0 top-16 flex flex-col overflow-y-auto bg-white px-5 pb-8 pt-2 transition duration-200 sm:px-8 md:hidden ${
          open
            ? "translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-2 opacity-0"
        }`}
      >
        <ul className="flex-1">
          {links.map(({ label, href }) => (
            <li key={label} className="border-b border-[#E0E0F8]">
              <a
                href={href}
                onClick={() => setOpen(false)}
                tabIndex={open ? 0 : -1}
                aria-current={isActive(href) ? "page" : undefined}
                className={`block py-5 text-xl ${
                  isActive(href)
                    ? "font-semibold text-[#11117C]"
                    : "text-[#2121c4]/80"
                }`}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href={donate.href}
          onClick={() => setOpen(false)}
          tabIndex={open ? 0 : -1}
          className="block rounded bg-[#11117C] py-4 text-center text-base text-white"
        >
          {donate.label}
        </a>
      </div>
    </header>
  );
};

export default Navbar;
