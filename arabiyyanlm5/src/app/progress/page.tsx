"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { loadState } from "@/lib/storage";

const milestones = [
  { count: 5, name: "First steps", x: 36, y: 100 },
  { count: 50, name: "Finding your rhythm", x: 65, y: 265 },
  { count: 100, name: "One hundred", x: 37, y: 430 },
  { count: 500, name: "New ground", x: 65, y: 595 },
  { count: 1000, name: "A thousand sentences", x: 36, y: 760 },
  { count: 10000, name: "Ten thousand", x: 62, y: 925 },
];

export default function ProgressPage() {
  const [count, setCount] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  useEffect(() => {
    const state = loadState();
    const studied = Object.values(state.lessons).reduce((total, lesson) => total + Object.values(lesson.sentences).filter(s => s.studied).length, 0);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate saved study progress after SSR
    setCount(studied);
  }, []);
  const current = count ?? 0;
  const next = milestones.find(m => m.count > current);
  const detail = milestones.find(m => m.count === selected);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 px-6 pt-8 pb-28 sm:px-10">
        <div className="mx-auto max-w-xl">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div><h1 className="text-3xl font-semibold mb-2">Progress</h1><p className="text-sm text-muted">Sentence milestones</p></div>
            <div className="text-right"><p className="text-3xl font-semibold text-emerald-glow">{count === null ? "—" : current.toLocaleString()}</p><p className="text-xs text-muted mt-1">sentences studied</p></div>
          </div>
          <div className="rounded-2xl border bg-surface p-5 mb-6">
            <div className="flex justify-between text-sm gap-4 mb-3"><span>{next ? `Next island: ${next.count.toLocaleString()} sentences` : "All islands reached"}</span><span className="text-emerald-glow">{next ? `${current} / ${next.count.toLocaleString()}` : "✓"}</span></div>
            <div className="h-2 rounded-full bg-hairline overflow-hidden"><div className="h-full rounded-full bg-emerald-glow" style={{ width: `${next ? Math.min(current / next.count * 100, 100) : 100}%` }} /></div>
          </div>
          <div className="relative rounded-[2rem] overflow-hidden border" style={{ height: 1060, background: "linear-gradient(180deg, #0b2225, #0a191d 55%, #101b20)" }} aria-label="Milestone islands">
            <svg viewBox="0 0 400 1060" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" aria-hidden="true">
              <path d="M144 100 C144 182 260 183 260 265 S148 348 148 430 S260 512 260 595 S144 678 144 760 S248 842 248 925" fill="none" stroke="#53777a" strokeWidth="3" strokeDasharray="5 10" opacity="0.65" />
              {[50, 220, 400, 600, 820, 1000].map((y, i) => <path key={y} d={`M${i % 2 ? 25 : 320} ${y} q12 -6 24 0 t24 0`} fill="none" stroke="#386064" strokeWidth="2" opacity="0.45" />)}
            </svg>
            {milestones.map((m, i) => {
              const reached = current >= m.count;
              const active = next?.count === m.count;
              return <div key={m.count} className="absolute flex flex-col items-center" style={{ left: `${m.x}%`, top: m.y - 63, transform: "translateX(-50%)", width: 170 }}>
                {active && <span className="absolute -top-6 text-[10px] uppercase tracking-widest text-emerald-glow">Next milestone</span>}
                <button onClick={() => setSelected(m.count)} aria-pressed={selected === m.count} aria-label={`${m.count.toLocaleString()} sentences: ${reached ? "reached" : active ? "next milestone" : "locked"}`} className="interactive relative w-32 h-28 flex items-center justify-center" style={{ filter: active ? "drop-shadow(0 0 18px #22a06b45)" : undefined }}>
                  <svg viewBox="0 0 140 120" className="absolute inset-0 w-full h-full" aria-hidden="true">
                    <ellipse cx="70" cy="93" rx="62" ry="18" fill="#17373b" />
                    <path d="M10 68 Q3 43 29 35 Q30 13 56 20 Q78 3 99 23 Q129 21 129 50 Q148 74 119 90 Q72 115 29 96 Q9 90 10 68" fill={reached ? "#237b52" : active ? "#205c45" : "#283e38"} stroke={active || reached ? "#3ecf8e" : "#4b6357"} strokeWidth="2" />
                    <path d="M23 78 Q70 102 119 75" fill="none" stroke={reached || active ? "#65ac71" : "#506553"} strokeWidth="5" opacity="0.5" />
                    <path d="M99 38v-20m0 0 16 5-16 6" fill={reached ? "#e2c778" : "none"} stroke={reached ? "#e2c778" : "#7b9180"} strokeWidth="2" />
                  </svg>
                  <span className="relative text-2xl font-semibold" style={{ color: reached || active ? "#e8f9ee" : "#91a599" }}>{reached ? "✓" : i === 0 ? "★" : "◇"}</span>
                </button>
                <span className="mt-1 text-base font-semibold" style={{ color: reached || active ? "var(--foreground)" : "#9aada5" }}>{m.count.toLocaleString()}</span>
                <span className="text-xs mt-1" style={{ color: "#96aaa3" }}>{m.name}</span>
              </div>;
            })}
          </div>
          {detail && <div role="status" className="rounded-2xl border bg-surface p-5 mt-5"><p className="font-medium mb-2">{detail.count.toLocaleString()} sentences · {current >= detail.count ? "Reached" : "Not reached yet"}</p><p className="text-sm text-muted">{current >= detail.count ? "Milestone complete." : `${(detail.count - current).toLocaleString()} more sentences to reach this island.`}</p></div>}
          <Link href="/study" className="interactive block text-center rounded-xl bg-emerald-glow text-background font-medium py-3 mt-6 text-sm">Continue studying →</Link>
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
