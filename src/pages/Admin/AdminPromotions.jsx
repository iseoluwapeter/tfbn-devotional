import { useEffect, useRef, useState } from "react";
import { FiTrash2, FiImage, FiX } from "react-icons/fi";
import { supabase } from "../../components/supabaseClient";

const BUCKET = "promotion-images";
const MAX_BYTES = 200 * 1024; // 200 KB, same as the bucket limit
const MAX_WIDTH = 800;

const empty = {
  title: "",
  message: "",
  cta_label: "Learn more",
  cta_url: "",
  days: 7,
};

const input =
  "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#11117C]";

// Shrinks the picked image to max 800px wide and converts it to webp,
// so most photos land well under the size limit.
const compress = (file) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, MAX_WIDTH / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob(
        (blob) =>
          blob ? resolve(blob) : reject(new Error("Could not process image")),
        "image/webp",
        0.75,
      );
    };
    img.onerror = () => reject(new Error("That file is not a valid image"));
    img.src = url;
  });

const pathFromUrl = (url) => (url ? url.split(`/${BUCKET}/`)[1] : null);

export default function AdminPromotions() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [blob, setBlob] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  const load = async () => {
    const { data } = await supabase
      .from("promotions")
      .select("*")
      .order("created_at", { ascending: false });
    setItems(data || []);
  };

  useEffect(() => {
    load();
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const pickImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    try {
      const out = await compress(file);
      if (out.size > MAX_BYTES) {
        throw new Error(
          "Image is still over 200 KB after shrinking. Pick a simpler or smaller image.",
        );
      }
      setBlob(out);
      setPreview(URL.createObjectURL(out));
    } catch (err) {
      setBlob(null);
      setPreview("");
      setError(err.message);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const clearImage = () => {
    setBlob(null);
    setPreview("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const create = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    let image_url = null;
    if (blob) {
      const path = `${crypto.randomUUID()}.webp`;
      const { error: upErr } = await supabase.storage
        .from(BUCKET)
        .upload(path, blob, { contentType: "image/webp" });
      if (upErr) {
        setError(upErr.message);
        setSaving(false);
        return;
      }
      image_url = supabase.storage.from(BUCKET).getPublicUrl(path)
        .data.publicUrl;
    }

    const start = new Date();
    const end = new Date(start.getTime() + Number(form.days) * 86400000);
    const { days, ...rest } = form;
    const { error: insErr } = await supabase.from("promotions").insert({
      ...rest,
      image_url,
      starts_at: start.toISOString(),
      ends_at: end.toISOString(),
    });

    if (insErr) {
      setError(insErr.message);
      // don't leave an orphaned upload behind
      if (image_url)
        await supabase.storage.from(BUCKET).remove([pathFromUrl(image_url)]);
    } else {
      setForm(empty);
      clearImage();
      load();
    }
    setSaving(false);
  };

  const toggle = async (p) => {
    await supabase
      .from("promotions")
      .update({ is_active: !p.is_active })
      .eq("id", p.id);
    load();
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.title}"?`)) return;
    const path = pathFromUrl(p.image_url);
    if (path) await supabase.storage.from(BUCKET).remove([path]);
    await supabase.from("promotions").delete().eq("id", p.id);
    load();
  };

  const isLive = (p) =>
    p.is_active &&
    new Date(p.starts_at) <= new Date() &&
    new Date(p.ends_at) >= new Date();

  return (
    <div className="mx-auto max-w-3xl space-y-8 p-6">
      <form
        onSubmit={create}
        className="space-y-3 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5"
      >
        <h2 className="text-lg font-semibold text-[#11117C]">
          New floating promo
        </h2>
        <input
          className={input}
          placeholder="Title"
          value={form.title}
          onChange={set("title")}
          required
        />
        <textarea
          className={input}
          rows={3}
          placeholder="Short message"
          value={form.message}
          onChange={set("message")}
        />

        <div>
          {preview ? (
            <div className="relative h-36 w-full overflow-hidden rounded-lg">
              <img
                src={preview}
                alt=""
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={clearImage}
                aria-label="Remove image"
                className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#11117C] shadow"
              >
                <FiX />
              </button>
              <span className="absolute bottom-2 left-2 rounded bg-black/60 px-2 py-0.5 text-xs text-white">
                {Math.round(blob.size / 1024)} KB
              </span>
            </div>
          ) : (
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 px-3 py-6 text-sm text-gray-500 hover:border-[#11117C] hover:text-[#11117C]">
              <FiImage /> Upload program image (max 200 KB)
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={pickImage}
                className="hidden"
              />
            </label>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <input
            className={input}
            placeholder="Button label"
            value={form.cta_label}
            onChange={set("cta_label")}
          />
          <input
            className={input}
            placeholder="Button link"
            value={form.cta_url}
            onChange={set("cta_url")}
          />
        </div>
        <label className="flex items-center gap-3 text-sm text-gray-600">
          Show for
          <input
            type="number"
            min="1"
            className={`${input} w-24`}
            value={form.days}
            onChange={set("days")}
          />
          days from now
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          disabled={saving}
          className="rounded-lg bg-[#11117C] px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {saving ? "Saving..." : "Publish promotion"}
        </button>
      </form>

      <ul className="space-y-3">
        {items.map((p) => (
          <li
            key={p.id}
            className="flex items-center justify-between gap-4 rounded-xl bg-white p-4 ring-1 ring-black/5"
          >
            <div className="flex min-w-0 items-center gap-3">
              {p.image_url && (
                <img
                  src={p.image_url}
                  alt=""
                  className="h-10 w-10 rounded object-cover"
                />
              )}
              <div className="min-w-0">
                <p className="truncate font-medium text-gray-900">{p.title}</p>
                <p className="text-xs text-gray-500">
                  {isLive(p) ? "Live" : "Not live"} · ends{" "}
                  {new Date(p.ends_at).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggle(p)}
                className="text-sm text-[#11117C] hover:underline"
              >
                {p.is_active ? "Turn off" : "Turn on"}
              </button>
              <button
                onClick={() => remove(p)}
                aria-label="Delete"
                className="text-gray-400 hover:text-red-600"
              >
                <FiTrash2 />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
