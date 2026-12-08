import { useCallback, useEffect, useState } from 'react';
import type { Course, RawCourseData } from '../types/course';
import { parseCoursesResponse } from '../validation';
import {
  STORAGE_KEY,
  getStatusLabel,
  hydrateCourse,
  loadStoredProgress,
  recalculateCourse,
  saveStoredProgress
} from '../utils/courseHelpers';

export interface NewCourseInput {
  title: string;
  shortDesc: string;
  deadline: string;
  firstTask: string;
}

export function useCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState<number>(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    const url = `${import.meta.env.BASE_URL}data/courses.json`;

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Помилка HTTP: ${res.status}`);
        }
        return res.json() as Promise<unknown>;
      })
      .then((json) => {
        const rawList = parseCoursesResponse(json);
        const savedMap = loadStoredProgress();
        const hydrated = rawList.map((raw) => hydrateCourse(raw, savedMap[raw.id]));
        setCourses(hydrated);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const message = err instanceof Error ? err.message : 'Не вдалося завантажити дані';
        setError(message);
        setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [reloadTick]);

  const reload = useCallback(() => {
    setReloadTick((n) => n + 1);
  }, []);

  const toggleTask = useCallback((courseId: string, taskIndex: number) => {
    setCourses((prev) => {
      const updated = prev.map((course) => {
        if (course.id !== courseId) return course;
        const nextTasks = course.taskItems.map((task, idx) =>
          idx === taskIndex ? { ...task, done: !task.done } : task
        );
        return recalculateCourse({ ...course, taskItems: nextTasks });
      });
      saveStoredProgress(updated);
      return updated;
    });
  }, []);

  const addTask = useCallback((courseId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setCourses((prev) => {
      const updated = prev.map((course) => {
        if (course.id !== courseId) return course;
        const nextTasks = [...course.taskItems, { text: trimmed, done: false }];
        return recalculateCourse({ ...course, taskItems: nextTasks });
      });
      saveStoredProgress(updated);
      return updated;
    });
  }, []);

  const addCourse = useCallback((input: NewCourseInput) => {
    const id = `course-${Date.now()}`;
    const raw: RawCourseData = {
      id,
      title: input.title.trim(),
      shortDesc: input.shortDesc.trim(),
      deadline: input.deadline.trim() || 'До кінця семестру',
      progress: 0,
      status: 'not-started',
      tasks: [input.firstTask.trim()]
    };
    const newCourse: Course = recalculateCourse({
      ...raw,
      statusLabel: getStatusLabel('not-started'),
      taskItems: [{ text: input.firstTask.trim(), done: false }]
    });

    setCourses((prev) => {
      const updated = [newCourse, ...prev];
      saveStoredProgress(updated);
      return updated;
    });
  }, []);

  const resetProgress = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    reload();
  }, [reload]);

  return {
    courses,
    loading,
    error,
    reload,
    toggleTask,
    addTask,
    addCourse,
    resetProgress
  };
}
