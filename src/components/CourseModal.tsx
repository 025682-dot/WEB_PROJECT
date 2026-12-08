import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Course } from '../types/course';

export interface CourseModalProps {
  course: Course | null;
  onClose: () => void;
  onToggleTask: (courseId: string, taskIndex: number) => void;
  onAddTask: (courseId: string, text: string) => void;
}

export function CourseModal({ course, onClose, onToggleTask, onAddTask }: CourseModalProps) {
  const [newTask, setNewTask] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!course) return null;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (newTask.trim().length < 2) {
      setError('Введіть назву завдання (мінімум 2 символи).');
      return;
    }
    onAddTask(course.id, newTask);
    setNewTask('');
    setError(null);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-window"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="modal-title">{course.title}</h2>
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Закрити вікно"
            onClick={onClose}
          >
            &times;
          </button>
        </div>

        <div className="modal-body">
          <p className="modal-meta">
            <strong>Статус:</strong> {course.statusLabel} ({course.progress}%)
          </p>
          <p className="modal-meta">
            <strong>Поточний фокус:</strong> {course.deadline}
          </p>
          <p>{course.shortDesc}</p>

          <h3 style={{ fontSize: 'var(--font-size-base)', marginTop: '0.5rem' }}>
            Чекліст завдань:
          </h3>
          <ul className="modal-task-list">
            {course.taskItems.map((task, idx) => (
              <li key={`${course.id}-task-${task.text}`}>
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

          <form className="add-task-form" onSubmit={handleSubmit} noValidate>
            <label htmlFor="new-task-input" className="visually-hidden">
              Нове завдання
            </label>
            <input
              id="new-task-input"
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Додати нове завдання або дедлайн..."
            />
            <button type="submit" className="btn-primary">
              Додати
            </button>
          </form>
          {error ? <p style={{ color: 'crimson', fontSize: '0.875rem' }}>{error}</p> : null}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-primary" onClick={onClose}>
            Готово
          </button>
        </div>
      </div>
    </div>
  );
}
