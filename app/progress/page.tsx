"use client";

import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { UNITS } from "@/lib/content";

export default function ProgressPage() {
  const store = useStore();
  const router = useRouter();
  const s = store.stats();

  return (
    <div className="page">
      <div className="section-head">📊 Мій прогрес</div>
      <div className="stat-grid">
        <div className="stat-card"><div className="stat-value">{s.lessonsDone}/{s.lessonsTotal}</div><div className="stat-label">Уроків пройдено</div></div>
        <div className="stat-card"><div className="stat-value">{s.vocabKnown}</div><div className="stat-label">Слів вивчено</div></div>
        <div className="stat-card"><div className="stat-value">{s.avgPct}%</div><div className="stat-label">Середній бал</div></div>
        <div className="stat-card"><div className="stat-value">{s.streak}</div><div className="stat-label">Днів поспіль</div></div>
      </div>

      <div className="section-head">За юнітами</div>
      {UNITS.map((u) => {
        const p = store.unitProgress(u.id);
        const locked = !store.isUnitUnlocked(u.id);
        return (
          <button key={u.id} className="lesson-row" onClick={() => !locked && router.push(`/units/${u.id}`)}>
            <span className="lesson-code" style={{ background: locked ? "#cbd5e1" : u.color }}>{locked ? "🔒" : u.number}</span>
            <span className="lesson-info">
              <span className="ll" style={{ display: "block" }}>{u.title}</span>
              <span className="lo">{u.theme}</span>
            </span>
            <span style={{ minWidth: 130 }}>
              <span className="unit-progress"><span className="unit-progress-fill" style={{ width: `${p.pct}%` }} /></span>
              <span style={{ fontSize: ".75rem", color: "var(--muted)" }}>{p.done}/{p.total} · {p.pct}%</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
