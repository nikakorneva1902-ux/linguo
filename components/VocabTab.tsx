"use client";

import { useState } from "react";
import type { VocabItem } from "@/lib/types";
import { useStore } from "@/lib/store";
import { speak } from "@/lib/speak";

function SpeakBtn({ text }: { text: string }) {
  const [on, setOn] = useState(false);
  return (
    <button className={`spk ${on ? "speaking" : ""}`} onClick={() => speak(text, setOn)} aria-label="Прослухати">
      🔊
    </button>
  );
}

function Flashcards({ vocab, onClose }: { vocab: VocabItem[]; onClose: () => void }) {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [spk, setSpk] = useState(false);
  const c = vocab[i];

  if (i >= vocab.length) {
    return (
      <div className="center-col">
        <div style={{ fontSize: "3rem" }}>🃏</div>
        <h3>Готово!</h3>
        <p style={{ color: "var(--muted)" }}>Ти переглянув усі {vocab.length} карток.</p>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-ghost" onClick={() => { setI(0); setFlipped(false); }}>↻ Ще раз</button>
          <button className="btn btn-primary" onClick={onClose}>До словника</button>
        </div>
      </div>
    );
  }
  return (
    <div>
      <div className="fc-controls">
        <span className="fc-counter">Картка {i + 1} з {vocab.length}</span>
      </div>
      <div className="flashcard-container" onClick={() => setFlipped((f) => !f)}>
        <div className={`flashcard ${flipped ? "flipped" : ""}`}>
          <div className="flashcard-face flashcard-front">
            <button className="fc-speak-btn" onClick={(e) => { e.stopPropagation(); speak(c.word, setSpk); }} style={spk ? { background: "rgba(255,255,255,.4)" } : {}}>🔊</button>
            <div className="flashcard-word">{c.word}</div>
            {c.transcription && <div className="flashcard-transcription">{c.transcription}</div>}
            {c.pos && <div className="flashcard-pos">{c.pos}</div>}
          </div>
          <div className="flashcard-face flashcard-back">
            <div className="flashcard-translation">{c.translation}</div>
            {c.example && <div className="flashcard-example">“{c.example}”</div>}
          </div>
        </div>
      </div>
      <div className="fc-controls">
        <button className="btn btn-ghost" disabled={i === 0} onClick={() => { setI(i - 1); setFlipped(false); }}>←</button>
        <button className="btn btn-ghost" onClick={() => setFlipped((f) => !f)}>↻ Перевернути</button>
        <button className="btn btn-primary" onClick={() => { setI(i + 1); setFlipped(false); }}>Далі →</button>
      </div>
    </div>
  );
}

export default function VocabTab({ vocab }: { vocab: VocabItem[] }) {
  const store = useStore();
  const [mode, setMode] = useState<"list" | "cards">("list");

  if (mode === "cards") {
    return (
      <div className="card">
        <Flashcards vocab={vocab} onClose={() => setMode("list")} />
      </div>
    );
  }

  return (
    <div className="card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <h3 style={{ fontSize: "1rem" }}>📖 Словник ({vocab.length} слів)</h3>
        <button className="btn btn-primary btn-sm" onClick={() => setMode("cards")}>🃏 Флешкартки</button>
      </div>
      <p style={{ color: "var(--muted)", fontSize: ".85rem", marginBottom: 10 }}>
        Натисни 🔊 щоб почути вимову. Познач слова як вивчені.
      </p>
      {vocab.map((v) => {
        const st = store.vocabState(v.id);
        return (
          <div className="vocab-item" key={v.id}>
            <SpeakBtn text={v.word} />
            <div className="vw">
              <div className="w">
                {v.word}
                {v.pos && <span className="pos">{v.pos}</span>}
                {v.translation && <span className="tr">{v.translation}</span>}
              </div>
              {v.transcription && <div className="ts">{v.transcription}</div>}
              {v.example && <div className="ex">“{v.example}”</div>}
            </div>
            <div className="vmark">
              <button className={st === "learning" ? "on-learn" : ""} title="Вивчаю"
                onClick={() => store.setVocabState(v.id, st === "learning" ? null : "learning")}>📖</button>
              <button className={st === "known" ? "on-known" : ""} title="Знаю"
                onClick={() => store.setVocabState(v.id, st === "known" ? null : "known")}>✓</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
