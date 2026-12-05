import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useEditor, useEditorState, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  MdFormatBold,
  MdFormatItalic,
  MdTitle,
  MdFormatListBulleted,
  MdFormatListNumbered,
  MdFormatQuote,
  MdUndo,
  MdRedo,
} from "react-icons/md";
import { supabase } from "../../components/supabaseClient";

/* ───────── helpers ───────── */

const slugify = (s = "") =>
  s
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// ISO -> value for <input type="datetime-local"> (in the admin's local time)
const toLocalInput = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
};

// datetime-local value -> ISO (UTC) for Postgres
const fromLocalInput = (v) => (v ? new Date(v).toISOString() : null);

const getStatus = (row) => {
  if (!row.is_published) return "draft";
  if (row.publish_at && new Date(row.publish_at) > new Date())
    return "scheduled";
  return "published";
};

const STATUS_STYLES = {
  draft: "bg-neutral-100 text-neutral-600",
  scheduled: "bg-amber-50 text-amber-800",
  published: "bg-emerald-50 text-emerald-800",
};

const formatDateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "—";

// Public Supabase Storage buckets
const HEADER_BUCKET = "devotional-images";
const REFLECTION_BUCKET = "reflection-bucket";
const MAX_IMAGE_MB = 5;

// Extract the object path from a public URL so we can delete it later.
// Returns null when there is no URL (null/undefined/empty) or it doesn't
// belong to the given bucket.
const storagePathFromUrl = (url, bucket) => {
  if (!url || typeof url !== "string") return null;
  const marker = `/object/public/${bucket}/`;
  const i = url.indexOf(marker);
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length));
};

// Older devotionals were saved as plain text (blank line = new paragraph,
// "## " = heading). Convert them to HTML so the rich text editor can open them.
const escapeHtml = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const toHtml = (text = "") => {
  if (!text.trim()) return "";
  if (/^\s*<(p|h[1-6]|ul|ol|blockquote)\b/i.test(text)) return text;
  return text
    .trim()
    .split(/\n{2,}/)
    .map((block) => {
      const b = block.trim();
      if (b.startsWith("## ")) return `<h2>${escapeHtml(b.slice(3))}</h2>`;
      return `<p>${escapeHtml(b).replace(/\n/g, "<br>")}</p>`;
    })
    .join("");
};

const EMPTY = {
  id: null,
  title: "",
  slug: "",
  scripture: "",
  reading: "",
  content: "",
  reflection: "",
  prayer: "",
  image_url: "",
  reflection_img: "",
  publish_at: "", // datetime-local string
};

const rowToForm = (row) => ({
  id: row.id,
  title: row.title ?? "",
  slug: row.slug ?? "",
  scripture: row.scripture ?? "",
  reading: toHtml(row.reading ?? ""),
  content: toHtml(row.content ?? ""),
  reflection: toHtml(row.reflection ?? ""),
  prayer: toHtml(row.prayer ?? ""),
  image_url: row.image_url ?? "",
  reflection_img: row.reflection_img ?? "",
  publish_at: toLocalInput(row.publish_at),
});

/* ───────── small UI pieces ───────── */

const inputCls =
  "w-full rounded-[4px] border border-[#D3D5EA] bg-white px-3 py-2.5 text-[15px] text-neutral-800 placeholder:text-neutral-400 focus:border-[#11117C] focus:outline-none focus:ring-2 focus:ring-[#11117C]/20";

const Field = ({ label, hint, children }) => (
  <label className="block">
    <span className="text-[13px] font-medium text-[#11117C]">{label}</span>
    {hint && (
      <span className="mt-0.5 block text-[12px] leading-4 text-neutral-500">
        {hint}
      </span>
    )}
    <div className="mt-1.5">{children}</div>
  </label>
);

const Btn = ({ variant = "primary", className = "", ...props }) => {
  const styles = {
    primary: "bg-[#11117C] text-white hover:bg-[#0b0b5c]",
    secondary: "border border-[#11117C] text-[#11117C] hover:bg-[#EBEBF3]",
    ghost: "text-[#11117C] hover:bg-[#EBEBF3]",
    danger: "bg-red-700 text-white hover:bg-red-800",
    dangerGhost: "text-red-700 hover:bg-red-50",
  };
  return (
    <button
      {...props}
      className={`rounded-sm px-4 py-2.5 text-[14px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#11117C]/40 ${styles[variant]} ${className}`}
    />
  );
};

