"use client";

// Client-side store: universal login, sessions and progress in localStorage.
// Exposed through React context so the UI re-renders on change.

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { UNITS, TOTAL_LESSONS, TOTAL_VOCAB, unitLessons } from "./content";

export interface User {
  id: string;
  name: string;
  avatar: string;
  createdAt: string;
}

export interface LessonResult {
  status: "in_progress" | "done";
  bestPct: number;
  updatedAt: string;
  completedAt: string | null;
}

interface Progress {
  lessons: Record<string, LessonResult>;
  vocab: Record<string, "known" | "learning">;
}

interface StoreValue {
  ready: boolean;
  user: User | null;
  login: (name: string) => void;
  logout: () => void;
  recentUsers: User[];
  progress: Progress;
  streak: number;
  setLessonResult: (lessonId: string, r: { status?: LessonResult["status"]; score?: number; total?: number }) => void;
  lessonStatus: (lessonId: string) => LessonResult | null;
  setVocabState: (vocabId: string, s: "known" | "learning" | null) => void;
  vocabState: (vocabId: string) => "known" | "learning" | null;
  unitProgress: (unitId: number) => { done: number; total: number; pct: number };
  isUnitUnlocked: (unitId: number) => boolean;
  stats: () => { lessonsDone: number; lessonsTotal: number; vocabKnown: number; vocabTotal: number; avgPct: number; streak: number };
}

const K = {
  users: "focus2_users",
  session: "focus2_session",
  progress: (uid: string) => `focus2_progress_${uid}`,
  streak: (uid: string) => `focus2_streak_${uid}`,
  lastVisit: (uid: string) => `focus2_lastVisit_${uid}`,
};

const read = <T,>(k: string, fb: T): T => {
  try {
    const v = localStorage.getItem(k);
    return v == null ? fb : (JSON.parse(v) as T);
  } catch {
    return fb;
  }
};
const write = (k: string, v: unknown) => localStorage.setItem(k, JSON.stringify(v));

const EMOJI = ["🦊", "🐼", "🦉", "🐯", "🐧", "🦁", "🐸", "🐙", "🦄", "🐨", "🐵", "🦅"];
function emojiFor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return EMOJI[h % EMOJI.length];
}
const slug = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
const uid = () => "u_" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36);

const StoreCtx = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [progress, setProgress] = useState<Progress>({ lessons: {}, vocab: {} });
  const [streak, setStreak] = useState(0);
  const [tick, setTick] = useState(0); // force recompute of recentUsers

  const loadFor = useCallback((u: User | null) => {
    if (!u) {
      setProgress({ lessons: {}, vocab: {} });
      setStreak(0);
      return;
    }
    setProgress(read<Progress>(K.progress(u.id), { lessons: {}, vocab: {} }));
    setStreak(read<number>(K.streak(u.id), 0));
  }, []);

  // boot from session
  useEffect(() => {
    const session = read<{ userId: string } | null>(K.session, null);
    if (session) {
      const users = read<User[]>(K.users, []);
      const u = users.find((x) => x.id === session.userId) || null;
      if (u) {
        touchStreak(u.id);
        setUser(u);
        loadFor(u);
      }
    }
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function touchStreak(userId: string) {
    const today = new Date().toDateString();
    const last = read<string | null>(K.lastVisit(userId), null);
    let s = read<number>(K.streak(userId), 0);
    if (last === today) {
      /* same day */
    } else if (last === new Date(Date.now() - 864e5).toDateString()) s += 1;
    else s = 1;
    write(K.streak(userId), s);
    write(K.lastVisit(userId), today);
    setStreak(s);
  }

  const login = useCallback(
    (name: string) => {
      const clean = (name || "").trim() || "Guest";
      const users = read<User[]>(K.users, []);
      let u = users.find((x) => slug(x.name) === slug(clean));
      if (!u) {
        u = { id: uid(), name: clean, avatar: emojiFor(clean), createdAt: new Date().toISOString() };
        users.push(u);
        write(K.users, users);
      }
      write(K.session, { userId: u.id, loginAt: new Date().toISOString() });
      touchStreak(u.id);
      setUser(u);
      loadFor(u);
      setTick((t) => t + 1);
    },
    [loadFor]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(K.session);
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
    setUser(null);
    loadFor(null);
  }, [loadFor]);

  const persistProgress = useCallback(
    (next: Progress) => {
      setProgress(next);
      if (user) write(K.progress(user.id), next);
    },
    [user]
  );

  const setLessonResult = useCallback<StoreValue["setLessonResult"]>(
    (lessonId, r) => {
      setProgress((prev) => {
        const old = prev.lessons[lessonId] || ({} as LessonResult);
        const bestPct =
          r.total && r.total > 0
            ? Math.max(Math.round(((r.score || 0) / r.total) * 100), old.bestPct || 0)
            : old.bestPct || 0;
        const next: Progress = {
          ...prev,
          lessons: {
            ...prev.lessons,
            [lessonId]: {
              status: r.status || old.status || "in_progress",
              bestPct,
              updatedAt: new Date().toISOString(),
              completedAt:
                r.status === "done" ? new Date().toISOString() : old.completedAt || null,
            },
          },
        };
        if (user) write(K.progress(user.id), next);
        return next;
      });
    },
    [user]
  );

  const lessonStatus = useCallback(
    (lessonId: string) => progress.lessons[lessonId] || null,
    [progress]
  );

  const setVocabState = useCallback<StoreValue["setVocabState"]>(
    (vocabId, s) => {
      const next: Progress = { ...progress, vocab: { ...progress.vocab } };
      if (s) next.vocab[vocabId] = s;
      else delete next.vocab[vocabId];
      persistProgress(next);
    },
    [progress, persistProgress]
  );

  const vocabState = useCallback(
    (vocabId: string) => progress.vocab[vocabId] || null,
    [progress]
  );

  const unitProgress = useCallback(
    (unitId: number) => {
      const ls = unitLessons(unitId);
      if (!ls.length) return { done: 0, total: 0, pct: 0 };
      const done = ls.filter((l) => progress.lessons[l.id]?.status === "done").length;
      return { done, total: ls.length, pct: Math.round((done / ls.length) * 100) };
    },
    [progress]
  );

  const isUnitUnlocked = useCallback(
    (unitId: number) => {
      const i = UNITS.findIndex((u) => u.id === unitId);
      if (i <= 0) return true;
      const prev = UNITS[i - 1];
      const pp = unitProgress(prev.id);
      return pp.total > 0 && pp.done >= pp.total;
    },
    [unitProgress]
  );

  const stats = useCallback(() => {
    const rows = Object.values(progress.lessons);
    const lessonsDone = rows.filter((l) => l.status === "done").length;
    const vocabKnown = Object.values(progress.vocab).filter((s) => s === "known").length;
    const avgPct = rows.length
      ? Math.round(rows.reduce((a, l) => a + (l.bestPct || 0), 0) / rows.length)
      : 0;
    return { lessonsDone, lessonsTotal: TOTAL_LESSONS, vocabKnown, vocabTotal: TOTAL_VOCAB, avgPct, streak };
  }, [progress, streak]);

  const recentUsers = ready ? read<User[]>(K.users, []).slice(-6).reverse() : [];
  void tick;

  const value: StoreValue = {
    ready,
    user,
    login,
    logout,
    recentUsers,
    progress,
    streak,
    setLessonResult,
    lessonStatus,
    setVocabState,
    vocabState,
    unitProgress,
    isUnitUnlocked,
    stats,
  };

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
