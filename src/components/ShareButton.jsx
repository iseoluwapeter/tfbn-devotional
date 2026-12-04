import React, { useEffect, useRef, useState } from "react";
import { FiShare2, FiLink, FiMail, FiCheck } from "react-icons/fi";
import {
  FaWhatsapp,
  FaFacebookF,
  FaXTwitter,
  FaTelegram,
  FaLinkedinIn,
} from "react-icons/fa6";

const stripHtml = (html = "") => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
};

const truncate = (text, max = 160) =>
  text.length <= max ? text : text.slice(0, max).replace(/\s+\S*$/, "") + "…";

const ShareButton = ({ slug, title, verse, reference, commentary = "" }) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef(null);

  // Link goes through the share endpoint so crawlers get the OG tags
  const url = `${window.location.origin}/api/share/${slug}`;
  const summary = truncate(stripHtml(commentary));
  const message = `${title}\n\n${verse} — ${reference}\n\n${summary}\n\nRead more: ${url}`;

  useEffect(() => {
    const close = (e) =>
      ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const handleMain = async () => {
    if (navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
      try {
        await navigator.share({
          title,
          text: `${title}\n\n${verse}\n\n${summary}`,
          url,
        });
        return;
      } catch (e) {
        if (e.name === "AbortError") return;
      }
    }
    setOpen((o) => !o);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const enc = encodeURIComponent;
  const targets = [
    {
      label: "WhatsApp",
      icon: FaWhatsapp,
      href: `https://wa.me/?text=${enc(message)}`,
    },
    {
      label: "Facebook",
      icon: FaFacebookF,
      href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`,
    },
    {
      label: "X",
      icon: FaXTwitter,
      href: `https://twitter.com/intent/tweet?text=${enc(`${title} — ${verse}`)}&url=${enc(url)}`,
    },
    {
      label: "Telegram",
      icon: FaTelegram,
      href: `https://t.me/share/url?url=${enc(url)}&text=${enc(`${title}\n${summary}`)}`,
    },
    {
      label: "LinkedIn",
      icon: FaLinkedinIn,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`,
    },
    {
      label: "Email",
      icon: FiMail,
      href: `mailto:?subject=${enc(title)}&body=${enc(message)}`,
    },
  ];

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        onClick={handleMain}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex items-center gap-2 rounded border border-[#11117C]/30 px-4 py-2 text-[14px] text-[#11117C] transition hover:bg-[#11117C] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#11117C] focus-visible:ring-offset-2"
      >
        <FiShare2 /> Share
      </button>

      {open && (
        <ul
          role="menu"
          className="absolute left-0 z-20 mt-2 w-48 overflow-hidden rounded-lg border border-neutral-200 bg-white py-1 shadow-lg"
        >
          {targets.map(({ label, icon: Icon, href }) => (
            <li key={label} role="none">
              <a
                role="menuitem"
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 text-[14px] text-neutral-700 hover:bg-[#EBEBF3]"
              >
                <Icon className="text-[#11117C]" /> {label}
              </a>
            </li>
          ))}
          <li role="none">
            <button
              role="menuitem"
              onClick={copy}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-[14px] text-neutral-700 hover:bg-[#EBEBF3]"
            >
              {copied ? (
                <FiCheck className="text-green-600" />
              ) : (
                <FiLink className="text-[#11117C]" />
              )}
              {copied ? "Link copied" : "Copy link"}
            </button>
          </li>
        </ul>
      )}
    </div>
  );
};

export default ShareButton;
