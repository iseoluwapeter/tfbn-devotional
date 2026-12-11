import React, { useEffect, useRef } from "react";
import { FaWhatsapp } from "react-icons/fa6";

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

const AboutModal = ({
  open,
  onClose,
  brandName = "FAITHLIFE DEVOTIONAL",
  tagline = "A quiet place to grow closer to God.",
  whatsappUrl = "https://whatsapp.com/channel/0029Vb8dxluFCCoUoHQ3G93q",
}) => {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    // remember what opened the modal so focus can return to it
    triggerRef.current = document.activeElement;
    closeRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      // simple focus trap
      if (e.key === "Tab" && dialogRef.current) {
        const items = dialogRef.current.querySelectorAll(FOCUSABLE);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      triggerRef.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-5"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-title"
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto bg-white p-8 font-['Inter',sans-serif] sm:p-10"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded text-neutral-500 transition-colors hover:text-[#11117C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#11117C]"
        >
          <span aria-hidden="true" className="text-lg leading-none">
            ✕
          </span>
        </button>

        <p className="text-[10px] font-normal uppercase leading-3.5 tracking-[0.04em] text-[#11117C]">
          {brandName}
        </p>

        <h2
          id="about-title"
          className="mt-3 text-2xl font-medium leading-8 text-neutral-900"
        >
          Our story
        </h2>

        <div className="mt-4 space-y-3 text-[15px] leading-7 text-neutral-600">
          <p>
            {tagline} Faithlife Devotional shares daily readings, reflections
            and scripture to help you begin each day rooted in faith.
          </p>
          <p>
            We believe a few quiet minutes with God can shape the whole day.
            Whether you are new to faith or have walked with Him for years, you
            are welcome here.
          </p>
        </div>

        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded bg-[#11117C] px-4 py-2.5 text-[14px] text-white transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#11117C] focus-visible:ring-offset-2"
          >
            <FaWhatsapp size={16} aria-hidden="true" />
            Join our WhatsApp channel
          </a>
        )}
      </div>
    </div>
  );
};

export default AboutModal;
