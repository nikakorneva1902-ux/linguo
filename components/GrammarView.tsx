"use client";

import type { Grammar } from "@/lib/types";

export default function GrammarView({ grammar }: { grammar: Grammar }) {
  return (
    <div className="grammar-card">
      <div className="grammar-title">📐 {grammar.title || "Граматика"}</div>
      {grammar.sections.map((s, i) => (
        <div key={i} style={{ marginTop: i ? 18 : 8 }}>
          {s.subtitle && <h4 style={{ color: "var(--primary)", fontSize: ".95rem", marginBottom: 4 }}>{s.subtitle}</h4>}
          {s.rule && <div className="grammar-rule">{s.rule}</div>}
          {s.formula && <div className="grammar-formula">{s.formula}</div>}
          {s.examples && s.examples.length > 0 && (
            <div style={{ marginTop: 8 }}>
              {s.examples.map((e, k) => (
                <div className="grammar-example" key={k}>
                  <span className="bullet">›</span>
                  <span>{e}</span>
                </div>
              ))}
            </div>
          )}
          {s.table && s.table.length > 0 && (
            <table className="grammar-table">
              <thead>
                <tr>{s.table[0].map((h, k) => <th key={k}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {s.table.slice(1).map((row, r) => (
                  <tr key={r}>{row.map((c, k) => <td key={k}>{c}</td>)}</tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ))}
    </div>
  );
}
