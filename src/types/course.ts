export type CourseStatus = 'not-started' | 'in-progress' | 'completed';

export interface CourseTask {
  text: string;
  done: boolean;
}

export interface RawCourseData {
  id: string;
  title: string;
  status: CourseStatus;
  shortDesc: string;
  progress: number;
  deadline: string;
  tasks: string[];
}

export interface Course extends RawCourseData {
  statusLabel: string;
  taskItems: CourseTask[];
}

export type StoredProgressMap = Record<string, CourseTask[]>;
export type ThemeMode = 'light' | 'dark';
