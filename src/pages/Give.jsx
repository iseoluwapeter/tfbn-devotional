import React, { useState, useEffect } from "react";

const ACCOUNTS = [
  {
    id: "ngn",
    title: "Naira account",
    note: "For gifts in Nigerian Naira",
    rows: [
      { label: "Bank name", value: "GTBank" },
      { label: "Account name", value: "The Faithlife Believers Network" },
      { label: "Account number", value: "0854244787", copy: true },
    ],
  },
  {
    id: "usd",
    title: "US Dollar account",
    note: "For gifts from abroad",
    rows: [
      { label: "Bank name", value: "GTBank (USD)" },
      { label: "Account number", value: "3002651556", copy: true },
      { label: "Currency", value: "US Dollars" },
    ],
  },
];

const IMPACT = [
  {
    n: "01",
    title: "Words with care",
    text: "Time and space to craft devotionals that are thoughtful, grounded, and full of grace.",
  },
  {
    n: "02",
    title: "A welcoming place",
    text: "A calm, accessible reading experience that invites people to pause and reconnect.",
  },
  {
    n: "03",
    title: "Freely shared hope",
    text: "Daily encouragement available without a subscription or a paywall.",
  },
];

const css = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Lora:wght@400;500&display=swap');

.give {
  --brand: #11117C;
  --brand-deep: #0B0B58;
  --brand-tint: #F1F1FA;
  --brand-line: rgba(17, 17, 124, 0.18);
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

/* Abstract background: grid + dot lattice, stronger than before */
.give__bg {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image:
    linear-gradient(to right, rgba(17, 17, 124, 0.05) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(17, 17, 124, 0.05) 1px, transparent 1px),
    radial-gradient(circle, rgba(17, 17, 124, 0.2) 1.4px, transparent 1.6px);
  background-size: 48px 48px, 48px 48px, 24px 24px;
  background-position: 0 0, 0 0, 12px 12px;
  -webkit-mask-image: radial-gradient(ellipse 90% 60% at 50% 18%, #000 30%, transparent 90%);
  mask-image: radial-gradient(ellipse 90% 60% at 50% 18%, #000 30%, transparent 90%);
}

.give__bg::after {
  content: "";
  position: absolute;
  top: -150px;
  right: -130px;
  width: 440px;
  height: 440px;
  border-radius: 50%;
  border: 1px dashed rgba(17, 17, 124, 0.12);
  box-shadow: 0 0 0 48px rgba(17, 17, 124, 0.015), 0 0 0 49px rgba(17, 17, 124, 0.08);
}

.give__wrap {
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 24px;
}

/* Intro */
.give__intro { padding: 96px 0 56px; }

.give__eyebrow {
  margin: 0 0 28px;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--brand);
}

.give__title {
  max-width: 760px;
  margin: 0 0 28px;
  font-family: 'Lora', Georgia, 'Times New Roman', serif;
  font-weight: 500;
  font-size: clamp(2.5rem, 6vw, 4.5rem);
  line-height: 1.12;
  letter-spacing: -0.015em;
  color: var(--brand);
}

.give__lead {
  max-width: 560px;
  margin: 0;
  font-size: 1.0625rem;
  line-height: 1.65;
  color: var(--muted);
}

/* Gift panel */
.give__panel {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 56px;
  padding: 48px;
  background: rgba(241, 241, 250, 0.92);
  border: 1px solid var(--brand-line);
  border-radius: 12px;
  box-shadow: 0 24px 48px -28px rgba(17, 17, 124, 0.3);
}

.give__panel-label {
  margin: 0 0 20px;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--brand);
}

.give__panel-title {
  margin: 0 0 24px;
  font-family: 'Lora', Georgia, serif;
  font-weight: 500;
  font-size: clamp(1.75rem, 3vw, 2.25rem);
  line-height: 1.25;
  color: var(--brand);
}

.give__panel-title span { display: block; }

.give__panel-text {
  max-width: 400px;
  margin: 0 0 28px;
  font-size: 1rem;
  line-height: 1.7;
  color: var(--muted);
}

.give__thanks {
  margin: 0;
  font-family: 'Lora', Georgia, serif;
  font-size: 1.375rem;
  color: var(--brand);
}

.give__accounts-title {
  margin: 0 0 8px;
  font-family: 'Lora', Georgia, serif;
  font-weight: 500;
  font-size: 1.75rem;
  color: var(--brand);
}

.give__accounts-text {
  margin: 0 0 24px;
  font-size: 0.9375rem;
  line-height: 1.6;
  color: var(--muted);
}

.give__accounts {
  display: grid;
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.give__account {
  background: var(--paper);
  border: 1px solid var(--brand-line);
  border-radius: 8px;
  overflow: hidden;
}

.give__account-head {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 20px;
  background: var(--brand);
  color: #fff;
}

.give__bank-icon { flex: none; }

.give__account-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
}

.give__account-note {
  margin: 2px 0 0;
  font-size: 0.8125rem;
  color: rgba(255, 255, 255, 0.78);
}

.give__rows { margin: 0; padding: 4px 20px; }

.give__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 0;
  border-bottom: 1px dashed var(--brand-line);
}

.give__row:last-child { border-bottom: 0; }

.give__row dt {
  flex: none;
  font-size: 0.875rem;
  color: var(--muted);
}

