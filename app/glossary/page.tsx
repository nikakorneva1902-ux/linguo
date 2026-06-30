"use client";

import { useMemo, useState } from "react";
import { GLOSSARY } from "@/lib/content";
import { speak } from "@/lib/speak";

export default function GlossaryPage() {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const list = query
      ? GLOSSARY.filter((v) => (v.word + " " + (v.translation || "")).toLowerCase().includes(query))
      : GLOSSARY;
    return list.slice(0, 500);
  }, [q]);

  return (
    <div className="page">
      <div className="section-head">📖 Словник курсу ({GLOSSARY.length} слів)</div>
      <input
        className="search-input"
        placeholder="🔍 Пошук слова або перекладу…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <div className="glossary-grid">
        {filtered.map((v) => (
          <div key={v.id} className="card" style={{ marginBottom: 0, display: "flex", gap: 10, alignItems: "flex-start", padding: 14 }}>
            <button className="spk" onClick={() => speak(v.word)}>🔊</button>
            <div className="vw" style={{ flex: 1 }}>
              <div className="w">{v.word}{v.pos && <span className="pos">{v.pos}</span>}</div>
              {v.transcription && <div className="ts">{v.transcription}</div>}
              <div className="tr" style={{ marginLeft: 0 }}>{v.translation}</div>
            </div>
            <span className="unit-badge" style={{ background: v.unitColor, color: "#fff", margin: 0 }}>{v.unitNumber}</span>
          </div>
        ))}
        {filtered.length === 0 && <p style={{ color: "var(--muted)" }}>Нічого не знайдено.</p>}
      </div>
    </div>
  );
}
