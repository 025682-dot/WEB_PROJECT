import { useState } from 'react';
import type { Course, ThemeMode } from '../types/course';
import type { NewCourseInput } from '../hooks/useCourses';
import { Layout } from '../components/Layout';
import { CourseList, type StatusFilter } from '../components/CourseList';
import { CourseForm } from '../components/CourseForm';
import { CourseModal } from '../components/CourseModal';

export interface CatalogPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  courses: Course[];
  loading: boolean;
  error: string | null;
  onReload: () => void;
  onToggleTask: (courseId: string, taskIndex: number) => void;
  onAddTask: (courseId: string, text: string) => void;
  onAddCourse: (input: NewCourseInput) => void;
  onResetProgress: () => void;
}

export function CatalogPage({
  theme,
  onToggleTheme,
  courses,
  loading,
  error,
  onReload,
  onToggleTask,
  onAddTask,
  onAddCourse,
  onResetProgress
}: CatalogPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [modalCourseId, setModalCourseId] = useState<string | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredCourses = courses.filter((course) => {
    const matchesStatus = statusFilter === 'all' || course.status === statusFilter;
    const matchesSearch =
      !normalizedQuery ||
      course.title.toLowerCase().includes(normalizedQuery) ||
      course.shortDesc.toLowerCase().includes(normalizedQuery) ||
      course.taskItems.some((t) => t.text.toLowerCase().includes(normalizedQuery));
    return matchesStatus && matchesSearch;
  });

  const totalTasks = courses.reduce((acc, c) => acc + c.taskItems.length, 0);
  const doneTasks = courses.reduce(
    (acc, c) => acc + c.taskItems.filter((t) => t.done).length,
    0
  );
  const overallPercent = totalTasks === 0 ? 0 : Math.round((doneTasks / totalTasks) * 100);

  const modalCourse = courses.find((c) => c.id === modalCourseId) ?? null;

  const sidebar = (
    <>
      <h3>Зведення сесії</h3>
      <p>
        Дисциплін: <strong>{courses.length}</strong> | Виконано завдань:{' '}
        <strong>
          {doneTasks} з {totalTasks} ({overallPercent}%)
        </strong>
      </p>
      <p
        style={{
          marginTop: '0.75rem',
          fontSize: 'var(--font-size-sm)',
          color: 'var(--color-text-muted)'
        }}
      >
        Натисніть «Швидко» для модального вікна або «Деталі» для переходу на окрему сторінку курсу.
      </p>
      <button
        type="button"
        className="btn-secondary"
        style={{ marginTop: '1rem', width: '100%' }}
        onClick={onResetProgress}
      >
        Скинути прогрес до початкового
      </button>
    </>
  );

  return (
    <Layout theme={theme} onToggleTheme={onToggleTheme} sidebar={sidebar}>
      <h1>Трекер навчальних дисциплін</h1>

      {loading ? (
        <div className="status-box" aria-live="polite">
          <p>Завантаження списку дисциплін...</p>
        </div>
      ) : error ? (
        <div className="status-box" aria-live="polite">
          <p>Помилка завантаження: {error}</p>
          <button type="button" className="btn-primary" onClick={onReload}>
            Спробувати ще раз
          </button>
        </div>
      ) : (
        <>
          <CourseList
            courses={filteredCourses}
            totalCount={courses.length}
            searchQuery={searchQuery}
            statusFilter={statusFilter}
            onSearchChange={setSearchQuery}
            onStatusChange={setStatusFilter}
            onOpenModal={(id) => setModalCourseId(id)}
          />
          <CourseForm onAddCourse={onAddCourse} />
        </>
      )}

      <CourseModal
        course={modalCourse}
        onClose={() => setModalCourseId(null)}
        onToggleTask={onToggleTask}
        onAddTask={onAddTask}
      />
    </Layout>
  );
}
