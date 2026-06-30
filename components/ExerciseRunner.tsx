"use client";

import { useMemo, useState } from "react";
import type { Exercise } from "@/lib/types";
import { norm, shuffle } from "@/lib/exercises";

interface Props {
  exercises: Exercise[];
  onDone?: (r: { score: number; total: number; pct: number }) => void;
  doneLabel?: string;
}

export default function ExerciseRunner({ exercises, onDone, doneLabel = "Завершити ✓" }: Props) {
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [scored, setScored] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [runId, setRunId] = useState(0);

  const ex = exercises[i];
  const isLast = i >= exercises.length - 1;

  function award(correct: boolean, isScored: boolean) {
    if (isScored) {
      setScored((s) => s + 1);
      if (correct) setScore((s) => s + 1);
    }
    setAnswered(true);
  }
  function next() {
    setAnswered(false);
    setI((x) => x + 1);
  }
  function restart() {
    setI(0); setScore(0); setScored(0); setAnswered(false); setRunId((r) => r + 1);
  }

  if (i >= exercises.length) {
    const pct = scored ? Math.round((score / scored) * 100) : 100;
    const em = pct >= 90 ? "🏆" : pct >= 70 ? "🎉" : pct >= 50 ? "👍" : "💪";
    const msg = pct >= 90 ? "Чудово!" : pct >= 70 ? "Гарна робота!" : pct >= 50 ? "Непогано!" : "Тренуйся ще!";
    return (
      <div className="quiz-score">
        <div style={{ fontSize: "3rem" }}>{em}</div>
        <div className="score-big">{pct}%</div>
        <div className="score-msg">{msg}</div>
        <div className="score-sub">Правильних: {score} з {scored}</div>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 20 }}>
          <button className="btn btn-ghost" onClick={restart}>↻ Ще раз</button>
          {onDone && (
            <button className="btn btn-primary" onClick={() => onDone({ score, total: scored, pct })}>
              {doneLabel}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div key={runId}>
      <div className="quiz-progress-bar">
        <div className="quiz-progress-fill" style={{ width: `${(i / exercises.length) * 100}%` }} />
      </div>
      <div style={{ fontSize: ".8rem", color: "var(--muted)", marginBottom: 12 }}>
        {i + 1} / {exercises.length} · ✅ {score}
      </div>

      <ExerciseItem
        key={`${ex.id}-${runId}`}
        ex={ex}
        answered={answered}
        onAward={award}
      />

      {answered && (
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 18 }}>
          <button className="btn btn-primary" onClick={next}>
            {isLast ? "Завершити →" : "Далі →"}
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------- single exercise renderer ---------- */
function ExerciseItem({
  ex,
  answered,
  onAward,
}: {
  ex: Exercise;
  answered: boolean;
  onAward: (correct: boolean, scored: boolean) => void;
}) {
  switch (ex.type) {
    case "mcq": return <MCQ ex={ex} answered={answered} onAward={onAward} />;
    case "truefalse": return <TF ex={ex} answered={answered} onAward={onAward} />;
    case "gap": return <Gap ex={ex} answered={answered} onAward={onAward} />;
    case "match": return <Match ex={ex} onAward={onAward} />;
    case "order": return <Order ex={ex} answered={answered} onAward={onAward} />;
    case "speaking": return <SelfMarked ex={ex} onAward={onAward} kind="speaking" />;
    case "writing": return <SelfMarked ex={ex} onAward={onAward} kind="writing" />;
    default: return null;
  }
}

function Feedback({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return <div className={`quiz-feedback ${ok ? "correct" : "wrong"}`}>{children}</div>;
}

function MCQ({ ex, answered, onAward }: { ex: Extract<Exercise, { type: "mcq" }>; answered: boolean; onAward: (c: boolean, s: boolean) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const ok = picked === ex.answer;
  return (
    <div>
      <div className="quiz-question">{ex.prompt}</div>
      <div className="quiz-options">
        {ex.options.map((o, k) => {
          let cls = "quiz-option";
          if (answered) {
            cls += " disabled";
            if (k === ex.answer) cls += " correct";
            else if (k === picked) cls += " wrong";
          }
          return (
            <button
              key={k}
              className={cls}
              disabled={answered}
              onClick={() => {
                if (answered) return;
                setPicked(k);
                onAward(k === ex.answer, true);
              }}
            >
              <span className="quiz-key">{String.fromCharCode(65 + k)}</span>
              <span>{o}</span>
            </button>
          );
        })}
      </div>
      {answered && (
        <Feedback ok={ok}>
          {ok ? "✅ Правильно!" : `❌ Правильна відповідь: ${ex.options[ex.answer]}`}
          {ex.explain ? ` — ${ex.explain}` : ""}
        </Feedback>
      )}
    </div>
  );
}

function TF({ ex, answered, onAward }: { ex: Extract<Exercise, { type: "truefalse" }>; answered: boolean; onAward: (c: boolean, s: boolean) => void }) {
  const [picked, setPicked] = useState<boolean | null>(null);
  const ok = picked === ex.answer;
  return (
    <div>
      <div className="quiz-question">{ex.prompt}</div>
      <div className="tf-row">
        {[true, false].map((v) => {
          let cls = "tf-btn";
          if (answered) {
            if (v === ex.answer) cls += " correct";
            else if (v === picked) cls += " wrong";
          }
          return (
            <button key={String(v)} className={cls} disabled={answered}
              onClick={() => { if (answered) return; setPicked(v); onAward(v === ex.answer, true); }}>
              {v ? "✔ True" : "✘ False"}
            </button>
          );
        })}
      </div>
      {answered && (
        <Feedback ok={ok}>
          {ok ? "✅ Правильно!" : `❌ Правильна відповідь: ${ex.answer ? "True" : "False"}`}
          {ex.explain ? ` — ${ex.explain}` : ""}
        </Feedback>
      )}
    </div>
  );
}

function Gap({ ex, answered, onAward }: { ex: Extract<Exercise, { type: "gap" }>; answered: boolean; onAward: (c: boolean, s: boolean) => void }) {
  const [val, setVal] = useState("");
  const [ok, setOk] = useState(false);
  const check = () => {
    if (answered) return;
    const accepts = [ex.answer, ...(ex.accept || [])].map(norm);
    const correct = accepts.includes(norm(val)) && norm(val) !== "";
    setOk(correct);
    onAward(correct, true);
  };
  return (
    <div>
      <div className="pr-prompt">
        {ex.title && <span className="q-sub">{ex.title}</span>}
        <span>
          {ex.before ?? ex.prompt}{" "}
          <input
            className={`gap-input ${answered ? (ok ? "correct" : "wrong") : ""}`}
            value={val}
            disabled={answered}
            placeholder="…"
            onChange={(e) => setVal(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") check(); }}
            style={{ display: "inline-block", width: 180 }}
          />{" "}
          {ex.after}
        </span>
      </div>
      {ex.bank && ex.bank.length > 0 && !answered && (
        <div className="dd-bank">
          {ex.bank.map((w, k) => (
            <button key={k} className="dd-chip" onClick={() => setVal(w)}>{w}</button>
          ))}
        </div>
      )}
      {!answered && (
        <div style={{ marginTop: 14 }}>
          <button className="btn btn-primary" onClick={check}>Перевірити</button>
        </div>
      )}
      {answered && (
        <Feedback ok={ok}>
          {ok ? "✅ Правильно!" : `❌ Правильна відповідь: ${ex.answer}`}
          {ex.explain ? ` — ${ex.explain}` : ""}
        </Feedback>
      )}
    </div>
  );
}

function Match({ ex, onAward }: { ex: Extract<Exercise, { type: "match" }>; onAward: (c: boolean, s: boolean) => void }) {
  const left = useMemo(() => ex.pairs.map((p, k) => ({ t: p[0], k })), [ex]);
  const right = useMemo(() => shuffle(ex.pairs.map((p, k) => ({ t: p[1], k }))), [ex]);
  const [sel, setSel] = useState<{ side: "L" | "R"; k: number } | null>(null);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);

  function clickItem(side: "L" | "R", k: number) {
    if (matched.has(k)) return;
    if (!sel) { setSel({ side, k }); return; }
    if (sel.side === side) { setSel({ side, k }); return; }
    if (sel.k === k) {
      const nm = new Set(matched); nm.add(k); setMatched(nm); setSel(null);
      if (nm.size === ex.pairs.length) onAward(true, true);
    } else {
      setWrongFlash(`${side}${k}-${sel.side}${sel.k}`);
      setTimeout(() => setWrongFlash(null), 500);
      setSel(null);
    }
  }
  const cls = (side: "L" | "R", k: number) => {
    let c = "match-chip";
    if (matched.has(k)) c += " matched";
    else if (sel && sel.side === side && sel.k === k) c += " selected";
    if (wrongFlash && wrongFlash.includes(`${side}${k}`)) c += " wrong-fl";
    return c;
  };
  return (
    <div>
      <div className="pr-prompt">{ex.prompt || "З'єднай пари"}</div>
      <div className="match-grid">
        <div className="match-col">
          {left.map((x) => (
            <button key={x.k} className={cls("L", x.k)} onClick={() => clickItem("L", x.k)}>{x.t}</button>
          ))}
        </div>
        <div className="match-col">
          {right.map((x) => (
            <button key={x.k} className={cls("R", x.k)} onClick={() => clickItem("R", x.k)}>{x.t}</button>
          ))}
        </div>
      </div>
      {matched.size === ex.pairs.length && <Feedback ok>✅ Всі пари знайдено!</Feedback>}
    </div>
  );
}

function Order({ ex, answered, onAward }: { ex: Extract<Exercise, { type: "order" }>; answered: boolean; onAward: (c: boolean, s: boolean) => void }) {
  const bank = useMemo(() => shuffle(ex.words.map((w, k) => ({ w, k }))), [ex]);
  const [built, setBuilt] = useState<number[]>([]);
  const [ok, setOk] = useState(false);
  const used = new Set(built);
  const check = () => {
    if (answered) return;
    const correct = norm(built.map((k) => bank[k].w).join(" ")) === norm(ex.answer.join(" "));
    setOk(correct);
    onAward(correct, true);
  };
  return (
    <div>
      <div className="pr-prompt">{ex.prompt || "Постав слова у правильному порядку"}</div>
      <div className="order-built">{built.map((k) => bank[k].w).join(" ")}</div>
      <div className="dd-bank">
        {bank.map((c, idx) => (
          <button key={idx} className="dd-chip" style={used.has(idx) ? { opacity: 0.3, pointerEvents: "none" } : {}}
            onClick={() => setBuilt((b) => [...b, idx])}>{c.w}</button>
        ))}
      </div>
      {!answered && (
        <div style={{ marginTop: 14, display: "flex", gap: 10 }}>
          <button className="btn btn-ghost" onClick={() => setBuilt([])}>↺ Скинути</button>
          <button className="btn btn-primary" onClick={check}>Перевірити</button>
        </div>
      )}
      {answered && (
        <Feedback ok={ok}>
          {ok ? "✅ Правильно!" : `❌ Правильний порядок: ${ex.answer.join(" ")}`}
        </Feedback>
      )}
    </div>
  );
}

function SelfMarked({ ex, onAward, kind }: { ex: Extract<Exercise, { type: "speaking" | "writing" }>; onAward: (c: boolean, s: boolean) => void; kind: "speaking" | "writing" }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div className="pr-prompt">
        {kind === "speaking" ? "🗣 Speaking" : "✍️ Writing"}
        <span className="q-sub">{ex.prompt}</span>
      </div>
      {ex.type === "speaking" && ex.ideas && (
        <ul style={{ listStyle: "none", color: "#475569", marginBottom: 10 }}>
          {ex.ideas.map((idea, k) => <li key={k} style={{ padding: "5px 0" }}>💬 {idea}</li>)}
        </ul>
      )}
      {ex.type === "writing" && (
        <>
          <textarea className="gap-input" style={{ width: "100%", maxWidth: "100%", minHeight: 120 }} placeholder="Напиши свою відповідь тут…" />
          {ex.model && (
            <details className="model-answer" style={{ marginTop: 10 }} open={open} onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
              <summary>Показати зразок відповіді</summary>
              <div className="ans">{ex.model}</div>
            </details>
          )}
        </>
      )}
      <div style={{ marginTop: 14 }}>
        <button className="btn btn-primary" onClick={() => onAward(true, false)}>Готово ✓</button>
      </div>
    </div>
  );
}
