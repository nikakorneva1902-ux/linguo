// Domain types for the Focus 2 content model.

export type LessonType =
  | "vocabulary"
  | "grammar"
  | "listening"
  | "reading"
  | "useofenglish"
  | "writing"
  | "speaking"
  | "review";

export interface VocabItem {
  id: string;
  word: string;
  pos?: string;
  transcription?: string;
  translation?: string;
  example?: string;
}

export interface GrammarSection {
  subtitle?: string;
  rule?: string;
  formula?: string;
  examples?: string[];
  table?: string[][] | null;
}

export interface Grammar {
  title?: string;
  sections: GrammarSection[];
}

export interface ReadingGap {
  answer: string;
  hint?: string;
}

export interface Reading {
  title?: string;
  intro?: string;
  text: string;
  gaps?: ReadingGap[];
}

export type Exercise =
  | { id: string; type: "mcq"; prompt: string; options: string[]; answer: number; explain?: string; title?: string }
  | { id: string; type: "gap"; prompt?: string; before?: string; after?: string; answer: string; accept?: string[]; explain?: string; title?: string; bank?: string[] }
  | { id: string; type: "truefalse"; prompt: string; answer: boolean; explain?: string; title?: string }
  | { id: string; type: "match"; prompt?: string; pairs: [string, string][]; title?: string }
  | { id: string; type: "order"; prompt?: string; words: string[]; answer: string[]; title?: string }
  | { id: string; type: "speaking"; prompt: string; ideas?: string[]; title?: string }
  | { id: string; type: "writing"; prompt: string; model?: string; title?: string };

export interface Lesson {
  id: string;
  unitId: number;
  unitNumber: number;
  code: string;
  order: number;
  type: LessonType;
  title: string;
  objective?: string;
  pageRef?: string;
  intro?: string;
  vocab: VocabItem[];
  grammar?: Grammar | null;
  reading?: Reading | null;
  exercises: Exercise[];
}

export interface Unit {
  id: number;
  number: number;
  slug: string;
  title: string;
  theme: string;
  description?: string;
  grammarFocus?: string;
  color: string;
  icon: string;
  lessons: Lesson[];
}
