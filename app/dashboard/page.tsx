"use client";

import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { UNITS } from "@/lib/content";

function shade(hex: string, pct: number) {
  const n = parseInt(hex.replace("#", ""), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  r = Math.max(0, Math.min(255, r + (r * pct) / 100));
  g = Math.max(0, Math.min(255, g + (g * pct) / 100));
  b = Math.max(0, Math.min(255, b + (b * pct) / 100));
  return `#${(((1 << 24) + (r << 16) + (g << 8) + (b | 0)) | 0).toString(16).slice(1)}`;
}

export default function DashboardPage() {
  const store = useStore();
  const router = useRouter();
  const s = store.stats();

  return (
    <div className="page">
      <div className="hero">
        <h2>Привіт, {store.user?.name}! 👋</h2>
        <p>Продовжуй вивчати англійську за курсом Focus 2 (B1). Обери юніт і починай урок.</p>
      </div>

      <div className="stat-grid">
        <div className="stat-card"><div className="stat-value">{s.lessonsDone}<span style={{ fontSize: "1rem", color: "var(--muted)" }}>/{s.lessonsTotal}</span></div><div className="stat-label">Уроків пройдено</div></div>
        <div className="stat-card"><div className="stat-value">{s.vocabKnown}</div><div className="stat-label">Слів вивчено</div></div>
        <div className="stat-card"><div className="stat-value">{s.avgPct}%</div><div className="stat-label">Середній бал</div></div>
        <div className="stat-card"><div className="stat-value">{s.streak}</div><div className="stat-label">Днів поспіль</div></div>
      </div>

      <div className="section-head">📚 Юніти курсу</div>
      <div className="card-grid">
        {UNITS.map((u) => {
          const p = store.unitProgress(u.id);
          const locked = !store.isUnitUnlocked(u.id);
          return (
            <button
              key={u.id}
              className={`unit-card ${locked ? "locked" : ""}`}
              onClick={() => !locked && router.push(`/units/${u.id}`)}
              style={locked ? { background: "linear-gradient(135deg,#f1f5f9,#e2e8f0)" } : {}}
            >
              <span className="unit-icon">{locked ? "🔒" : u.icon}</span>
              <div className="unit-num">UNIT {u.number}</div>
              <h3>{u.title}</h3>
              <p>{u.theme}</p>
              {locked ? (
                <div className="lock-note">🔒 Заверши Unit {u.number - 1}, щоб відкрити</div>
              ) : (
                <>
                  <div className="unit-progress">
                    <div className="unit-progress-fill" style={{ width: `${p.pct}%`, background: `linear-gradient(90deg, ${u.color}, ${shade(u.color, 20)})` }} />
                  </div>
                  <div className="unit-progress-text">{p.done}/{p.total} уроків · {p.pct}%</div>
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
