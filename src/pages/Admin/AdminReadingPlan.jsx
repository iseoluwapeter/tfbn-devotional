import React, { useCallback, useEffect, useState } from "react";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiArrowUp,
  FiArrowDown,
  FiStar,
  FiArrowLeft,
} from "react-icons/fi";
import { supabase } from "../../components/supabaseClient";

/* ---------- helpers & shared styles ---------- */

const slugify = (s) =>
  s
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const uid = () => Math.random().toString(36).slice(2);

const IMAGE_BUCKET = "reading-plan-images"; // public bucket in Supabase Storage
const MAX_IMAGE_BYTES = 20 * 1024; // 20KB

const uploadDayImage = async (file) => {
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
  const path = `days/${Date.now()}-${uid()}.${ext}`;
  const { error } = await supabase.storage
    .from(IMAGE_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  return supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl;
};

// Best-effort cleanup of files that were replaced or removed
const removeStoredImages = async (urls) => {
  const marker = `/${IMAGE_BUCKET}/`;
  const paths = urls
    .filter(Boolean)
    .map((url) => {
      const i = url.indexOf(marker);
      return i === -1 ? null : url.slice(i + marker.length);
    })
    .filter(Boolean);
  if (!paths.length) return;
  const { error } = await supabase.storage.from(IMAGE_BUCKET).remove(paths);
  if (error) console.error("Image cleanup failed:", error);
};

const inputCls =
  "w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-[#11117C] focus:ring-1 focus:ring-[#11117C]";
const labelCls =
  "mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-gray-500";
const btnPrimary =
  "inline-flex items-center gap-2 rounded-full bg-[#11117C] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0d0d63] disabled:opacity-50";
const btnGhost =
  "inline-flex items-center gap-2 rounded-full bg-[#ECECF5] px-5 py-2.5 text-sm font-medium text-[#11117C] transition-colors hover:bg-[#DEDEEE] disabled:opacity-50";
const iconBtn =
  "rounded-md p-2 text-[#11117C] transition-colors hover:bg-[#ECECF5] disabled:opacity-30";

const Field = ({ label, children, className = "" }) => (
  <div className={className}>
    <label className={labelCls}>{label}</label>
    {children}
  </div>
);

const Notice = ({ notice }) =>
  notice ? (
    <p
      className={`mb-6 rounded-md px-4 py-3 text-sm ${
        notice.type === "error"
          ? "bg-red-50 text-red-700"
          : "bg-[#ECECF5] text-[#11117C]"
      }`}
    >
      {notice.text}
    </p>
  ) : null;

/* ---------- plans list ---------- */

const PlanList = ({ plans, onEdit, onDelete, onTogglePublish }) => {
  if (plans.length === 0) {
    return (
      <p className="rounded-md bg-[#ECECF5] p-8 text-center text-sm text-gray-500">
        No reading plans yet. Create your first one.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border border-gray-200">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="bg-[#ECECF5] text-[11px] uppercase tracking-wider text-[#11117C]">
          <tr>
            <th className="px-4 py-3 font-medium">Plan</th>
            <th className="px-4 py-3 font-medium">Category</th>
            <th className="px-4 py-3 font-medium">Days</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {plans.map((plan) => (
            <tr key={plan.id}>
              <td className="px-4 py-4">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-800">
                    {plan.title}
                  </span>
                  {plan.is_featured && (
                    <FiStar
                      className="text-[#11117C]"
                      title="Featured plan"
                      aria-label="Featured plan"
                    />
                  )}
                </div>
                <span className="text-xs text-gray-400">
                  /plans/{plan.slug}
                </span>
              </td>
              <td className="px-4 py-4 text-gray-600">
                {plan.plan_categories?.name ?? "—"}
              </td>
              <td className="px-4 py-4 text-gray-600">
                {plan.reading_plan_days?.[0]?.count ?? 0}
              </td>
              <td className="px-4 py-4">
                <button
                  type="button"
                  onClick={() => onTogglePublish(plan)}
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    plan.status === "published"
                      ? "bg-[#11117C] text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                  title="Click to toggle"
                >
                  {plan.status === "published" ? "Published" : "Draft"}
                </button>
              </td>
              <td className="px-4 py-4">
                <div className="flex justify-end gap-1">
                  <button
                    type="button"
                    className={iconBtn}
                    onClick={() => onEdit(plan.id)}
                    aria-label={`Edit ${plan.title}`}
                  >
                    <FiEdit2 />
                  </button>
                  <button
                    type="button"
                    className={`${iconBtn} hover:!bg-red-50 !text-red-600`}
                    onClick={() => onDelete(plan)}
                    aria-label={`Delete ${plan.title}`}
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

/* ---------- plan form (create + edit) ---------- */

const emptyPlan = {
  title: "",
  slug: "",
  description: "",
  category_id: "",
  accent: "default",
  status: "draft",
  is_featured: false,
  featured_label: "",
  sort_order: 0,
};

const newDay = () => ({
  key: uid(),
  title: "",
  scripture_reference: "",
  scripture_text: "",
  body: "",
  read_time_minutes: "",
  hero_image_url: "", // saved URL in the bucket
  image_file: null, // newly picked file, uploaded on save
  preview: "", // what the thumbnail shows
});

const PlanForm = ({ planId, categories, onSaved, onCancel }) => {
  const [form, setForm] = useState(emptyPlan);
  const [days, setDays] = useState([newDay()]);
  const [publishedAt, setPublishedAt] = useState(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [loading, setLoading] = useState(Boolean(planId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!planId) return;
    let cancelled = false;

    (async () => {
      const { data, error: err } = await supabase
        .from("reading_plans")
        .select("*, reading_plan_days(*)")
        .eq("id", planId)
        .single();

      if (cancelled) return;
      if (err) {
        setError("Couldn't load this plan.");
        setLoading(false);
        return;
      }

      const { reading_plan_days, ...plan } = data;
      setForm({
        title: plan.title,
        slug: plan.slug,
        description: plan.description,
        category_id: plan.category_id,
        accent: plan.accent,
        status: plan.status,
        is_featured: plan.is_featured,
        featured_label: plan.featured_label ?? "",
        sort_order: plan.sort_order,
      });
      setPublishedAt(plan.published_at);
      setSlugTouched(true);
      setDays(
        [...reading_plan_days]
          .sort((a, b) => a.day_number - b.day_number)
          .map((d) => ({
            id: d.id,
            key: d.id,
            title: d.title,
            scripture_reference: d.scripture_reference,
            scripture_text: d.scripture_text ?? "",
            body: d.body ?? "",
            read_time_minutes: d.read_time_minutes ?? "",
            hero_image_url: d.hero_image_url ?? "",
            image_file: null,
            preview: d.hero_image_url ?? "",
          })),
      );
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [planId]);

  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const onTitleChange = (value) =>
    setForm((f) => ({
      ...f,
      title: value,
      slug: slugTouched ? f.slug : slugify(value),
    }));

  const updateDay = (key, name, value) =>
    setDays((list) =>
      list.map((d) => (d.key === key ? { ...d, [name]: value } : d)),
    );

  const moveDay = (index, dir) =>
    setDays((list) => {
      const next = [...list];
      const target = index + dir;
      if (target < 0 || target >= next.length) return list;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  const removeDay = (key) =>
    setDays((list) => list.filter((d) => d.key !== key));

  const pickImage = (key, file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError(
        `Image is ${(file.size / 1024).toFixed(1)}KB. Maximum allowed is 20KB.`,
      );
      return;
    }
    setError(null);
    setDays((list) =>
      list.map((d) => {
        if (d.key !== key) return d;
        if (d.preview?.startsWith("blob:")) URL.revokeObjectURL(d.preview);
        return { ...d, image_file: file, preview: URL.createObjectURL(file) };
      }),
    );
  };

  const clearImage = (key) =>
    setDays((list) =>
      list.map((d) => {
        if (d.key !== key) return d;
        if (d.preview?.startsWith("blob:")) URL.revokeObjectURL(d.preview);
        return { ...d, image_file: null, preview: "", hero_image_url: "" };
      }),
    );

  const validate = () => {
    if (!form.title.trim()) return "Title is required.";
    if (!form.slug.trim()) return "Slug is required.";
    if (!form.description.trim()) return "Description is required.";
    if (!form.category_id) return "Choose a category.";
    if (form.is_featured && form.status !== "published")
      return "A featured plan must be published.";
    if (days.length === 0) return "Add at least one day.";
    const badDay = days.findIndex(
      (d) => !d.title.trim() || !d.scripture_reference.trim(),
    );
    if (badDay !== -1)
      return `Day ${badDay + 1} needs a title and a scripture reference.`;
    const bigImage = days.findIndex(
      (d) => d.image_file && d.image_file.size > MAX_IMAGE_BYTES,
    );
    if (bigImage !== -1) return `Day ${bigImage + 1}'s image is over 20KB.`;
    return null;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const now = new Date().toISOString();
      const payload = {
        title: form.title.trim(),
        slug: slugify(form.slug),
        description: form.description.trim(),
        category_id: form.category_id,
        accent: form.accent,
        status: form.status,
        is_featured: form.is_featured,
        featured_label: form.is_featured
          ? form.featured_label.trim() || null
          : null,
        sort_order: Number(form.sort_order) || 0,
        updated_at: now,
        published_at: form.status === "published" ? (publishedAt ?? now) : null,
      };

      // Only one plan can be featured: clear the others first
      if (form.is_featured) {
        let clear = supabase
          .from("reading_plans")
          .update({ is_featured: false, featured_label: null })
          .eq("is_featured", true);
        if (planId) clear = clear.neq("id", planId);
        const { error: clearErr } = await clear;
        if (clearErr) throw clearErr;
      }

      // Save the plan
      let id = planId;
      if (id) {
        const { error: err } = await supabase
          .from("reading_plans")
          .update(payload)
          .eq("id", id);
        if (err) throw err;
      } else {
        const { data, error: err } = await supabase
          .from("reading_plans")
          .insert(payload)
          .select("id")
          .single();
        if (err) throw err;
        id = data.id;
      }

      // Remember the images currently stored, so replaced/removed ones can be cleaned up
      const originals = new Map();
      if (planId) {
        const { data: old, error: oldErr } = await supabase
          .from("reading_plan_days")
          .select("id, hero_image_url")
          .eq("plan_id", id);
        if (oldErr) throw oldErr;
        (old ?? []).forEach((o) => originals.set(o.id, o.hero_image_url));
      }

      // Remove days that were deleted in the form
      const keepIds = days.filter((d) => d.id).map((d) => d.id);
      const staleUrls = [];
      if (planId) {
        originals.forEach((url, dayId) => {
          if (!keepIds.includes(dayId) && url) staleUrls.push(url);
        });
        let del = supabase.from("reading_plan_days").delete().eq("plan_id", id);
        if (keepIds.length) del = del.not("id", "in", `(${keepIds.join(",")})`);
        const { error: delErr } = await del;
        if (delErr) throw delErr;
      }

      // Upload newly chosen images
      const resolved = [];
      for (const d of days) {
        let url = d.hero_image_url;
        if (d.image_file) {
          url = await uploadDayImage(d.image_file);
          if (d.id && originals.get(d.id)) staleUrls.push(originals.get(d.id));
        } else if (d.id && !d.preview && originals.get(d.id)) {
          staleUrls.push(originals.get(d.id)); // image was removed
        }
        resolved.push({ ...d, hero_image_url: url });
      }

      // Day numbers always follow the on-screen order
      const toRow = (d, i) => ({
        ...(d.id ? { id: d.id } : {}),
        plan_id: id,
        day_number: i + 1,
        title: d.title.trim(),
        scripture_reference: d.scripture_reference.trim(),
        scripture_text: d.scripture_text.trim() || null,
        body: d.body.trim() || null,
        read_time_minutes: d.read_time_minutes
          ? Number(d.read_time_minutes)
          : null,
        hero_image_url: d.hero_image_url || null,
      });

      const rows = resolved.map(toRow);
      const existing = rows.filter((r) => r.id);
      const fresh = rows.filter((r) => !r.id);

      if (existing.length) {
        const { error: upErr } = await supabase
          .from("reading_plan_days")
          .upsert(existing, { onConflict: "id" });
        if (upErr) throw upErr;
      }
      if (fresh.length) {
        const { error: insErr } = await supabase
          .from("reading_plan_days")
          .insert(fresh);
        if (insErr) throw insErr;
      }

      await removeStoredImages(staleUrls);

      onSaved(planId ? "Plan updated." : "Plan created.");
    } catch (err) {
      console.error(err);
      setError(
        err.code === "23505"
          ? "That slug is already used by another plan."
          : err.message || "Something went wrong while saving.",
      );
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-64 animate-pulse rounded-md bg-[#ECECF5]" />;
  }

  return (
    <form onSubmit={handleSave} className="max-w-5xl space-y-10">
      <Notice notice={error ? { type: "error", text: error } : null} />

      {/* Plan details */}
      <section className="space-y-5">
        <h3 className="font-['Lora',serif] text-2xl font-normal text-[#11117C]">
          Plan details
        </h3>

        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Title">
            <input
              className={inputCls}
              value={form.title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Trusting the unseen"
            />
          </Field>
          <Field label="Slug (URL)">
            <input
              className={inputCls}
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                setField("slug", e.target.value);
              }}
              placeholder="trusting-the-unseen"
            />
          </Field>
        </div>

        <Field label="Description">
          <textarea
            className={inputCls}
            rows={3}
            value={form.description}
            onChange={(e) => setField("description", e.target.value)}
            placeholder="Find courage to take the next step, even when the way isn't clear."
          />
        </Field>

        <div className="grid gap-5 md:grid-cols-4">
          <Field label="Category">
            <select
              className={inputCls}
              value={form.category_id}
              onChange={(e) => setField("category_id", e.target.value)}
            >
              <option value="">Select…</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Card color">
            <select
              className={inputCls}
              value={form.accent}
              onChange={(e) => setField("accent", e.target.value)}
            >
              <option value="default">Blue tint</option>
              <option value="warm">Warm cream</option>
            </select>
          </Field>
          <Field label="Status">
            <select
              className={inputCls}
              value={form.status}
              onChange={(e) => setField("status", e.target.value)}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </Field>
          <Field label="Sort order">
            <input
              type="number"
              className={inputCls}
              value={form.sort_order}
              onChange={(e) => setField("sort_order", e.target.value)}
            />
          </Field>
        </div>

        <div className="rounded-md bg-[#ECECF5] p-4">
          <label className="flex items-center gap-3 text-sm font-medium text-[#11117C]">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#11117C]"
              checked={form.is_featured}
              onChange={(e) => setField("is_featured", e.target.checked)}
            />
            Feature this plan at the top of the page
          </label>
          {form.is_featured && (
            <div className="mt-4 max-w-sm">
              <Field label="Featured label">
                <input
                  className={inputCls}
                  value={form.featured_label}
                  onChange={(e) => setField("featured_label", e.target.value)}
                  placeholder="A good place to begin"
                />
              </Field>
              <p className="mt-2 text-xs text-gray-500">
                Any plan currently featured will be unfeatured.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Days */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-['Lora',serif] text-2xl font-normal text-[#11117C]">
            Days ({days.length})
          </h3>
          <button
            type="button"
            className={btnGhost}
            onClick={() => setDays((list) => [...list, newDay()])}
          >
            <FiPlus /> Add day
          </button>
        </div>

        {days.map((day, index) => (
          <div
            key={day.key}
            className="space-y-4 rounded-md border border-gray-200 p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#11117C]">
                Day {String(index + 1).padStart(2, "0")}
              </p>
              <div className="flex gap-1">
                <button
                  type="button"
                  className={iconBtn}
                  onClick={() => moveDay(index, -1)}
                  disabled={index === 0}
                  aria-label="Move day up"
                >
                  <FiArrowUp />
                </button>
                <button
                  type="button"
                  className={iconBtn}
                  onClick={() => moveDay(index, 1)}
                  disabled={index === days.length - 1}
                  aria-label="Move day down"
                >
                  <FiArrowDown />
                </button>
                <button
                  type="button"
                  className={`${iconBtn} hover:!bg-red-50 !text-red-600`}
                  onClick={() => removeDay(day.key)}
                  aria-label="Remove day"
                >
                  <FiTrash2 />
                </button>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Day title">
                <input
                  className={inputCls}
                  value={day.title}
                  onChange={(e) => updateDay(day.key, "title", e.target.value)}
                  placeholder="Permission to pause"
                />
              </Field>
              <Field label="Scripture reference">
                <input
                  className={inputCls}
                  value={day.scripture_reference}
                  onChange={(e) =>
                    updateDay(day.key, "scripture_reference", e.target.value)
                  }
                  placeholder="Psalm 46:10"
                />
              </Field>
            </div>

            <Field label="Scripture text (optional)">
              <textarea
                className={inputCls}
                rows={2}
                value={day.scripture_text}
                onChange={(e) =>
                  updateDay(day.key, "scripture_text", e.target.value)
                }
              />
            </Field>

            <Field label="Devotional reading">
              <textarea
                className={inputCls}
                rows={6}
                value={day.body}
                onChange={(e) => updateDay(day.key, "body", e.target.value)}
              />
            </Field>

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Read time (minutes)">
                <input
                  type="number"
                  min="1"
                  className={inputCls}
                  value={day.read_time_minutes}
                  onChange={(e) =>
                    updateDay(day.key, "read_time_minutes", e.target.value)
                  }
                />
              </Field>
              <Field label="Hero image (max 20KB)">
                {day.preview ? (
                  <div className="flex items-center gap-3">
                    <img
                      src={day.preview}
                      alt=""
                      className="h-16 w-24 rounded-md object-cover"
                    />
                    <button
                      type="button"
                      className={btnGhost}
                      onClick={() => clearImage(day.key)}
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <input
                    type="file"
                    accept="image/*"
                    className={`${inputCls} file:mr-3 file:rounded-full file:border-0 file:bg-[#ECECF5] file:px-4 file:py-1.5 file:text-xs file:font-medium file:text-[#11117C]`}
                    onChange={(e) => {
                      pickImage(day.key, e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                )}
              </Field>
            </div>
          </div>
        ))}
      </section>

      <div className="flex gap-3">
        <button type="submit" className={btnPrimary} disabled={saving}>
          {saving ? "Saving…" : planId ? "Save changes" : "Create plan"}
        </button>
        <button type="button" className={btnGhost} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
};

/* ---------- categories manager ---------- */

const CategoryManager = ({ categories, onChanged, setNotice }) => {
  const blank = {
    id: null,
    name: "",
    slug: "",
    show_as_filter: true,
    sort_order: 0,
  };
  const [draft, setDraft] = useState(blank);
  const [busy, setBusy] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    if (!draft.name.trim()) return;
    setBusy(true);

    const payload = {
      name: draft.name.trim(),
      slug: slugify(draft.slug || draft.name),
      show_as_filter: draft.show_as_filter,
      sort_order: Number(draft.sort_order) || 0,
    };

    const { error } = draft.id
      ? await supabase
          .from("plan_categories")
          .update(payload)
          .eq("id", draft.id)
      : await supabase.from("plan_categories").insert(payload);

    setBusy(false);
    if (error) {
      setNotice({
        type: "error",
        text:
          error.code === "23505"
            ? "A category with that slug already exists."
            : error.message,
      });
      return;
    }
    setDraft(blank);
    setNotice({ type: "success", text: "Category saved." });
    onChanged();
  };

  const remove = async (cat) => {
    if (!window.confirm(`Delete the "${cat.name}" category?`)) return;
    const { error } = await supabase
      .from("plan_categories")
      .delete()
      .eq("id", cat.id);
    if (error) {
      setNotice({
        type: "error",
        text:
          error.code === "23503"
            ? "This category still has plans. Move or delete them first."
            : error.message,
      });
      return;
    }
    setNotice({ type: "success", text: "Category deleted." });
    onChanged();
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={save}
        className="grid gap-4 rounded-md bg-[#ECECF5] p-5 md:grid-cols-[1fr_1fr_100px_auto_auto] md:items-end"
      >
        <Field label="Name">
          <input
            className={inputCls}
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            placeholder="Peace & rest"
          />
        </Field>
        <Field label="Slug">
          <input
            className={inputCls}
            value={draft.slug}
            onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
            placeholder="auto from name"
          />
        </Field>
        <Field label="Order">
          <input
            type="number"
            className={inputCls}
            value={draft.sort_order}
            onChange={(e) => setDraft({ ...draft, sort_order: e.target.value })}
          />
        </Field>
        <label className="flex items-center gap-2 pb-2.5 text-sm text-[#11117C]">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[#11117C]"
            checked={draft.show_as_filter}
            onChange={(e) =>
              setDraft({ ...draft, show_as_filter: e.target.checked })
            }
          />
          Filter pill
        </label>
        <div className="flex gap-2">
          <button type="submit" className={btnPrimary} disabled={busy}>
            {draft.id ? "Update" : "Add"}
          </button>
          {draft.id && (
            <button
              type="button"
              className={btnGhost}
              onClick={() => setDraft(blank)}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <ul className="divide-y divide-gray-100 rounded-md border border-gray-200">
        {categories.map((cat) => (
          <li
            key={cat.id}
            className="flex items-center justify-between px-4 py-3"
          >
            <div>
              <p className="text-sm font-medium text-gray-800">{cat.name}</p>
              <p className="text-xs text-gray-400">
                {cat.slug} ·{" "}
                {cat.show_as_filter ? "shown as filter" : "label only"}
              </p>
            </div>
            <div className="flex gap-1">
              <button
                type="button"
                className={iconBtn}
                onClick={() => setDraft({ ...cat })}
                aria-label={`Edit ${cat.name}`}
              >
                <FiEdit2 />
              </button>
              <button
                type="button"
                className={`${iconBtn} hover:!bg-red-50 !text-red-600`}
                onClick={() => remove(cat)}
                aria-label={`Delete ${cat.name}`}
              >
                <FiTrash2 />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

/* ---------- page ---------- */

const AdminReadingPlan = () => {
  const [view, setView] = useState("list"); // "list" | "form" | "categories"
  const [editingId, setEditingId] = useState(null);
  const [plans, setPlans] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  const load = useCallback(async () => {
    const [plansRes, catsRes] = await Promise.all([
      supabase
        .from("reading_plans")
        .select(
          "id, slug, title, status, is_featured, sort_order, plan_categories(name), reading_plan_days(count)",
        )
        .order("sort_order")
        .order("created_at", { ascending: false }),
      supabase.from("plan_categories").select("*").order("sort_order"),
    ]);

    if (plansRes.error || catsRes.error) {
      console.error(plansRes.error || catsRes.error);
      setNotice({
        type: "error",
        text: "Couldn't load data. Check that your account has admin access.",
      });
    } else {
      setPlans(plansRes.data);
      setCategories(catsRes.data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openForm = (id = null) => {
    setNotice(null);
    setEditingId(id);
    setView("form");
  };

  const backToList = () => {
    setView("list");
    setEditingId(null);
  };

  const handleSaved = async (message) => {
    await load();
    setNotice({ type: "success", text: message });
    backToList();
  };

  const handleDelete = async (plan) => {
    if (
      !window.confirm(
        `Delete "${plan.title}" and all of its days? This can't be undone.`,
      )
    )
      return;

    // Grab the day images first so they can be removed from the bucket too
    const { data: dayImages } = await supabase
      .from("reading_plan_days")
      .select("hero_image_url")
      .eq("plan_id", plan.id);

    const { error } = await supabase
      .from("reading_plans")
      .delete()
      .eq("id", plan.id);
    if (error) {
      setNotice({ type: "error", text: error.message });
      return;
    }

    await removeStoredImages((dayImages ?? []).map((d) => d.hero_image_url));
    setNotice({ type: "success", text: "Plan deleted." });
    load();
  };

  const handleTogglePublish = async (plan) => {
    const publishing = plan.status !== "published";
    const { error } = await supabase
      .from("reading_plans")
      .update({
        status: publishing ? "published" : "draft",
        published_at: publishing ? new Date().toISOString() : null,
        // a draft can't stay featured, since the public page only shows published plans
        ...(publishing ? {} : { is_featured: false, featured_label: null }),
        updated_at: new Date().toISOString(),
      })
      .eq("id", plan.id);
    if (error) {
      setNotice({ type: "error", text: error.message });
      return;
    }
    load();
  };

  return (
    <main className="min-h-screen bg-white font-poppins">
      <div className="w-full px-4 py-6 sm:px-6 lg:py-8">
        {/* Header */}
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#11117C]">
              Admin
            </p>
            <h1 className="mt-3 font-['Lora',serif] text-4xl font-normal text-[#11117C]">
              {view === "form"
                ? editingId
                  ? "Edit reading plan"
                  : "New reading plan"
                : view === "categories"
                  ? "Categories"
                  : "Reading plans"}
            </h1>
          </div>

          {view === "list" ? (
            <div className="flex gap-3">
              <button
                type="button"
                className={btnGhost}
                onClick={() => {
                  setNotice(null);
                  setView("categories");
                }}
              >
                Categories
              </button>
              <button
                type="button"
                className={btnPrimary}
                onClick={() => openForm()}
              >
                <FiPlus /> New plan
              </button>
            </div>
          ) : (
            <button type="button" className={btnGhost} onClick={backToList}>
              <FiArrowLeft /> Back to plans
            </button>
          )}
        </div>

        <Notice notice={notice} />

        {view === "list" &&
          (loading ? (
            <div className="h-64 animate-pulse rounded-md bg-[#ECECF5]" />
          ) : (
            <PlanList
              plans={plans}
              onEdit={openForm}
              onDelete={handleDelete}
              onTogglePublish={handleTogglePublish}
            />
          ))}

        {view === "form" && (
          <PlanForm
            planId={editingId}
            categories={categories}
            onSaved={handleSaved}
            onCancel={backToList}
          />
        )}

        {view === "categories" && (
          <CategoryManager
            categories={categories}
            onChanged={load}
            setNotice={setNotice}
          />
        )}
      </div>
    </main>
  );
};

export default AdminReadingPlan;
