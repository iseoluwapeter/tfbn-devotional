import React, { useState, useEffect } from "react";

const EMAIL = "contact@faithlifebelievers.org";
const PHONE_DISPLAY = "+234 813 646 1117";
const PHONE_LINK = "+2348136461117";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Lora:wght@400;500&display=swap');

.contact {
  --brand: #11117C;
  --brand-deep: #0B0B58;
  --brand-tint: #F1F1FA;
  --brand-line: rgba(17, 17, 124, 0.14);
  --ink: #1A1A3A;
  --muted: #5B5B78;
  --paper: #FFFFFF;

  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: var(--paper);
  color: var(--ink);
  font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif;
  -webkit-font-smoothing: antialiased;
}

/* Abstract background: fine grid + dot lattice, fading out toward the edges */
.contact__bg {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image:
    linear-gradient(to right, rgba(17, 17, 124, 0.07) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(17, 17, 124, 0.07) 1px, transparent 1px),
    radial-gradient(circle, rgba(17, 17, 124, 0.35) 1.4px, transparent 1.6px);
  background-size: 48px 48px, 48px 48px, 24px 24px;
  background-position: 0 0, 0 0, 12px 12px;
  -webkit-mask-image: radial-gradient(ellipse 80% 70% at 50% 25%, #000 25%, transparent 85%);
  mask-image: radial-gradient(ellipse 80% 70% at 50% 25%, #000 25%, transparent 85%);
}

.contact__bg::after {
  content: "";
  position: absolute;
  top: -140px;
  right: -120px;
  width: 420px;
  height: 420px;
  border-radius: 50%;
  border: 1px dashed var(--brand-line);
  box-shadow: 0 0 0 48px rgba(17, 17, 124, 0.02), 0 0 0 49px var(--brand-line);
}

.contact__wrap {
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 24px;
}

/* Intro */
.contact__intro {
  padding: 96px 0 56px;
}

.contact__eyebrow {
  margin: 0 0 28px;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--brand);
}

.contact__title {
  margin: 0 0 28px;
  font-family: 'Lora', Georgia, 'Times New Roman', serif;
  font-weight: 500;
  font-size: clamp(2.5rem, 6vw, 4.5rem);
  line-height: 1.12;
  letter-spacing: -0.015em;
  color: var(--brand);
}

.contact__title span { display: block; }

.contact__lead {
  max-width: 460px;
  margin: 0;
  font-size: 1.0625rem;
  line-height: 1.65;
  color: var(--muted);
}

/* Body */
.contact__body {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 72px;
  align-items: start;
  padding-bottom: 112px;
}

.contact__note-label {
  margin: 0 0 20px;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--brand);
}

.contact__note-title {
  margin: 0 0 24px;
  font-family: 'Lora', Georgia, serif;
  font-weight: 500;
  font-size: 2.125rem;
  line-height: 1.2;
  color: var(--brand);
}

.contact__note p {
  max-width: 400px;
  margin: 0 0 20px;
  font-size: 1rem;
  line-height: 1.7;
  color: var(--muted);
}

.contact__reminder {
  max-width: 400px;
  margin-top: 32px;
  padding: 22px 24px;
  background: var(--brand-tint);
  border-left: 3px solid var(--brand);
  border-radius: 4px;
}

.contact__reminder h3 {
  margin: 0 0 8px;
  font-family: 'Lora', Georgia, serif;
  font-weight: 500;
  font-size: 1.25rem;
  color: var(--brand);
}

.contact__reminder p {
  margin: 0;
  font-size: 0.9375rem;
  line-height: 1.6;
  color: var(--muted);
}

/* Contact panel */
.contact__panel {
  background: var(--paper);
  border: 1px solid var(--brand-line);
  border-radius: 12px;
  padding: 44px 40px 40px;
  box-shadow: 0 1px 0 rgba(17, 17, 124, 0.04), 0 24px 48px -24px rgba(17, 17, 124, 0.22);
}

.contact__panel-title {
  margin: 0 0 12px;
  font-family: 'Lora', Georgia, serif;
  font-weight: 500;
  font-size: 2rem;
  color: var(--brand);
}

.contact__panel-text {
  margin: 0 0 32px;
  max-width: 460px;
  font-size: 1rem;
  line-height: 1.65;
  color: var(--muted);
}

.contact__list {
  display: grid;
  gap: 14px;
  margin: 0 0 32px;
  padding: 0;
  list-style: none;
}

.contact__item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px 20px;
  background: var(--brand-tint);
  border: 1px solid transparent;
  border-radius: 8px;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.contact__item:hover { border-color: var(--brand-line); background: #EBEBF7; }

.contact__icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--brand);
  color: #fff;
}

.contact__item-main { min-width: 0; flex: 1; }