/* ───────── rich text editor (Tiptap) ───────── */

const contentCls =
  "px-3 py-2.5 text-[15px] leading-7 text-neutral-800 focus:outline-none " +
  "[&_p]:my-2 [&_strong]:font-semibold " +
  "[&_h2]:mb-2 [&_h2]:mt-5 [&_h2]:text-[22px] [&_h2]:font-semibold [&_h2]:text-[#11117C] " +
  "[&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 " +
  "[&_blockquote]:my-3 [&_blockquote]:border-l-4 [&_blockquote]:border-[#D3D5EA] [&_blockquote]:pl-4 [&_blockquote]:italic";

const ToolBtn = ({ label, active, disabled, onClick, children }) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    aria-pressed={active}
    disabled={disabled}
    // keep the caret in the editor when clicking a toolbar button
    onMouseDown={(e) => e.preventDefault()}
    onClick={onClick}
    className={`grid h-8 w-8 place-items-center rounded-sm text-[18px] transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
      active ? "bg-[#11117C] text-white" : "text-[#11117C] hover:bg-[#EBEBF3]"
    }`}
  >
    {children}
  </button>
);

const Toolbar = ({ editor, full }) => {
  const s = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      h2: editor.isActive("heading", { level: 2 }),
      ul: editor.isActive("bulletList"),
      ol: editor.isActive("orderedList"),
      quote: editor.isActive("blockquote"),
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    }),
  });
  const run = () => editor.chain().focus();

  return (
    <div className="flex flex-wrap items-center gap-0.5 border-b border-[#D3D5EA] bg-[#EBEBF3]/50 px-2 py-1.5">
      <ToolBtn
        label="Bold"
        active={s.bold}
        onClick={() => run().toggleBold().run()}
      >
        <MdFormatBold />
      </ToolBtn>
      <ToolBtn
        label="Italic"
        active={s.italic}
        onClick={() => run().toggleItalic().run()}
      >
        <MdFormatItalic />
      </ToolBtn>
      {full && (
        <>
          <ToolBtn
            label="Heading"
            active={s.h2}
            onClick={() => run().toggleHeading({ level: 2 }).run()}
          >
            <MdTitle />
          </ToolBtn>
          <ToolBtn
            label="Bulleted list"
            active={s.ul}
            onClick={() => run().toggleBulletList().run()}
          >
            <MdFormatListBulleted />
          </ToolBtn>
          <ToolBtn
            label="Numbered list"
            active={s.ol}
            onClick={() => run().toggleOrderedList().run()}
          >
            <MdFormatListNumbered />
          </ToolBtn>
          <ToolBtn
            label="Quote"
            active={s.quote}
            onClick={() => run().toggleBlockquote().run()}
          >
            <MdFormatQuote />
          </ToolBtn>
        </>
      )}
      <span className="mx-1 h-5 w-px bg-[#D3D5EA]" aria-hidden="true" />
      <ToolBtn
        label="Undo"
        disabled={!s.canUndo}
        onClick={() => run().undo().run()}
      >
        <MdUndo />
      </ToolBtn>
      <ToolBtn
        label="Redo"
        disabled={!s.canRedo}
        onClick={() => run().redo().run()}
      >
        <MdRedo />
      </ToolBtn>
    </div>
  );
};

// full = headings, lists and quotes. Without it: bold, italic and paragraphs only.
const RichTextEditor = ({ value, onChange, minHeight = 140, full = false }) => {
  const editor = useEditor({
    extensions: [
      StarterKit.configure(
        full
          ? { heading: { levels: [2] } }
          : {
              heading: false,
              bulletList: false,
              orderedList: false,
              listItem: false,
              blockquote: false,
              codeBlock: false,
              code: false,
              horizontalRule: false,
              strike: false,
            },
      ),
    ],
    content: value,
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
    editorProps: {
      attributes: {
        class: contentCls,
        style: `min-height:${minHeight}px`,
      },
    },
  });

  if (!editor) return null;

  return (
    <div className="overflow-hidden rounded-sm border border-[#D3D5EA] bg-white focus-within:border-[#11117C] focus-within:ring-2 focus-within:ring-[#11117C]/20">
      <Toolbar editor={editor} full={full} />
      <EditorContent editor={editor} />
    </div>
  );
};

