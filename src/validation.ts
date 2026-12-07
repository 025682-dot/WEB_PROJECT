import type { CourseStatus, CourseTask, RawCourseData, StoredProgressMap } from './types/course';

const STATUS_MAP: Record<string, CourseStatus> = {
  'in-progress': 'in-progress',
  'not-started': 'not-started',
  completed: 'completed',
  'В процесі': 'in-progress',
  'Не розпочато': 'not-started',
  Завершено: 'completed',
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeCourseStatus(value: unknown): CourseStatus | null {
  if (typeof value !== 'string') return null;
  return STATUS_MAP[value] ?? null;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

export function isRawCourseData(value: unknown): value is RawCourseData {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.title === 'string' &&
    normalizeCourseStatus(value.status) !== null &&
    typeof value.description === 'string' &&
    typeof value.progress === 'number' &&
    Number.isFinite(value.progress) &&
    typeof value.deadline === 'string' &&
    isStringArray(value.tasks)
  );
}

export function parseCoursesResponse(payload: unknown): RawCourseData[] {
  if (!Array.isArray(payload)) {
    throw new Error('Очікувався масив дисциплін у courses.json.');
  }

  const validCourses: RawCourseData[] = [];
  for (const item of payload) {
    if (!isRawCourseData(item)) {
      throw new Error('Виявлено некоректну структуру обʼєкта дисципліни в courses.json.');
    }
    const status = normalizeCourseStatus(item.status) ?? 'not-started';
    validCourses.push({ ...item, status });
  }

  return validCourses;
}

function isCourseTask(value: unknown): value is CourseTask {
  return isRecord(value) && typeof value.text === 'string' && typeof value.done === 'boolean';
}

export function parseStoredProgress(raw: string | null): StoredProgressMap {
  if (!raw) {
    return {};
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) {
      return {};
    }

    const result: StoredProgressMap = {};
    for (const [key, tasks] of Object.entries(parsed)) {
      if (Array.isArray(tasks) && tasks.every(isCourseTask)) {
        result[key] = tasks;
      }
    }
    return result;
  } catch {
    return {};
  }
}
