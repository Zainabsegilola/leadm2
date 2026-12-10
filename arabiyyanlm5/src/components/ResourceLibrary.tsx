"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Header } from "./Header";
import { BottomNav } from "./BottomNav";
import { fiAlAsalShifa as sample } from "@/data/lessons/fi-al-asal-shifa";
import { getLessonProgress } from "@/lib/storage";

type Resource = { id: string; title: string; englishTitle?: string; sentences: string[]; sample: boolean };
const KEY = "arabiyyan:resources:v1";
const HIDDEN_KEY = "arabiyyan:sample-hidden:v1";
const sampleText = sample.sentences.map(s => s.arabic).join("\n");
const normalize = (text: string) => text.normalize("NFKC").replace(/[\u064B-\u065F\u0670\u0640\s،؛؟.!?]/g, "");
export function splitSentences(text: string): string[] {
  return text.split(/\r?\n/).flatMap(line => line.match(/[^.!?؟]+(?:[.!?؟]+|$)/g) ?? []).map(s => s.trim()).filter(Boolean);
}

export function ResourceLibrary() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [ready, setReady] = useState(false);
  const [sampleHidden, setSampleHidden] = useState(false);
  const [removed, setRemoved] = useState<{ resource?: Resource; index: number } | null>(null);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [englishTitle, setEnglishTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<Resource | null>(null);
  const [studied, setStudied] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate browser-only resources after SSR
      if (Array.isArray(saved)) setResources(saved.filter((r): r is Resource => r && typeof r.id === "string" && typeof r.title === "string" && Array.isArray(r.sentences) && r.sentences.every((s: unknown) => typeof s === "string") && typeof r.sample === "boolean"));
    } catch { /* A fresh library is safe if stored data is invalid. */ }
    setSampleHidden(localStorage.getItem(HIDDEN_KEY) === "true");
    setStudied(Object.values(getLessonProgress(sample.id, sample.sentences.map(s => s.id)).sentences).filter(s => s.studied).length);
    setReady(true);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, []);

  function deleteResource(id?: string) {
    const index = id ? resources.findIndex(r => r.id === id) : -1;
    const resource = index >= 0 ? resources[index] : undefined;
    const next = id ? resources.filter(r => r.id !== id) : resources;
    try {
      if (id) localStorage.setItem(KEY, JSON.stringify(next));
      else localStorage.setItem(HIDDEN_KEY, "true");
    } catch { setMessage("Could not delete this resource. Please try again."); return; }
    if (id) setResources(next); else setSampleHidden(true);
    if (preview?.id === id) setPreview(null);
    setRemoved({ resource, index });
    setMessage("Resource deleted.");
  }

  function undoDelete() {
    if (!removed) return;
    const next = [...resources];
    if (removed.resource) next.splice(removed.index, 0, removed.resource);
    try {
      if (removed.resource) localStorage.setItem(KEY, JSON.stringify(next));
      else localStorage.removeItem(HIDDEN_KEY);
    } catch { setMessage("Could not restore this resource. Please try again."); return; }
    if (removed.resource) setResources(next); else setSampleHidden(false);
    setRemoved(null); setMessage("Resource restored.");
  }

  function createResource(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const sentences = splitSentences(text);
    if (!title.trim() || !sentences.length) { setError("Add a title and some Arabic text first."); return; }
    setError(""); setMessage(""); setBusy(true);
    const resource: Resource = { id: crypto.randomUUID(), title: title.trim(), englishTitle: englishTitle.trim(), sentences, sample: normalize(text) === normalize(sampleText) };
    timer.current = setTimeout(() => {
      const next = [...resources, resource];
      try { localStorage.setItem(KEY, JSON.stringify(next)); }
      catch { setError("Your browser could not save this resource. Please free some storage and try again."); setBusy(false); return; }
      setRemoved(null); setResources(next); setBusy(false); setOpen(false); setTitle(""); setText(""); setEnglishTitle("");
      setMessage("Your lesson is ready. Find it in your resources below.");
    }, 1100);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 px-6 pb-28 pt-8 sm:px-10">
        <div className="mx-auto max-w-3xl">
          <div className="flex flex-wrap items-start justify-between gap-6 mb-10">
            <div><h1 className="text-3xl font-semibold mb-3">Study</h1><p className="text-muted text-sm leading-relaxed">Turn your Arabic resources into guided lessons.</p></div>
            <button className="interactive rounded-xl bg-emerald-glow text-background px-5 py-3 text-sm font-semibold" onClick={() => { setOpen(!open); setMessage(""); }} aria-expanded={open} aria-controls="add-resource" disabled={busy}>{open ? "Close" : "+ Add resource"}</button>
          </div>
          <div className="flex items-center gap-4 mb-5"><p role="status" className="text-sm text-emerald-glow">{message}</p>{removed && <button disabled={busy} onClick={undoDelete} className="text-sm underline text-emerald-glow">Undo</button>}</div>
          {open && <section id="add-resource" className="rounded-2xl border bg-surface p-6 mb-10">
            <div className="flex flex-wrap justify-between items-center gap-3 mb-2"><h2 className="text-lg font-medium">Add a resource</h2><button type="button" disabled={busy} className="interactive text-sm text-emerald-glow" onClick={() => { setTitle(sample.title.arabic); setEnglishTitle(sample.title.english); setText(sampleText); setError(""); }}>Try a sample ↗</button></div>
            <p className="text-sm text-muted mb-6">Paste your Arabic text or try the sample lesson.</p>
            <form onSubmit={createResource} className="space-y-5">
              <div><label htmlFor="resource-title" className="block text-sm mb-2">Resource title</label><input id="resource-title" dir="auto" required maxLength={160} value={title} onChange={e => setTitle(e.target.value)} disabled={busy} placeholder="Give your resource a name" className="w-full rounded-xl border bg-background px-4 py-3" /></div>
              <div><label htmlFor="resource-english-title" className="block text-sm mb-2">English title (optional)</label><input id="resource-english-title" maxLength={160} value={englishTitle} onChange={e => setEnglishTitle(e.target.value)} disabled={busy} placeholder="English translation of the title" className="w-full rounded-xl border bg-background px-4 py-3" /></div>
              <div><label htmlFor="resource-text" className="block text-sm mb-2">Arabic text</label><textarea id="resource-text" dir="rtl" lang="ar" required maxLength={30000} value={text} onChange={e => setText(e.target.value)} disabled={busy} placeholder="الصق النص العربي هنا…" className="font-arabic w-full min-h-48 rounded-xl border bg-background p-4 text-2xl leading-loose" /><p className="text-xs text-muted mt-2">Separate sentences with punctuation or a new line.</p></div>
              {error && <p role="alert" className="text-sm text-danger">{error}</p>}
              <button disabled={busy} className="interactive rounded-xl bg-emerald-glow text-background px-5 py-3 text-sm font-semibold disabled:opacity-60" type="submit">{busy ? "Preparing your lesson…" : "Create lesson"}</button>
              {busy && <p role="status" className="text-sm text-muted animate-pulse">Organising your passage into sentences…</p>}
            </form>
          </section>}
          <div className="flex items-center justify-between mb-4"><h2 className="font-medium">Your resources</h2><span className="text-xs text-muted">{(sampleHidden ? 0 : 1) + resources.length} resources</span></div>
          {!ready ? <p className="text-muted text-sm">Loading your resources…</p> : <div className="grid gap-4 sm:grid-cols-2">
            {!sampleHidden && <article className="resource-card rounded-2xl border bg-surface p-6">
            <Link href={`/study/${sample.id}`} className="block">
              <span className="text-xs text-emerald-glow">Guided lesson · Audio included</span>
              <h3 dir="rtl" lang="ar" className="font-arabic text-3xl leading-relaxed mt-5 mb-1">{sample.title.arabic}</h3><p className="text-sm text-muted mb-6">{sample.title.english}</p>
              <p className="text-xs text-muted mb-3">4 sentences · {studied}/4 studied</p><div className="h-1 rounded-full bg-hairline overflow-hidden mb-5"><div className="h-full bg-emerald-glow" style={{ width: `${studied / 4 * 100}%` }} /></div>
              <span className="text-sm text-emerald-glow">{studied ? "Continue studying" : "Start studying"} →</span>
            </Link>
            <button disabled={busy} onClick={() => deleteResource()} aria-label={`Delete ${sample.title.english}`} className="interactive mt-5 text-xs text-muted hover:text-danger">Delete resource</button>
            </article>}
            {resources.map(r => <article key={r.id} className="resource-card rounded-2xl border bg-surface p-6 flex flex-col">
              <span className="text-xs text-emerald-glow">{r.sample ? "Guided lesson · Audio included" : "Guided lesson"}</span>
              <h3 dir="auto" className="font-arabic text-3xl leading-relaxed mt-5 mb-1 break-words">{r.title}</h3><p className="text-sm text-muted mb-6">{r.sample ? sample.title.english : r.englishTitle || "Custom lesson"}</p>
              <p className="text-xs text-muted mt-auto mb-3">{r.sample ? sample.sentences.length : r.sentences.length} sentences · {r.sample ? studied : 0}/{r.sample ? sample.sentences.length : r.sentences.length} studied</p><div className="h-1 rounded-full bg-hairline overflow-hidden mb-5"><div className="h-full bg-emerald-glow" style={{ width: `${r.sample ? studied / sample.sentences.length * 100 : 0}%` }} /></div>
              {r.sample ? <Link href={`/study/${sample.id}`} className="text-sm text-emerald-glow">Start studying →</Link> : <button onClick={() => setPreview(r)} className="text-sm text-emerald-glow text-left">Open lesson →</button>}
              <button disabled={busy} onClick={() => deleteResource(r.id)} aria-label={`Delete ${r.title}`} className="interactive mt-5 text-xs text-muted hover:text-danger text-left">Delete resource</button>
            </article>)}
          </div>}
          {ready && sampleHidden && resources.length === 0 && <p className="text-sm text-muted rounded-2xl border p-6">No resources yet. Add a passage or try the sample above.</p>}
          {preview && <section className="rounded-2xl border bg-surface p-6 mt-8" aria-label="Sentence preview"><div className="flex items-center justify-between gap-4 mb-4"><h2 className="text-lg" dir="auto">{preview.title}</h2><button className="text-sm text-muted interactive" onClick={() => setPreview(null)}>Close preview</button></div><p className="text-sm text-muted mb-6">Sentence preview · Audio, translations and word glosses are available in the prepared sample lesson.</p><ol className="divide-y">{preview.sentences.map((s, i) => <li key={i} className="py-4"><span className="text-xs text-muted">Sentence {i + 1}</span><p dir="rtl" lang="ar" className="font-arabic text-2xl leading-loose mt-2">{s}</p></li>)}</ol></section>}
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