// Not a <label>: clicking inside a label would trigger its first toolbar button.
const RichField = ({ label, hint, ...editorProps }) => (
  <div>
    <span className="text-[13px] font-medium text-[#11117C]">{label}</span>
    {hint && (
      <span className="mt-0.5 block text-[12px] leading-4 text-neutral-500">
        {hint}
      </span>
    )}
    <div className="mt-1.5">
      <RichTextEditor {...editorProps} />
    </div>
  </div>
);

/* ───────── image uploader (header + reflection) ───────── */

const ImageUploader = ({
  value,
  onChange,
  slug,
  bucket = HEADER_BUCKET,
  label = "Header image",
  hint = `JPG, PNG or WebP, up to ${MAX_IMAGE_MB} MB. Wide images (about 11:4) fit best.`,
  filePrefix = "",
}) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-picking the same file
    if (!file) return;

    setError("");
    if (!file.type.startsWith("image/"))
      return setError("Choose an image file (JPG, PNG or WebP).");
    if (file.size > MAX_IMAGE_MB * 1024 * 1024)
      return setError(`Image must be smaller than ${MAX_IMAGE_MB} MB.`);

    const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
    const base = slugify(slug) || "devotional";
    const path = `${filePrefix}${base}-${Date.now()}.${ext}`;

    setUploading(true);
    const { error: upErr } = await supabase.storage
      .from(bucket)
      .upload(path, file, { cacheControl: "31536000", upsert: false });

    if (upErr) {
      setUploading(false);
      return setError(`Upload failed: ${upErr.message}`);
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    setUploading(false);
    onChange(data.publicUrl);
  };

  return (
    <div>
      <span className="text-[13px] font-medium text-[#11117C]">{label}</span>
      <span className="mt-0.5 block text-[12px] leading-4 text-neutral-500">
        {hint}
      </span>

      {value ? (
        <div className="mt-2">
          <img
            src={value}
            alt=""
            className="aspect-11/4 w-full rounded-sm border border-[#D3D5EA] object-cover"
          />
          <div className="mt-2 flex gap-2">
            <label className="cursor-pointer rounded-sm border border-[#11117C] px-4 py-2.5 text-[14px] font-medium text-[#11117C] hover:bg-[#EBEBF3]">
              {uploading ? "Uploading…" : "Replace image"}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={handleFile}
                disabled={uploading}
              />
            </label>
            <Btn
              variant="dangerGhost"
              onClick={() => onChange("")}
              disabled={uploading}
            >
              Remove
            </Btn>
          </div>
        </div>
      ) : (
        <label className="mt-2 flex aspect-11/4 w-full cursor-pointer flex-col items-center justify-center rounded-sm border border-dashed border-[#11117C]/40 bg-[#EBEBF3]/40 text-center text-[14px] text-[#11117C] hover:bg-[#EBEBF3]">
          {uploading ? "Uploading…" : "Choose an image from your computer"}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handleFile}
            disabled={uploading}
          />
        </label>
      )}

      {error && (
        <p role="alert" className="mt-2 text-[13px] text-red-700">
          {error}
        </p>
      )}
    </div>
  );
};

/* ───────── list ───────── */

const FILTERS = ["all", "draft", "scheduled", "published"];

