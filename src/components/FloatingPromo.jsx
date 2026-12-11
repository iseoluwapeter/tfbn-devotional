import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiX } from "react-icons/fi";
import { supabase } from "./supabaseClient";

export default function FloatingPromo() {
  const [promos, setPromos] = useState([]);
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timer;

    const load = async () => {
      const now = new Date().toISOString();
      const { data, error } = await supabase
        .from("promotions")
        .select("*")
        .eq("is_active", true)
        .lte("starts_at", now)
        .gte("ends_at", now)
        .order("created_at", { ascending: false })
        .limit(4); // returns an array, no maybeSingle()

      if (cancelled || error || !data?.length) return;

      setPromos(data);
      timer = setTimeout(() => setReady(true), 600);
    };

    load();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  // No storage: closing only moves to the next promo in memory,
  // so a refresh starts the whole sequence again.
  const close = () => setIndex((i) => i + 1);

  const promo = ready ? promos[index] : null;

  return (
    <AnimatePresence mode="wait">
      {promo && (
        <motion.aside
          key={promo.id}
          role="dialog"
          aria-label={promo.title}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-80 z-50 overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5"
        >
          <button
            onClick={close}
            aria-label="Close"
            className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#11117C] shadow hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#11117C]"
          >
            <FiX size={18} />
          </button>

          {promo.image_url && (
            <img
              src={promo.image_url}
              alt=""
              className="h-36 w-full object-cover"
            />
          )}

          <div className="p-5">
            <h3 className="text-base font-semibold text-[#11117C]">
              {promo.title}
            </h3>
            {promo.message && (
              <p className="mt-1.5 text-sm leading-relaxed text-gray-600">
                {promo.message}
              </p>
            )}
            {promo.cta_url && (
              <a
                href={promo.cta_url}
                target="_blank"
                rel="noreferrer"
                onClick={close}
                className="mt-4 inline-block rounded-lg bg-[#11117C] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
              >
                {promo.cta_label || "Learn more"}
              </a>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
