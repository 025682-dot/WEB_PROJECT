import type { Course, CourseStatus } from '../types/course';
import { CourseCard } from './CourseCard';

export type StatusFilter = CourseStatus | 'all';

export interface CourseListProps {
  courses: Course[];
  totalCount: number;
  searchQuery: string;
  statusFilter: StatusFilter;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: StatusFilter) => void;
  onOpenModal: (courseId: string) => void;
}

export function CourseList({
  courses,
  totalCount,
  searchQuery,
  statusFilter,
  onSearchChange,
  onStatusChange,
  onOpenModal
}: CourseListProps) {
  return (
    <>
      <div className="catalog-controls">
        <div className="control-group">
          <label htmlFor="search-input" className="visually-hidden">
            Пошук дисципліни
          </label>
          <input
            type="search"
            id="search-input"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Пошук предмета або завдання..."
          />
        </div>

        <div className="control-group">
          <label htmlFor="status-select" className="visually-hidden">
            Фільтр за статусом
          </label>
          <select
            id="status-select"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value as StatusFilter)}
          >
            <option value="all">Усі дисципліни ({totalCount})</option>
            <option value="in-progress">В процесі (потрібно здати)</option>
            <option value="not-started">Не розпочато (0%)</option>
            <option value="completed">Закрито на 100%</option>
          </select>
        </div>
      </div>

      {courses.length === 0 ? (
        <div className="status-box">
          <p>За вашим запитом дисциплін не знайдено.</p>
        </div>
      ) : (
        <div className="cards-grid">
          {courses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onOpenModal={onOpenModal}
            />
          ))}
        </div>
      )}
    </>
  );
}