const PostList = ({ rows, loading, onNew, onEdit, onDelete }) => {
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");

  const counts = useMemo(() => {
    const c = { all: rows.length, draft: 0, scheduled: 0, published: 0 };
    rows.forEach((r) => (c[getStatus(r)] += 1));
    return c;
  }, [rows]);

  const visible = rows.filter(
    (r) =>
      (filter === "all" || getStatus(r) === filter) &&
      (!q ||
        `${r.title} ${r.scripture} ${r.slug}`
          .toLowerCase()
          .includes(q.toLowerCase())),
  );

  return (
    <div className="mx-auto w-full max-w-250 px-5 py-10 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-['Lora',serif] text-[36px] leading-tight text-[#11117C]">
            Devotionals
          </h1>
          <p className="mt-1 text-[14px] text-neutral-500">
            Write, schedule and publish daily devotionals.
          </p>
        </div>
        <Btn onClick={onNew}>New devotional</Btn>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-[#D3D5EA] pb-3">
        <div className="flex flex-wrap gap-1" role="tablist">
          {FILTERS.map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`rounded-sm px-3 py-1.5 text-[14px] capitalize transition-colors ${
                filter === f
                  ? "bg-[#11117C] text-white"
                  : "text-[#11117C] hover:bg-[#EBEBF3]"
              }`}
            >
              {f} <span className="opacity-70">({counts[f]})</span>
            </button>
          ))}
        </div>
        <input
          type="search"
          placeholder="Search title, scripture or slug"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className={`${inputCls} max-w-70`}
        />
      </div>

      {loading ? (
        <p className="py-16 text-center text-neutral-500">Loading…</p>
      ) : visible.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-neutral-600">
            {rows.length === 0
              ? "No devotionals yet."
              : "Nothing matches this filter."}
          </p>
          {rows.length === 0 && (
            <Btn className="mt-4" onClick={onNew}>
              Write the first one
            </Btn>
          )}
        </div>
      ) : (
        <ul className="divide-y divide-[#D3D5EA]">
          {visible.map((r) => {
            const status = getStatus(r);
            return (
              <li
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-4 py-4"
              >
                <div className="min-w-0 flex-1">
                  <button
                    onClick={() => onEdit(r)}
                    className="block max-w-full truncate text-left font-['Lora',serif] text-[20px] text-[#11117C] hover:underline"
                  >
                    {r.title || "Untitled"}
                  </button>
                  <p className="mt-1 truncate text-[13px] text-neutral-500">
                    {r.scripture || "No scripture"} · /{r.slug || "no-slug"}
                  </p>
                </div>
                <div className="text-right text-[13px] text-neutral-500">
                  {status === "draft"
                    ? r.publish_at
                      ? `Planned ${formatDateTime(r.publish_at)}`
                      : "Not scheduled"
                    : formatDateTime(r.publish_at)}
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-[12px] font-medium capitalize ${STATUS_STYLES[status]}`}
                >
                  {status}
                </span>
                <div className="flex gap-1">
                  <Btn variant="ghost" onClick={() => onEdit(r)}>
                    Edit
                  </Btn>
                  <Btn variant="dangerGhost" onClick={() => onDelete(r)}>
                    Delete
                  </Btn>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

/* ───────── editor ───────── */

const Editor = ({ initial, onCancel, onSaved, notify }) => {
  const [form, setForm] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setHtml = (k) => (html) => setForm((f) => ({ ...f, [k]: html }));

  const onTitle = (e) => {
    const title = e.target.value;
    setForm((f) => ({
      ...f,
      title,
      slug: slugTouched ? f.slug : slugify(title),
    }));
  };

  const save = async (mode) => {
    setError("");
    if (!form.title.trim()) return setError("Add a title first.");
    if (!form.slug.trim()) return setError("Add a slug.");
    if (mode === "schedule" && !form.publish_at)
      return setError("Pick a date and time to schedule this devotional.");
    if (mode === "schedule" && new Date(form.publish_at) <= new Date())
      return setError("The scheduled time must be in the future.");

    const payload = {
      title: form.title.trim(),
      slug: slugify(form.slug),
      scripture: form.scripture.trim() || null,
      reading: form.reading || null,
      content: form.content || null,
      reflection: form.reflection || null,
      prayer: form.prayer || null,
      image_url: form.image_url.trim() || null,
      reflection_img: form.reflection_img.trim() || null,
    };

    if (mode === "draft") {
      payload.is_published = false;
      payload.publish_at = fromLocalInput(form.publish_at);
    } else if (mode === "schedule") {
      payload.is_published = true;
      payload.publish_at = fromLocalInput(form.publish_at);
    } else if (mode === "publish") {
      payload.is_published = true;
      payload.publish_at = new Date().toISOString();
    } else {
      // "update": keep current publish state, only content + date edits
      payload.publish_at = fromLocalInput(form.publish_at);
    }

    setSaving(true);
    const q = form.id
      ? supabase.from("devotionals").update(payload).eq("id", form.id)
      : supabase.from("devotionals").insert(payload);
    const { error } = await q.select().single();
    setSaving(false);

    if (error) {
      setError(
        error.code === "23505"
          ? "That slug is already used by another devotional. Change it and try again."
          : error.message,
      );
      return;
    }

    const messages = {
      draft: "Draft saved.",
      schedule: "Devotional scheduled.",
      publish: "Devotional published.",
      update: "Changes saved.",
    };
    notify(messages[mode]);
    onSaved();
  };

  const isNew = !form.id;
  const wasLive = initial.id && initial.__status === "published";

  return (
    <div className="mx-auto w-full max-w-190 px-5 py-10 sm:px-8">
      <button
        onClick={onCancel}
        className="text-[14px] text-[#11117C] hover:underline"
      >
        ← Back to all devotionals
      </button>
      <h1 className="mt-4 font-['Lora',serif] text-[32px] text-[#11117C]">
        {isNew ? "New devotional" : "Edit devotional"}
      </h1>

      <div className="mt-8 space-y-6">
        <Field label="Title">
          <input
            value={form.title}
            onChange={onTitle}
            className={inputCls}
            placeholder="Walking in quiet trust"
          />
        </Field>

        <Field
          label="Slug"
          hint="Used in the page address. Changing it after publishing breaks existing links."
        >
          <input
            value={form.slug}
            onChange={(e) => {
              setSlugTouched(true);
              setForm((f) => ({ ...f, slug: e.target.value }));
            }}
            onBlur={() => setForm((f) => ({ ...f, slug: slugify(f.slug) }))}
            className={inputCls}
          />
        </Field>

        <Field label="Scripture reference">
          <input
            value={form.scripture}
            onChange={set("scripture")}
            className={`${inputCls} max-w-90`}
            placeholder="Psalm 46:10"
          />
        </Field>

        <ImageUploader
          value={form.image_url}
          slug={form.slug || form.title}
          onChange={(url) => setForm((f) => ({ ...f, image_url: url }))}
        />

        <RichField
          label="Scripture text"
          hint="The verse shown in the highlighted box at the top."
          value={form.reading}
          onChange={setHtml("reading")}
          minHeight={90}
        />

        <RichField
          label="Body"
          hint="Use the toolbar for headings, lists and quotes."
          value={form.content}
          onChange={setHtml("content")}
          minHeight={320}
          full
        />

        <RichField
          label="Reflection"
          hint="Use the toolbar for headings, lists and quotes."
          value={form.reflection}
          onChange={setHtml("reflection")}
          minHeight={120}
          full
        />

        <ImageUploader
          label="Reflection image"
          hint={`Optional. Shown with the reflection. JPG, PNG or WebP, up to ${MAX_IMAGE_MB} MB.`}
          bucket={REFLECTION_BUCKET}
          filePrefix="reflection-"
          value={form.reflection_img}
          slug={form.slug || form.title}
          onChange={(url) => setForm((f) => ({ ...f, reflection_img: url }))}
        />

        <RichField
          label="Prayer"
          value={form.prayer}
          onChange={setHtml("prayer")}
          minHeight={140}
        />

        <Field
          label="Publish date and time"
          hint="Shown in your local time. Pick a future time and choose Schedule to release it automatically."
        >
          <input
            type="datetime-local"
            value={form.publish_at}
            onChange={set("publish_at")}
            className={`${inputCls} max-w-70`}
          />
        </Field>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-6 rounded-sm bg-red-50 px-4 py-3 text-[14px] text-red-800"
        >
          {error}
        </p>
      )}

      <div className="sticky bottom-0 -mx-5 mt-8 flex flex-wrap items-center justify-end gap-2 border-t border-[#D3D5EA] bg-white/95 px-5 py-4 backdrop-blur sm:-mx-8 sm:px-8">
        <Btn variant="ghost" onClick={onCancel} disabled={saving}>
          Cancel
        </Btn>
        {wasLive ? (
          <>
            <Btn
              variant="secondary"
              onClick={() => save("draft")}
              disabled={saving}
            >
              Unpublish to draft
            </Btn>
            <Btn onClick={() => save("update")} disabled={saving}>
              {saving ? "Saving…" : "Update"}
            </Btn>
          </>
        ) : (
          <>
            <Btn
              variant="secondary"
              onClick={() => save("draft")}
              disabled={saving}
            >
              Save draft
            </Btn>
            <Btn
              variant="secondary"
              onClick={() => save("schedule")}
              disabled={saving}
            >
              Schedule
            </Btn>
            <Btn onClick={() => save("publish")} disabled={saving}>
              {saving ? "Saving…" : "Publish now"}
            </Btn>
          </>
        )}
      </div>
    </div>
  );
};

/* ───────── delete confirmation ───────── */

const ConfirmDelete = ({ row, onCancel, onConfirm, busy }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-5"
    role="dialog"
    aria-modal="true"
    aria-labelledby="del-title"
  >
    <div className="w-full max-w-105 rounded-sm bg-white p-6 shadow-xl">
      <h2
        id="del-title"
        className="font-['Lora',serif] text-[22px] text-[#11117C]"
      >
        Delete this devotional?
      </h2>
      <p className="mt-3 text-[15px] text-neutral-600">
        “{row.title || "Untitled"}” will be removed permanently. This can’t be
        undone.
      </p>
      <div className="mt-6 flex justify-end gap-2">
        <Btn variant="ghost" onClick={onCancel} disabled={busy}>
          Keep it
        </Btn>
        <Btn variant="danger" onClick={onConfirm} disabled={busy}>
          {busy ? "Deleting…" : "Delete"}
        </Btn>
      </div>
    </div>
  </div>
);

/* ───────── admin shell ───────── */

const DevotionalAdmin = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [editing, setEditing] = useState(null); // form object or null
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState("");

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("devotionals")
      .select("*")
      .order("publish_at", { ascending: false, nullsFirst: true });
    if (error) setLoadError(error.message);
    else {
      setLoadError("");
      setRows(data ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const confirmDelete = async () => {
    setDeleting(true);

    // Both are null when the devotional has no image of that kind.
    const headerPath = storagePathFromUrl(toDelete.image_url, HEADER_BUCKET);
    const reflectionPath = storagePathFromUrl(
      toDelete.reflection_img,
      REFLECTION_BUCKET,
    );

    const { error } = await supabase
      .from("devotionals")
      .delete()
      .eq("id", toDelete.id);

    if (error) {
      setDeleting(false);
      notify(`Couldn’t delete: ${error.message}`);
      setToDelete(null);
      return;
    }

    // Image cleanup is secondary: the row is already gone, so a storage
    // problem should never surface as a failed delete.
    try {
      if (headerPath)
        await supabase.storage.from(HEADER_BUCKET).remove([headerPath]);
      if (reflectionPath)
        await supabase.storage.from(REFLECTION_BUCKET).remove([reflectionPath]);
    } catch (e) {
      console.warn("Image cleanup failed after delete:", e);
    }

    setDeleting(false);
    notify("Devotional deleted.");
    setRows((r) => r.filter((x) => x.id !== toDelete.id));
    setToDelete(null);
  };

  return (
    <div className="min-h-screen bg-white font-['Inter',sans-serif]">
      {loadError && (
        <p className="bg-red-50 px-5 py-3 text-center text-[14px] text-red-800">
          Couldn’t load devotionals: {loadError}
        </p>
      )}

      {editing ? (
        <Editor
          initial={editing}
          onCancel={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
          notify={notify}
        />
      ) : (
        <PostList
          rows={rows}
          loading={loading}
          onNew={() => setEditing({ ...EMPTY })}
          onEdit={(r) =>
            setEditing({ ...rowToForm(r), __status: getStatus(r) })
          }
          onDelete={setToDelete}
        />
      )}

      {toDelete && (
        <ConfirmDelete
          row={toDelete}
          busy={deleting}
          onCancel={() => setToDelete(null)}
          onConfirm={confirmDelete}
        />
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-sm bg-[#11117C] px-4 py-2.5 text-[14px] text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
};

export default DevotionalAdmin;
