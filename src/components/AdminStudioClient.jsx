"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Database, FileText, Trash2, Upload } from "lucide-react";

export default function AdminStudioClient() {
  const [secret, setSecret] = useState("");
  const [resumeMeta, setResumeMeta] = useState(null);
  const [itemsState, setItemsState] = useState({ items: [] });

  const [pdfFile, setPdfFile] = useState(null);
  const [resumeMsg, setResumeMsg] = useState({ type: "", text: "" });
  const [uploadingPdf, setUploadingPdf] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Platform & AI");
  const [summary, setSummary] = useState("");
  const [link, setLink] = useState("");
  const [itemMsg, setItemMsg] = useState({ type: "", text: "" });
  const [savingItem, setSavingItem] = useState(false);

  async function fetchStudioData() {
    const [rRes, iRes] = await Promise.all([
      fetch("/api/resume?meta=1", { cache: "no-store" }),
      fetch("/api/items", { cache: "no-store" }),
    ]);
    return {
      resume: rRes.ok ? await rRes.json() : null,
      items: iRes.ok ? await iRes.json() : null,
    };
  }

  async function refreshStatus() {
    try {
      const data = await fetchStudioData();
      if (data.resume) setResumeMeta(data.resume);
      if (data.items) setItemsState(data.items);
    } catch {
      // Ignore network hiccup
    }
  }

  useEffect(() => {
    let cancelled = false;
    fetchStudioData()
      .then((data) => {
        if (cancelled) return;
        if (data.resume) setResumeMeta(data.resume);
        if (data.items) setItemsState(data.items);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleResumeUpload(e) {
    e.preventDefault();
    if (!pdfFile) {
      setResumeMsg({ type: "error", text: "Choose a PDF resume file first." });
      return;
    }
    setUploadingPdf(true);
    setResumeMsg({ type: "", text: "" });

    try {
      const formData = new FormData();
      formData.append("file", pdfFile);
      const res = await fetch("/api/resume", {
        method: "POST",
        headers: { "x-admin-secret": secret },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setResumeMsg({ type: "error", text: data.error || "Upload failed" });
      } else {
        setResumeMsg({
          type: "ok",
          text: `Saved "${data.filename}" (${Math.round(data.size / 1024)} KB) to MongoDB.`,
        });
        setPdfFile(null);
        await refreshStatus();
      }
    } catch {
      setResumeMsg({ type: "error", text: "Network error while uploading resume." });
    } finally {
      setUploadingPdf(false);
    }
  }

  async function handleAddItem(e) {
    e.preventDefault();
    setSavingItem(true);
    setItemMsg({ type: "", text: "" });

    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-secret": secret,
        },
        body: JSON.stringify({ title, category, summary, link }),
      });
      const data = await res.json();
      if (!res.ok) {
        setItemMsg({ type: "error", text: data.error || "Could not save item" });
      } else {
        setItemMsg({ type: "ok", text: `Saved "${data.item.title}" to MongoDB.` });
        setTitle("");
        setSummary("");
        setLink("");
        await refreshStatus();
      }
    } catch {
      setItemMsg({ type: "error", text: "Network error while saving portfolio item." });
    } finally {
      setSavingItem(false);
    }
  }

  async function handleDeleteItem(id) {
    try {
      const res = await fetch(`/api/items?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { "x-admin-secret": secret },
      });
      if (res.ok) {
        await refreshStatus();
      }
    } catch {
      // Ignore error
    }
  }

  const isDatabaseActive = resumeMeta?.source === "database";

  return (
    <main className="min-h-screen bg-[#17142e] px-6 py-12 text-[#fef9ef]">
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#fef9ef]/10 pb-6">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 hover:text-amber-200"
            >
              <ArrowLeft size={14} strokeWidth={1.75} />
              <span>Back to portfolio</span>
            </Link>
            <h1 className="mt-2 font-serif text-3xl font-medium text-[#fef9ef]">
              Private Upload Studio
            </h1>
            <p className="mt-1 text-sm text-[#d4cde3]/80">
              Secret-gated resume and portfolio item uploads. Excluded from search indexing and public footer links.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-lg border border-[#fef9ef]/15 bg-[#1e1a3a] px-3 py-2 text-xs">
            <Database size={15} className={isDatabaseActive ? "text-emerald-300" : "text-amber-300"} />
            <span>
              {isDatabaseActive ? "Database resume active" : "Static resume active"}
            </span>
          </div>
        </div>

        {/* Admin Secret */}
        <section className="rounded-2xl border border-[#fef9ef]/10 bg-[#1e1a3a]/85 p-6">
          <label htmlFor="admin-secret" className="block text-xs font-medium text-[#d4cde3]">
            Server Admin Secret
          </label>
          <input
            id="admin-secret"
            type="password"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            placeholder="Enter admin secret to authorize uploads"
            className="mt-2 w-full rounded-lg border border-[#fef9ef]/15 bg-[#15132b] px-4 py-2.5 text-sm text-[#fef9ef] placeholder-[#9e95b8]/60"
          />
          <p className="mt-2 text-xs text-[#9e95b8]">
            Rate-limited to 5 attempts per 15 minutes with same-origin verification.
          </p>
        </section>

        {/* Resume Uploader */}
        <section className="rounded-2xl border border-[#fef9ef]/10 bg-[#1e1a3a]/85 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText size={18} className="text-amber-300" />
              <h2 className="font-serif text-xl font-medium">Resume PDF</h2>
            </div>
            <a
              href="/api/resume"
              download="Tanmay_Kumar_Swain_Resume.pdf"
              className="text-xs font-medium text-amber-300 hover:underline"
            >
              Download active PDF ({resumeMeta?.source || "static"})
            </a>
          </div>

          <form onSubmit={handleResumeUpload} className="mt-4 space-y-4">
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
              className="block w-full rounded-lg border border-[#fef9ef]/15 bg-[#15132b] px-3 py-2 text-xs text-[#d4cde3] file:mr-4 file:rounded-md file:border-0 file:bg-[#fbbf24] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#15132b]"
            />

            <button
              type="submit"
              disabled={uploadingPdf}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#fbbf24] px-4 text-xs font-semibold text-[#15132b] transition-colors hover:bg-amber-300 disabled:opacity-60"
            >
              <Upload size={15} strokeWidth={1.75} />
              <span>{uploadingPdf ? "Uploading PDF" : "Upload PDF to MongoDB"}</span>
            </button>

            {resumeMsg.text && (
              <p
                className={`text-xs font-medium ${
                  resumeMsg.type === "ok" ? "text-emerald-300" : "text-rose-300"
                }`}
              >
                {resumeMsg.text}
              </p>
            )}
          </form>
        </section>

        {/* Portfolio Items Uploader */}
        <section className="rounded-2xl border border-[#fef9ef]/10 bg-[#1e1a3a]/85 p-6">
          <h2 className="font-serif text-xl font-medium">Add Portfolio Highlight</h2>
          <form onSubmit={handleAddItem} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="item-title" className="block text-xs font-medium text-[#d4cde3]">
                  Title
                </label>
                <input
                  id="item-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Project, paper, or certification"
                  className="mt-1.5 w-full rounded-lg border border-[#fef9ef]/15 bg-[#15132b] px-3 py-2 text-sm text-[#fef9ef]"
                />
              </div>

              <div>
                <label htmlFor="item-cat" className="block text-xs font-medium text-[#d4cde3]">
                  Category
                </label>
                <input
                  id="item-cat"
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#fef9ef]/15 bg-[#15132b] px-3 py-2 text-sm text-[#fef9ef]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="item-summary" className="block text-xs font-medium text-[#d4cde3]">
                Summary
              </label>
              <textarea
                id="item-summary"
                rows={3}
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Brief technical description"
                className="mt-1.5 w-full rounded-lg border border-[#fef9ef]/15 bg-[#15132b] px-3 py-2 text-sm text-[#fef9ef]"
              />
            </div>

            <div>
              <label htmlFor="item-link" className="block text-xs font-medium text-[#d4cde3]">
                External Link (optional)
              </label>
              <input
                id="item-link"
                type="url"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://github.com/..."
                className="mt-1.5 w-full rounded-lg border border-[#fef9ef]/15 bg-[#15132b] px-3 py-2 text-sm text-[#fef9ef]"
              />
            </div>

            <button
              type="submit"
              disabled={savingItem}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#fbbf24] px-4 text-xs font-semibold text-[#15132b] transition-colors hover:bg-amber-300 disabled:opacity-60"
            >
              <Check size={15} strokeWidth={1.75} />
              <span>{savingItem ? "Saving item" : "Save item to MongoDB"}</span>
            </button>

            {itemMsg.text && (
              <p
                className={`text-xs font-medium ${
                  itemMsg.type === "ok" ? "text-emerald-300" : "text-rose-300"
                }`}
              >
                {itemMsg.text}
              </p>
            )}
          </form>

          {itemsState.items.length > 0 && (
            <div className="mt-6 space-y-2 border-t border-[#fef9ef]/10 pt-5">
              <h3 className="text-xs font-medium text-[#9e95b8]">Stored in MongoDB</h3>
              {itemsState.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-[#fef9ef]/10 bg-[#15132b]/70 p-3 text-sm"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-[#fef9ef]">{item.title}</div>
                    <div className="text-xs text-[#9e95b8]">{item.category}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteItem(item.id)}
                    aria-label={`Remove ${item.title}`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#fef9ef]/10 text-[#d4cde3] hover:border-rose-400/40 hover:text-rose-300"
                  >
                    <Trash2 size={14} strokeWidth={1.75} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
