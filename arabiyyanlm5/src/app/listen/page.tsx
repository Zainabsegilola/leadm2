import Link from "next/link";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { getAllLessons } from "@/data/lessons";

export default function ListeningLibrary() {
  const lessons = getAllLessons().filter(lesson => Boolean(lesson.audio.fullPassage));

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 px-6 pb-28 pt-8 sm:px-10">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs uppercase tracking-[0.2em] text-emerald-glow mb-3">Make Arabic familiar</p>
          <h1 className="text-3xl font-semibold mb-3">Listen</h1>
          <p className="text-muted text-sm leading-relaxed mb-10">Build familiarity through repeated listening.</p>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-medium">Your listening library</h2>
            <span className="text-xs text-muted">{lessons.length} {lessons.length === 1 ? "lesson" : "lessons"}</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {lessons.map(lesson => (
              <Link key={lesson.id} href={`/listen/${lesson.id}`} className="resource-card rounded-2xl border bg-surface p-6 block">
                <span className="text-xs text-emerald-glow">Audio included</span>
                <h3 dir="rtl" lang="ar" className="font-arabic text-3xl leading-relaxed mt-5 mb-1">{lesson.title.arabic}</h3>
                <p className="text-sm text-muted mb-6">{lesson.title.english}</p>
                <p className="text-xs text-muted mb-5">Full passage · {lesson.sentences.length} sentences</p>
                <span className="text-sm text-emerald-glow">Open lesson →</span>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
