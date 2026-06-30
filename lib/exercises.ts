// Pure helpers for the exercise engine.

import type { Exercise, VocabItem, Lesson } from "./types";

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function norm(s: string): string {
  return (s || "")
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:'"`]/g, "")
    .replace(/\s+/g, " ");
}

/** Auto-generate a vocabulary cloze test from a lesson's word store:
 *  each item is the word's example sentence with the word blanked out,
 *  plus a shared word bank. */
export function buildVocabCloze(vocab: VocabItem[], max = 12): Extract<Exercise, { type: "gap" }>[] {
  const usable = vocab.filter(
    (v) => v.word && v.example && v.example.toLowerCase().includes(v.word.toLowerCase())
  );
  const picked = shuffle(usable).slice(0, max);
  const bank = shuffle(picked.map((v) => v.word));
  return picked.map((v, i) => {
    const ex = v.example as string;
    const w = v.word;
    const idx = ex.toLowerCase().indexOf(w.toLowerCase());
    return {
      id: `${v.id}_cloze${i}`,
      type: "gap" as const,
      title: "Заповни пропуск словом зі словника:",
      before: ex.slice(0, idx),
      after: ex.slice(idx + w.length),
      answer: ex.substr(idx, w.length),
      accept: [w, w.toLowerCase()],
      bank,
      explain: v.translation ? `«${v.translation}»` : "",
    };
  });
}

/** Which tabs a lesson should show, given its content. */
export interface LessonTabsInfo {
  hasVocab: boolean;
  hasGrammar: boolean;
  hasReading: boolean;
  quiz: Exercise[]; // mcq + truefalse
  practice: Exercise[]; // everything else (gap/match/order) + remaining
}

export function lessonTabs(lesson: Lesson): LessonTabsInfo {
  const quiz = lesson.exercises.filter((e) => e.type === "mcq" || e.type === "truefalse");
  const practice = lesson.exercises.filter(
    (e) => e.type === "gap" || e.type === "match" || e.type === "order"
  );
  return {
    hasVocab: lesson.vocab.length > 0,
    hasGrammar: !!lesson.grammar,
    hasReading: !!lesson.reading,
    quiz,
    practice,
  };
}
