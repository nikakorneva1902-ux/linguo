// Loads units.json and normalizes it into the typed model with stable IDs.
// Stable IDs (lesson "u1_1_1", vocab "v_u1_1_1_3") keep localStorage progress
// keys consistent across reloads.

import raw from "./units.json";
import type { Unit, Lesson, Exercise, VocabItem, LessonType } from "./types";

function buildUnits(): Unit[] {
  const units: Unit[] = (raw as any[])
    .slice()
    .sort((a, b) => a.number - b.number)
    .map((u) => {
      const lessons: Lesson[] = (u.lessons || []).map((l: any, li: number) => {
        const code: string = l.code || `${u.number}.${li + 1}`;
        const lessonId = `u${u.number}_${code.replace(".", "_")}`;
        const vocab: VocabItem[] = (l.vocab || []).map((v: any, vi: number) => ({
          id: `${lessonId}_v${vi}`,
          word: v.word,
          pos: v.pos,
          transcription: v.transcription,
          translation: v.translation,
          example: v.example,
        }));
        const exercises: Exercise[] = (l.exercises || []).map(
          (e: any, ei: number) => ({ ...e, id: `${lessonId}_e${ei}` })
        );
        return {
          id: lessonId,
          unitId: u.id,
          unitNumber: u.number,
          code,
          order: li + 1,
          type: (l.type || "vocabulary") as LessonType,
          title: l.title || "",
          objective: l.objective || "",
          pageRef: l.pageRef || "",
          intro: l.intro || "",
          vocab,
          grammar: l.grammar || null,
          reading: l.reading || null,
          exercises,
        } satisfies Lesson;
      });
      return {
        id: u.id,
        number: u.number,
        slug: u.slug,
        title: u.title,
        theme: u.theme || "",
        description: u.description || "",
        grammarFocus: u.grammarFocus || "",
        color: u.color || "#4F46E5",
        icon: u.icon || "📘",
        lessons,
      } satisfies Unit;
    });
  return units;
}

export const UNITS: Unit[] = buildUnits();

export const ALL_LESSONS: Lesson[] = UNITS.flatMap((u) => u.lessons);

export function getUnit(unitId: number): Unit | undefined {
  return UNITS.find((u) => u.id === unitId);
}

export function getLesson(lessonId: string): Lesson | undefined {
  return ALL_LESSONS.find((l) => l.id === lessonId);
}

export function unitLessons(unitId: number): Lesson[] {
  return getUnit(unitId)?.lessons ?? [];
}

export function adjacentLessons(lessonId: string): {
  prev: Lesson | null;
  next: Lesson | null;
} {
  const lesson = getLesson(lessonId);
  if (!lesson) return { prev: null, next: null };
  const ls = unitLessons(lesson.unitId);
  const i = ls.findIndex((l) => l.id === lessonId);
  return {
    prev: i > 0 ? ls[i - 1] : null,
    next: i >= 0 && i < ls.length - 1 ? ls[i + 1] : null,
  };
}

export const TOTAL_LESSONS = ALL_LESSONS.length;
export const TOTAL_VOCAB = ALL_LESSONS.reduce((a, l) => a + l.vocab.length, 0);

// All vocab across the course (for the glossary), tagged with its unit.
export const GLOSSARY = UNITS.flatMap((u) =>
  u.lessons.flatMap((l) =>
    l.vocab.map((v) => ({ ...v, unitNumber: u.number, unitColor: u.color }))
  )
);
