"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Lesson } from "@/lib/types";
import { useStore } from "@/lib/store";
import { adjacentLessons } from "@/lib/content";
import { buildVocabCloze, lessonTabs } from "@/lib/exercises";
import VocabTab from "@/components/VocabTab";
import GrammarView from "@/components/GrammarView";
import ReadingView from "@/components/ReadingView";
import ExerciseRunner from "@/components/ExerciseRunner";

const TYPE_LABEL: Record<string, string> = {
  vocabulary: "Vocabulary", grammar: "Grammar", listening: "Listening",
  reading: "Reading", useofenglish: "Use of English", writing: "Writing",
  speaking: "Speaking", review: "Review",
};
const TYPE_COLOR: Record<string, string> = {
  vocabulary: "#6366f1", grammar: "#0ea5e9", listening: "#8b5cf6", reading: "#f59e0b",
  useofenglish: "#14b8a6", writing: "#ec4899", speaking: "#ef4444", review: "#64748b",
};

type TabKey = "vocab" | "grammar" | "reading" | "quiz" | "practice";

export default function LessonView({ lesson }: { lesson: Lesson }) {
  const store = useStore();
  const router = useRouter();
  const info = useMemo(() => lessonTabs(lesson), [lesson]);
  const cloze = useMemo(() => buildVocabCloze(lesson.vocab), [lesson]);
  const practiceItems = useMemo(() => [...info.practice, ...cloze], [info, cloze]);

  const tabs = useMemo(() => {
    const t: { key: TabKey; label: string }[] = [];
    if (info.hasVocab) t.push({ key: "vocab", label: "📖 Словник" });
    if (info.hasGrammar) t.push({ key: "grammar", label: "✏️ Граматика" });
    if (info.hasReading) t.push({ key: "reading", label: "📄 Текст" });
    if (info.quiz.length) t.push({ key: "quiz", label: "🎯 Тест" });
    if (practiceItems.length) t.push({ key: "practice", label: "✍️ Практика" });
    return t;
  }, [info, practiceItems]);

  const [tab, setTab] = useState<TabKey>(tabs[0]?.key ?? "vocab");
  const [toast, setToast] = useState<string | null>(null);

  // mark in-progress on open
  useEffect(() => {
    store.setLessonResult(lesson.id, { status: "in_progress" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id]);

  const { prev, next } = adjacentLessons(lesson.id);
  const color = TYPE_COLOR[lesson.type] || "#6366f1";
  const status = store.lessonStatus(lesson.id);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  }

  function complete(score?: number, total?: number) {
    store.setLessonResult(lesson.id, { status: "done", score, total });
    showToast("Урок завершено! ✓");
  }

  return (
    <div className="page">
      <div className="crumb" style={{ marginBottom: 14 }}>
        <span onClick={() => router.push(`/units/${lesson.unitId}`)}>Unit {lesson.unitNumber}</span> › <b>{lesson.code} {lesson.title}</b>
      </div>

      <div className="card" style={{ borderTop: `4px solid ${color}` }}>
        <span className="badge" style={{ background: color, color: "#fff", display: "inline-block", padding: "3px 12px", borderRadius: 20, fontSize: ".72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".05em" }}>
          {lesson.code} · {TYPE_LABEL[lesson.type]}
        </span>
        <h2 style={{ fontSize: "1.5rem", margin: "12px 0 6px" }}>{lesson.title}</h2>
        {lesson.objective && <p style={{ color: "var(--muted)" }}>🎯 {lesson.objective}</p>}
        {status?.status === "done" && (
          <p style={{ color: "var(--success)", fontWeight: 600, marginTop: 8 }}>
            ✓ Пройдено{status.bestPct ? ` · найкращий результат ${status.bestPct}%` : ""}
          </p>
        )}
      </div>

      {lesson.intro && <div className="card" style={{ color: "#475569" }}>{lesson.intro}</div>}

      {tabs.length > 0 && (
        <>
          <div className="tabs">
            {tabs.map((t) => (
              <button key={t.key} className={`tab ${tab === t.key ? "active" : ""}`} onClick={() => setTab(t.key)}>
                {t.label}
              </button>
            ))}
          </div>

          <div>
            {tab === "vocab" && info.hasVocab && <VocabTab vocab={lesson.vocab} />}
            {tab === "grammar" && lesson.grammar && <GrammarView grammar={lesson.grammar} />}
            {tab === "reading" && lesson.reading && <ReadingView reading={lesson.reading} />}
            {tab === "quiz" && (
              <div className="card">
                <h3 style={{ fontSize: "1rem", marginBottom: 16 }}>🎯 Тест</h3>
                <ExerciseRunner
                  exercises={info.quiz}
                  doneLabel="Завершити урок ✓"
                  onDone={(r) => complete(r.score, r.total)}
                />
              </div>
            )}
            {tab === "practice" && (
              <div className="card">
                <h3 style={{ fontSize: "1rem", marginBottom: 6 }}>✍️ Практика</h3>
                <p style={{ color: "var(--muted)", fontSize: ".85rem", marginBottom: 16 }}>
                  Вправи та лексичний тест із пропусками за цим уроком.
                </p>
                <ExerciseRunner
                  exercises={practiceItems}
                  doneLabel="Завершити урок ✓"
                  onDone={(r) => complete(r.score, r.total)}
                />
              </div>
            )}
          </div>
        </>
      )}

      <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
        <button className="btn btn-ghost" onClick={() => router.push(`/units/${lesson.unitId}`)}>← До юніту</button>
        {status?.status !== "done" && (
          <button className="btn btn-success" onClick={() => complete()}>✓ Позначити пройденим</button>
        )}
        <div style={{ flex: 1 }} />
        {prev && <button className="btn btn-ghost" onClick={() => router.push(`/units/${lesson.unitId}/lessons/${prev.id}`)}>← {prev.code}</button>}
        {next && <button className="btn btn-primary" onClick={() => router.push(`/units/${lesson.unitId}/lessons/${next.id}`)}>{next.code} →</button>}
      </div>

      {toast && <div className="toast show">{toast}</div>}
    </div>
  );
}
