"use client";

import { use, useRef } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { PassageAudioPlayer, PassageAudioHandle } from "@/components/PassageAudioPlayer";
import { SentenceQuickSelect } from "@/components/SentenceQuickSelect";
import { getLesson } from "@/data/lessons";
import { markStudiedToday } from "@/lib/storage";

export default function ListenPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = use(params);
  const lesson = getLesson(lessonId);
  const audioRef = useRef<PassageAudioHandle>(null);

  if (!lesson) return null;

  const items = [
    { key: "full", src: lesson.audio.fullPassage, label: "Full passage" },
    ...lesson.sentences.map((s) => ({ key: s.id, src: s.audio.full, label: `Sentence ${s.order}` })),
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 px-6 pb-28 pt-8 sm:px-10">
        <div className="mx-auto max-w-xl">
          <Link href="/listen" className="interactive text-sm text-muted inline-block mb-8">← Your listening library</Link>
          <div className="rounded-2xl border bg-surface p-6 sm:p-8 flex flex-col items-center gap-10">
        <div className="text-center">
          <p className="font-arabic text-3xl mb-1">{lesson.title.arabic}</p>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            {lesson.title.english}
          </p>
        </div>

        <div onClick={() => markStudiedToday()}>
          <PassageAudioPlayer ref={audioRef} items={items} />
        </div>

        <SentenceQuickSelect audioRef={audioRef} sentences={lesson.sentences} />
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
