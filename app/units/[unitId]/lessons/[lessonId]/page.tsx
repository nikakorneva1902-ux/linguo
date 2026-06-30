"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { getLesson } from "@/lib/content";
import LessonView from "@/components/LessonView";

export default function LessonPage() {
  const params = useParams<{ unitId: string; lessonId: string }>();
  const store = useStore();
  const router = useRouter();
  const lesson = getLesson(params.lessonId);
  const unitId = Number(params.unitId);

  useEffect(() => {
    if (lesson && !store.isUnitUnlocked(unitId)) router.replace("/dashboard");
  }, [lesson, unitId, store, router]);

  if (!lesson) return <div className="page">Урок не знайдено.</div>;
  return <LessonView lesson={lesson} />;
}
