import type { CourseStatus, CourseTask, RawCourseData, StoredProgressMap } from './types/course';

const VALID_STATUSES: readonly CourseStatus[] = ['in-progress', 'not-started', 'completed'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCourseStatus(value: unknown): value is CourseStatus {
  return typeof value === 'string' && VALID_STATUSES.includes(value as CourseStatus);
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
    value.id.trim().length > 0 &&
    typeof value.title === 'string' &&
    isCourseStatus(value.status) &&
    typeof value.statusLabel === 'string' &&
    typeof value.progress === 'number' &&
    Number.isFinite(value.progress) &&
    value.progress >= 0 &&
    value.progress <= 100 &&
    typeof value.deadline === 'string' &&
    typeof value.shortDesc === 'string' &&
    isStringArray(value.tasks)
  );
}

export function parseCoursesResponse(payload: unknown): RawCourseData[] {
  if (!Array.isArray(payload)) {
    throw new Error('Очікувався масив дисциплін у JSON-відповіді.');
  }

  const validCourses: RawCourseData[] = [];
  for (const item of payload) {
    if (!isRawCourseData(item)) {
      throw new Error('Виявлено некоректну структуру об’єкта дисципліни в courses.json.');
    }
    validCourses.push(item);
  }

  return validCourses;
}

function isCourseTask(value: unknown): value is CourseTask {
  return isRecord(value) && typeof value.text === 'string' && typeof value.done === 'boolean';
}

export function parseStoredProgress(rawJson: string | null): StoredProgressMap {
  if (!rawJson) {
    return {};
  }

  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!isRecord(parsed)) {
      return {};
    }

    const result: StoredProgressMap = {};
    for (const [courseId, tasks] of Object.entries(parsed)) {
      if (Array.isArray(tasks) && tasks.every(isCourseTask)) {
        result[courseId] = tasks;
      }
    }
    return result;
  } catch {
    return {};
  }
}