.give__row-value {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  margin: 0;
  text-align: right;
}

.give__row dd {
  margin: 0;
  font-size: 1rem;
  font-weight: 500;
  color: var(--ink);
  overflow-wrap: anywhere;
}

.give__row dd.give__number {
  font-size: 1.125rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  font-variant-numeric: tabular-nums;
  color: var(--brand);
}

.give__copy {
  flex: none;
  min-width: 64px;
  padding: 7px 12px;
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

.give__copy:hover { background: var(--brand); color: #fff; }

.give__fine {
  margin: 20px 0 0;
  font-size: 0.8125rem;
  line-height: 1.5;
  color: var(--muted);
}

/* Impact */
.give__impact { padding: 96px 0 112px; }

.give__impact-title {
  margin: 0 0 40px;
  font-family: 'Lora', Georgia, serif;
  font-weight: 500;
  font-size: clamp(1.75rem, 3.5vw, 2.5rem);
  color: var(--brand);
}

.give__impact-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 40px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.give__impact-item { padding-top: 20px; border-top: 1px solid var(--brand-line); }

.give__impact-n {
  display: block;
  margin-bottom: 20px;
  font-family: 'Lora', Georgia, serif;
  font-size: 1.75rem;
  color: rgba(17, 17, 124, 0.55);
}

.give__impact-item h3 {
  margin: 0 0 12px;
  font-family: 'Lora', Georgia, serif;
  font-weight: 500;
  font-size: 1.5rem;
  color: var(--brand);
}

.give__impact-item p {
  margin: 0;
  max-width: 320px;
  font-size: 0.9375rem;
  line-height: 1.65;
  color: var(--muted);
}

.give button:focus-visible {
  outline: 3px solid var(--brand);
  outline-offset: 3px;
}

@media (max-width: 960px) {
  .give__intro { padding: 72px 0 40px; }
  .give__panel { grid-template-columns: 1fr; gap: 40px; padding: 36px 28px; }
  .give__panel-text { max-width: none; }
  .give__impact { padding: 72px 0 80px; }
  .give__impact-list { grid-template-columns: 1fr; gap: 32px; }
}

@media (max-width: 520px) {
  .give__panel { padding: 28px 18px; }
  .give__row { flex-direction: column; align-items: flex-start; gap: 6px; }
  .give__row-value { text-align: left; }
}

@media (prefers-reduced-motion: reduce) {
  .give * { transition: none !important; }
}
`;

const BankIcon = () => (
  <svg
    className="give__bank-icon"
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 10 12 4l9 6" />
    <path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8" />
    <path d="M3 21h18" />
  </svg>
);

const CopyButton = ({ value, label }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

  return (
    <button
      type="button"
      className="give__copy"
      onClick={handleCopy}
      aria-label={`Copy ${label}`}
      aria-live="polite"
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
};

const Give = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);
  return (
    <section className="give" aria-labelledby="give-title">
      <style>{css}</style>
      <div className="give__bg" aria-hidden="true" />

      <div className="give__wrap">
        {/* Intro */}
        <header className="give__intro">
          <p className="give__eyebrow">Give a little. Make room for more.</p>
          <h1 id="give-title" className="give__title">
            Help keep a quiet place open for everyone.
          </h1>
          <p className="give__lead">
            Your generosity helps create thoughtful, Scripture-rooted
            devotionals and keeps them freely available. Thank you for making
            room for others.
          </p>
        </header>

        {/* Gift panel */}
        <div className="give__panel">
          <div>
            <p className="give__panel-label">A gift of encouragement</p>
            <h2 className="give__panel-title">
              <span>A small act of generosity.</span>
              <span>A little light for someone else.</span>
            </h2>
            <p className="give__panel-text">
              Every gift supports the care, time, and creativity behind this
              space. Give once, or set up a monthly transfer with your bank.
            </p>
            <p className="give__thanks">No pressure. Just gratitude.</p>
          </div>

          <div>
            <h2 className="give__accounts-title">Give by bank transfer</h2>
            <p className="give__accounts-text">
              Send your gift to the account that matches your currency.
            </p>

            <ul className="give__accounts">
              {ACCOUNTS.map((acc) => (
                <li key={acc.id} className="give__account">
                  <div className="give__account-head">
                    <BankIcon />
                    <div>
                      <h3 className="give__account-title">{acc.title}</h3>
                      <p className="give__account-note">{acc.note}</p>
                    </div>
                  </div>

                  <dl className="give__rows">
                    {acc.rows.map((row) => (
                      <div key={row.label} className="give__row">
                        <dt>{row.label}</dt>
                        <div className="give__row-value">
                          <dd className={row.copy ? "give__number" : undefined}>
                            {row.value}
                          </dd>
                          {row.copy && (
                            <CopyButton
                              value={row.value}
                              label={`${acc.title} ${row.label.toLowerCase()}`}
                            />
                          )}
                        </div>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ul>

            <p className="give__fine">
              Thank you for your gift. Please check the account name and number
              before you send.
            </p>
          </div>
        </div>

        {/* Impact */}
        <div className="give__impact">
          <h2 className="give__impact-title">
            What your generosity makes possible
          </h2>
          <ul className="give__impact-list">
            {IMPACT.map((item) => (
              <li key={item.n} className="give__impact-item">
                <span className="give__impact-n">{item.n}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default Give;
