import type { Course, CourseStatus, CourseTask, RawCourseData, StoredProgressMap } from '../types/course';
import { parseStoredProgress } from '../validation';

export const STORAGE_KEY = 'web_project_courses_progress_v1';

export interface CourseVisual {
  tag: string;
  icon: string;
  start: string;
  end: string;
}

const DEFAULT_VISUAL: CourseVisual = {
  tag: 'КУРС',
  icon: '◈',
  start: 'hsl(220, 75%, 32%)',
  end: 'hsl(240, 65%, 16%)'
};

export const courseVisuals: Record<string, CourseVisual> = {
  'web-prog': { tag: '3 КУРС • FRONTEND', icon: '</>', start: 'hsl(220, 82%, 34%)', end: 'hsl(245, 70%, 16%)' },
  'algo-ds': { tag: '3 КУРС • PYTHON', icon: 'λ', start: 'hsl(205, 85%, 30%)', end: 'hsl(225, 75%, 14%)' },
  'info-wars': { tag: '3 КУРС • БЕЗПЕКА', icon: '◈', start: 'hsl(32, 85%, 36%)', end: 'hsl(220, 60%, 16%)' },
  'ad-creatives-4': { tag: '4 КУРС • МЕДІА', icon: '✦', start: 'hsl(265, 68%, 35%)', end: 'hsl(230, 65%, 15%)' },
  'internet-marketing': { tag: '3 КУРС • АНАЛІТИКА', icon: '↗', start: 'hsl(160, 72%, 28%)', end: 'hsl(210, 65%, 14%)' },
  'career-skills': { tag: '3 КУРС • SOFT SKILLS', icon: '★', start: 'hsl(190, 78%, 30%)', end: 'hsl(225, 70%, 15%)' },
  'ad-campaigns': { tag: '3 КУРС • МАРКЕТИНГ', icon: '✺', start: 'hsl(145, 65%, 28%)', end: 'hsl(200, 65%, 14%)' }
};

export function getCourseVisual(courseId: string): CourseVisual {
  return courseVisuals[courseId] ?? DEFAULT_VISUAL;
}

export function getStatusLabel(status: CourseStatus): string {
  if (status === 'completed') return 'Завершено';
  if (status === 'in-progress') return 'У процесі';
  return 'Не розпочато';
}

export function recalculateCourse(course: Course): Course {
  const total = course.taskItems.length;
  const doneCount = course.taskItems.filter((t) => t.done).length;
  const progress = total === 0 ? course.progress : Math.round((doneCount / total) * 100);

  let status: CourseStatus = 'not-started';
  if (progress === 100) {
    status = 'completed';
  } else if (progress > 0) {
    status = 'in-progress';
  }

  return {
    ...course,
    progress,
    status,
    statusLabel: getStatusLabel(status)
  };
}

export function hydrateCourse(raw: RawCourseData, savedTasks?: CourseTask[]): Course {
  const taskItems: CourseTask[] = savedTasks
    ? savedTasks
    : raw.tasks.map((text, idx) => {
        const estimatedDone = Math.round((raw.progress / 100) * raw.tasks.length);
        return { text, done: idx < estimatedDone };
      });

  return recalculateCourse({
    ...raw,
    statusLabel: getStatusLabel(raw.status),
    taskItems
  });
}

export function loadStoredProgress(): StoredProgressMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return parseStoredProgress(JSON.parse(raw));
  } catch {
    return {};
  }
}

export function saveStoredProgress(courses: Course[]): void {
  const map: StoredProgressMap = {};
  for (const course of courses) {
    map[course.id] = course.taskItems;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
}
