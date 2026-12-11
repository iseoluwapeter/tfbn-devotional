import React, { useState, useCallback } from "react";
import {
  FaTelegram,
  FaInstagram,
  FaFacebookF,
  FaYoutube,
} from "react-icons/fa6";
import AboutModal from "./AboutModal";

const TELEGRAM_URL = "https://t.me/faithlifebn";
const INSTAGRAM_URL = "https://instagram.com/faithlifebn";
const FACEBOOK_URL = "https://facebook.com/faithlifebn";
const YOUTUBE_URL = "https://youtube.com/faithlifebn";

const socialLinks = [
  { label: "Telegram", href: TELEGRAM_URL, icon: FaTelegram },
  { label: "Instagram", href: INSTAGRAM_URL, icon: FaInstagram },
  { label: "Facebook", href: FACEBOOK_URL, icon: FaFacebookF },
  { label: "YouTube", href: YOUTUBE_URL, icon: FaYoutube },
].filter((s) => s.href);

// A link with `action` opens something in-page (button).
// A link with `href` navigates (anchor).
const defaultColumns = [
  {
    heading: "Explore",
    links: [
      { label: "Daily devotionals", href: "/archive" },
      { label: "Reading plans", href: "/plans" },
    ],
  },
  {
    heading: "Faithlife Devotional",
    links: [
      { label: "About", action: "about" },
      { label: "Get in touch", href: "/contact" },
    ],
  },
];

const defaultLegal = [
  { label: "Privacy policy", href: "/privacy" },
  { label: "Terms of use", href: "/terms" },
];

const linkClass =
  "rounded text-neutral-500 transition-colors hover:text-[#11117C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#11117C] focus-visible:ring-offset-2";

const externalProps = { target: "_blank", rel: "noopener noreferrer" };

const Footer = ({
  brandName = "FAITHLIFE DEVOTIONAL",
  tagline = "A quiet place to grow closer to God.",
  motto = "Rooted in Faith, Strengthened By Grace.",
  columns = defaultColumns,
  socials = socialLinks,
  legalLinks = defaultLegal,
}) => {
  const [aboutOpen, setAboutOpen] = useState(false);

  const closeAbout = useCallback(() => setAboutOpen(false), []);

  const actions = {
    about: () => setAboutOpen(true),
  };

  return (
    <footer className="w-full bg-white font-['Inter',sans-serif]">
      <div className="mx-auto w-full max-w-360 px-5 pb-6 pt-12 sm:px-8 lg:px-22 lg:pt-13">
        {/* top: brand + link columns */}
        <div className="flex flex-col gap-10 lg:flex-row lg:justify-between">
          <div>
            <p className="mt-3 text-[14px] leading-6 text-neutral-500">
              {tagline}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-10 gap-y-8 sm:flex sm:gap-x-25">
            {columns.map((col) => (
              <nav key={col.heading} aria-label={col.heading}>
                <h2 className="text-[10px] font-normal uppercase leading-3.5 tracking-[0.04em] text-[#11117C]">
                  {col.heading}
                </h2>
                <ul className="mt-2.5 space-y-2.25">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {link.action ? (
                        <button
                          type="button"
                          onClick={actions[link.action]}
                          aria-haspopup="dialog"
                          className={`text-left text-[14px] leading-5.5 ${linkClass}`}
                        >
                          {link.label}
                        </button>
                      ) : (
                        <a
                          href={link.href}
                          {...(link.external ? externalProps : {})}
                          className={`text-[14px] leading-5.5 ${linkClass}`}
                        >
                          {link.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            {/* social: icons only */}
            {socials.length > 0 && (
              <nav aria-label="Social media">
                <h2 className="text-[10px] font-normal uppercase leading-3.5 tracking-[0.04em] text-[#11117C]">
                  Social
                </h2>
                <ul className="mt-2.5 flex max-w-35 flex-wrap gap-3">
                  {socials.map(({ label, href, icon: Icon }) => (
                    <li key={label}>
                      <a
                        href={href}
                        {...externalProps}
                        aria-label={`${brandName} on ${label} (opens in a new tab)`}
                        title={label}
                        className={`flex h-9 w-9 items-center justify-center border border-neutral-200 ${linkClass} hover:border-[#11117C]`}
                      >
                        <Icon size={16} aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
        </div>

        {/* bottom: copyright + legal */}
        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:mt-8.75">
          <p className="text-[12px] leading-5 text-neutral-500">
            © {new Date().getFullYear()} {brandName}. {motto}
          </p>
          {/* <ul className="flex items-center gap-[18px]">
            {legalLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className={`text-[12px] leading-5 ${linkClass}`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul> */}
        </div>
      </div>

      <AboutModal
        open={aboutOpen}
        onClose={closeAbout}
        brandName={brandName}
        tagline={tagline}
        telegramUrl={TELEGRAM_URL}
      />
    </footer>
  );
};

export default Footer;
