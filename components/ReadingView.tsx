"use client";

import type { Reading } from "@/lib/types";

export default function ReadingView({ reading }: { reading: Reading }) {
  // Fill [1]..[n] markers with the gap answers, rendered as highlighted words.
  const parts: React.ReactNode[] = [];
  if (reading.gaps && reading.gaps.length) {
    let last = 0;
    const re = /\[(\d+)\]/g;
    let m: RegExpExecArray | null;
    let gi = 0;
    while ((m = re.exec(reading.text)) !== null) {
      parts.push(reading.text.slice(last, m.index));
      const g = reading.gaps[gi++];
      parts.push(<span className="gap" key={m.index}>{g ? g.answer : "___"}</span>);
      last = m.index + m[0].length;
    }
    parts.push(reading.text.slice(last));
  } else {
    parts.push(reading.text);
  }

  return (
    <div className="card">
      <h3 style={{ fontSize: "1.05rem", marginBottom: 6 }}>📄 {reading.title || "Текст для читання"}</h3>
      {reading.intro && <p style={{ color: "var(--muted)", fontSize: ".85rem", marginBottom: 12 }}>{reading.intro}</p>}
      <div className="reading-text">{parts}</div>
    </div>
  );
}
