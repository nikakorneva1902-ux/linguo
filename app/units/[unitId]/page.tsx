"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { getUnit } from "@/lib/content";

const TYPE_LABEL: Record<string, string> = {
  vocabulary: "Vocabulary", grammar: "Grammar", listening: "Listening",
  reading: "Reading", useofenglish: "Use of English", writing: "Writing",
  speaking: "Speaking", review: "Review",
};
const TYPE_COLOR: Record<string, string> = {
  vocabulary: "#6366f1", grammar: "#0ea5e9", listening: "#8b5cf6", reading: "#f59e0b",
  useofenglish: "#14b8a6", writing: "#ec4899", speaking: "#ef4444", review: "#64748b",
};

function shade(hex: string, pct: number) {
  const n = parseInt(hex.replace("#", ""), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  r = Math.max(0, Math.min(255, r + (r * pct) / 100));
  g = Math.max(0, Math.min(255, g + (g * pct) / 100));
  b = Math.max(0, Math.min(255, b + (b * pct) / 100));
  return `#${(((1 << 24) + (r << 16) + (g << 8) + (b | 0)) | 0).toString(16).slice(1)}`;
}

export default function UnitPage() {
  const params = useParams<{ unitId: string }>();
  const unitId = Number(params.unitId);
  const store = useStore();
  const router = useRouter();
  const unit = getUnit(unitId);

  useEffect(() => {
    if (unit && !store.isUnitUnlocked(unitId)) router.replace("/dashboard");
  }, [unit, unitId, store, router]);

  if (!unit) return <div className="page">Юніт не знайдено.</div>;
  const p = store.unitProgress(unitId);

  return (
    <div className="page">
      <div className="crumb" style={{ marginBottom: 14 }}>
        <span onClick={() => router.push("/dashboard")}>Головна</span> › <b>Unit {unit.number}</b>
      </div>
      <div className="unit-header" style={{ background: `linear-gradient(135deg, ${unit.color}, ${shade(unit.color, -25)})` }}>
        <div className="un">UNIT {unit.number}</div>
        <h2>{unit.title}</h2>
        <p>{unit.theme}</p>
        {unit.grammarFocus && <span className="gf">📐 Граматика: {unit.grammarFocus}</span>}
        <span className="big-icon">{unit.icon}</span>
      </div>

      <div className="section-head">
        📝 Уроки <span style={{ fontWeight: 500, color: "var(--muted)", fontSize: ".9rem" }}>({p.done}/{p.total} пройдено)</span>
      </div>

      {unit.lessons.map((l) => {
        const st = store.lessonStatus(l.id);
        const cls = st?.status === "done" ? "done" : st ? "prog" : "todo";
        const ic = cls === "done" ? "✓" : cls === "prog" ? "•" : "";
        const color = TYPE_COLOR[l.type] || "#6366f1";
        return (
          <button key={l.id} className="lesson-row" onClick={() => router.push(`/units/${unitId}/lessons/${l.id}`)}>
            <span className="lesson-code" style={{ background: color }}>{l.code}</span>
            <span className="lesson-info">
              <span className="lt" style={{ color }}>{TYPE_LABEL[l.type]}</span>
              <span className="ll" style={{ display: "block" }}>{l.title}</span>
              <span className="lo">{l.objective}</span>
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {st?.bestPct ? <span style={{ fontSize: ".8rem", color: "var(--muted)" }}>{st.bestPct}%</span> : null}
              <span className={`chk ${cls}`}>{ic}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