.contact__item-label {
  display: block;
  margin-bottom: 2px;
  font-size: 0.8125rem;
  color: var(--muted);
}

.contact__item-link {
  display: block;
  font-size: 1.0625rem;
  font-weight: 500;
  color: var(--ink);
  text-decoration: none;
  overflow-wrap: anywhere;
}

.contact__item-link:hover { color: var(--brand); text-decoration: underline; text-underline-offset: 3px; }

.contact__copy {
  flex: none;
  min-width: 64px;
  padding: 8px 12px;
  font: inherit;
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--brand);
  background: #fff;
  border: 1px solid var(--brand-line);
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.contact__copy:hover { background: var(--brand); color: #fff; }

.contact__cta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  padding: 17px 24px;
  font-size: 1rem;
  font-weight: 500;
  color: #fff;
  text-decoration: none;
  background: var(--brand);
  border-radius: 8px;
  transition: background-color 0.2s ease;
}

.contact__cta:hover { background: var(--brand-deep); }

.contact__fine {
  margin: 16px 0 0;
  font-size: 0.8125rem;
  line-height: 1.5;
  color: var(--muted);
}

.contact a:focus-visible,
.contact button:focus-visible {
  outline: 3px solid var(--brand);
  outline-offset: 3px;
}

@media (max-width: 900px) {
  .contact__intro { padding: 72px 0 40px; }
  .contact__body { grid-template-columns: 1fr; gap: 48px; padding-bottom: 80px; }
  .contact__note p, .contact__reminder { max-width: none; }
}

@media (max-width: 520px) {
  .contact__panel { padding: 32px 20px 28px; }
  .contact__item { flex-wrap: wrap; }
  .contact__copy { margin-left: 60px; }
}

@media (prefers-reduced-motion: reduce) {
  .contact * { transition: none !important; }
}
`;

const MailIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3.5 7 8.5 6 8.5-6" />
  </svg>
);

const PhoneIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 4h3.5l1.8 4.5-2.2 1.4a11 11 0 0 0 5.5 5.5l1.4-2.2L20 15.5V19a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z" />
  </svg>
);

const ArrowIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const ContactItem = ({ icon, label, value, href, copyValue }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(copyValue);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

  return (
    <li className="contact__item">
      <span className="contact__icon">{icon}</span>
      <div className="contact__item-main">
        <span className="contact__item-label">{label}</span>
        <a className="contact__item-link" href={href}>
          {value}
        </a>
      </div>
      <button
        type="button"
        className="contact__copy"
        onClick={handleCopy}
        aria-live="polite"
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </li>
  );
};

const Contact = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <section className="contact" aria-labelledby="contact-title">
      <style>{css}</style>
      <div className="contact__bg" aria-hidden="true" />

      <div className="contact__wrap">
        {/* Intro */}
        <header className="contact__intro">
          <p className="contact__eyebrow">Get in touch</p>
          <h1 id="contact-title" className="contact__title">
            <span>A little conversation.</span>
            <span>A welcome connection.</span>
          </h1>
          <p className="contact__lead">
            Have a question, a thought, or a story to share? There’s room for it
            here. We’d love to hear from you.
          </p>
        </header>

        {/* Body */}
        <div className="contact__body">
          <div className="contact__note">
            <p className="contact__note-label">A note before you write</p>
            <h2 className="contact__note-title">Every voice matters.</h2>
            <p>
              Maybe a devotional met you at just the right moment. Maybe you
              have an idea, a question for our team, or something we could make
              better.
            </p>
            <p>
              Whatever brings you here, thank you for taking a moment to reach
              out.
            </p>

            <aside className="contact__reminder">
              <h3>A gentle reminder</h3>
              <p>
                Please share only what you feel comfortable sharing, and avoid
                including sensitive personal information.
              </p>
            </aside>
          </div>

          <div className="contact__panel">
            <h2 className="contact__panel-title">Send us an email</h2>
            <p className="contact__panel-text">
              Write to us at the address below and tell us what’s on your mind.
              You can also call if you’d rather talk.
            </p>

            <ul className="contact__list">
              <ContactItem
                icon={<MailIcon />}
                label="Email"
                value={EMAIL}
                href={`mailto:${EMAIL}`}
                copyValue={EMAIL}
              />
              <ContactItem
                icon={<PhoneIcon />}
                label="Phone"
                value={PHONE_DISPLAY}
                href={`tel:${PHONE_LINK}`}
                copyValue={PHONE_DISPLAY}
              />
            </ul>

            <a className="contact__cta" href={`mailto:${EMAIL}`}>
              Send an email
              <ArrowIcon />
            </a>

            <p className="contact__fine">
              We’ll reply to the email address you write from.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
