import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { Course, ThemeMode } from '../types/course';
import { Layout } from '../components/Layout';

export interface CourseDetailsPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  courses: Course[];
  loading: boolean;
  error: string | null;
  onToggleTask: (courseId: string, taskIndex: number) => void;
  onAddTask: (courseId: string, text: string) => void;
}

export function CourseDetailsPage({
  theme,
  onToggleTheme,
  courses,
  loading,
  error,
  onToggleTask,
  onAddTask
}: CourseDetailsPageProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [newTask, setNewTask] = useState('');
  const [taskError, setTaskError] = useState<string | null>(null);

  const course = courses.find((c) => c.id === id);

  const handleAddTask = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!course) return;
    if (newTask.trim().length < 2) {
      setTaskError('Введіть назву завдання (мінімум 2 символи).');
      return;
    }
    onAddTask(course.id, newTask);
    setNewTask('');
    setTaskError(null);
  };

  return (
    <Layout theme={theme} onToggleTheme={onToggleTheme}>
      <button
        type="button"
        className="btn-secondary"
        onClick={() => navigate('/catalog')}
        style={{ marginBottom: '1rem' }}
      >
        ← Назад до каталогу
      </button>

      {loading ? (
        <div className="status-box">
          <p>Завантаження інформації про курс...</p>
        </div>
      ) : error ? (
        <div className="status-box">
          <p>Помилка: {error}</p>
        </div>
      ) : !course ? (
        <div className="status-box">
          <h1>Дисципліну не знайдено</h1>
          <p>Перевірте посилання або поверніться до каталогу.</p>
        </div>
      ) : (
        <article className="card" style={{ padding: '1.5rem' }}>
          <h1>{course.title}</h1>
          <p style={{ margin: '0.5rem 0' }}>{course.shortDesc}</p>
          <p className="modal-meta">
            <strong>Статус:</strong> {course.statusLabel} ({course.progress}%)
          </p>
          <p className="modal-meta">
            <strong>Поточний фокус:</strong> {course.deadline}
          </p>

          <div className="progress-wrapper" style={{ margin: '1rem 0' }}>
            <div className="progress-track">
              <div
                className={`progress-fill ${course.progress === 100 ? 'is-done' : ''}`}
                style={{ width: `${course.progress}%` }}
              />
            </div>
          </div>

          <h2>Чекліст завдань</h2>
          <ul className="modal-task-list">
            {course.taskItems.map((task, idx) => (
              <li key={`${course.id}-detail-${task.text}`}>
                <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => onToggleTask(course.id, idx)}
                  />
                  <span style={{ textDecoration: task.done ? 'line-through' : 'none' }}>
                    {task.text}
                  </span>
                </label>
              </li>
            ))}
          </ul>

          <form className="add-task-form" onSubmit={handleAddTask} noValidate style={{ marginTop: '1rem' }}>
            <label htmlFor="detail-task-input" className="visually-hidden">
              Нове завдання
            </label>
            <input
              id="detail-task-input"
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Додати нове завдання..."
            />
            <button type="submit" className="btn-primary">
              Додати
            </button>
          </form>
          {taskError ? <p style={{ color: 'crimson', fontSize: '0.875rem' }}>{taskError}</p> : null}
        </article>
      )}
    </Layout>
  );
}
