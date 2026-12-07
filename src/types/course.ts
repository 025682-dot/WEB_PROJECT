export type CourseStatus = 'in-progress' | 'not-started' | 'completed';

export type CourseFilterStatus = 'all' | CourseStatus;

export type ThemeMode = 'light' | 'dark';

export type LoadState =
  | { status: 'loading' }
  | { status: 'success'; courses: Course[] }
  | { status: 'empty'; message: string }
  | { status: 'error'; message: string };

export interface CourseTask {
  text: string;
  done: boolean;
}

export interface RawCourseData {
  id: string;
  title: string;
  status: CourseStatus;
  statusLabel: string;
  progress: number;
  deadline: string;
  shortDesc: string;
  tasks: string[];
}

export interface Course extends Omit<RawCourseData, 'tasks'> {
  tasks: CourseTask[];
}

export interface CourseVisualConfig {
  tag: string;
  icon: string;
  start: string;
  end: string;
}

export interface StoredProgressMap {
  [courseId: string]: CourseTask[];
}

export interface ApiResponse<T> {
  ok: boolean;
  data: T;
  error?: string;
}
