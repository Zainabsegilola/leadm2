"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { Heatmap } from "@/components/Heatmap";
import { fiAlAsalShifa as lesson } from "@/data/lessons/fi-al-asal-shifa";
import { getLessonProgress } from "@/lib/storage";
import type { LessonProgress } from "@/lib/types";

export default function Home() {
  const [progress, setProgress] = useState<LessonProgress | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate saved browser progress after SSR
    setProgress(getLessonProgress(lesson.id, lesson.sentences.map(s => s.id)));
  }, []);

  const studied = lesson.sentences.filter(s => progress?.sentences[s.id]?.studied).length;
  const nextSentence = lesson.sentences.find(s => !progress?.sentences[s.id]?.studied);
  const href = studied === 0
    ? `/study/${lesson.id}/overview`
    : nextSentence
      ? `/study/${lesson.id}/sentence/${nextSentence.id}`
      : `/study/${lesson.id}/review`;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 px-6 pb-28 pt-10 sm:px-10">
        <div className="mx-auto max-w-xl">
          <p className="text-xs uppercase tracking-[0.2em] text-emerald-glow mb-3">A little Arabic, every day</p>
          <h1 className="text-3xl font-semibold leading-tight mb-3">Continue your Arabic journey</h1>
          <p className="text-sm text-muted leading-relaxed mb-10">One passage at a time. Build understanding that stays with you.</p>

          {progress ? <Link href={href} className="resource-card rounded-2xl border bg-surface p-6 sm:p-8 block">
            <span className="text-xs text-emerald-glow">{studied ? "Your current lesson" : "Your first lesson"}</span>
            <h2 lang="ar" dir="rtl" className="font-arabic text-3xl leading-relaxed mt-5 mb-2">{lesson.title.arabic}</h2>
            <p className="text-sm text-muted mb-7">{lesson.title.english}</p>
            <div className="flex justify-between gap-4 text-xs text-muted mb-3"><span>{studied} of {lesson.sentences.length} sentences studied</span><span>{Math.round(studied / lesson.sentences.length * 100)}%</span></div>
            <div className="h-1 rounded-full bg-hairline overflow-hidden mb-6" role="progressbar" aria-label="Sentences studied" aria-valuenow={studied} aria-valuemin={0} aria-valuemax={lesson.sentences.length}><div className="h-full bg-emerald-glow" style={{ width: `${studied / lesson.sentences.length * 100}%` }} /></div>
            <span className="text-sm text-emerald-glow">{studied === 0 ? "Start studying" : nextSentence ? "Continue studying" : "Review your lesson"} →</span>
          </Link> : <div className="rounded-2xl border bg-surface p-8 text-sm text-muted" role="status">Loading your progress…</div>}

          <section className="mt-12 text-center" aria-labelledby="consistency-heading">
            <h2 id="consistency-heading" className="text-sm font-medium mb-2">Your consistency</h2>
            <p className="text-xs text-muted mb-6">Every return is a step forward · Last 60 days</p>
            <Heatmap />
          </section>
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
