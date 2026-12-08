import { useState } from 'react';
import type { FormEvent } from 'react';
import type { NewCourseInput } from '../hooks/useCourses';

export interface CourseFormProps {
  onAddCourse: (input: NewCourseInput) => void;
}

interface FormErrors {
  title?: string;
  shortDesc?: string;
  firstTask?: string;
}

export function CourseForm({ onAddCourse }: CourseFormProps) {
  const [title, setTitle] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [deadline, setDeadline] = useState('');
  const [firstTask, setFirstTask] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (title.trim().length < 3) {
      next.title = 'Назва дисципліни має містити щонайменше 3 символи.';
    }
    if (shortDesc.trim().length < 5) {
      next.shortDesc = 'Опис має містити щонайменше 5 символів.';
    }
    if (firstTask.trim().length < 3) {
      next.firstTask = 'Вкажіть перше завдання (мінімум 3 символи).';
    }
    return next;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const foundErrors = validate();
    if (Object.keys(foundErrors).length > 0) {
      setErrors(foundErrors);
      return;
    }

    onAddCourse({ title, shortDesc, deadline, firstTask });
    setTitle('');
    setShortDesc('');
    setDeadline('');
    setFirstTask('');
    setErrors({});
  };

  return (
    <form onSubmit={handleSubmit} className="styled-form" noValidate style={{ marginTop: '1.5rem' }}>
      <fieldset>
        <legend>Додати нову дисципліну</legend>

        <div className="form-group">
          <label htmlFor="course-title">Назва дисципліни *</label>
          <input
            id="course-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Наприклад: Хмарні технології"
          />
          {errors.title ? <p style={{ color: 'crimson', fontSize: '0.875rem' }}>{errors.title}</p> : null}
        </div>

        <div className="form-group">
          <label htmlFor="course-desc">Короткий опис *</label>
          <input
            id="course-desc"
            type="text"
            value={shortDesc}
            onChange={(e) => setShortDesc(e.target.value)}
            placeholder="Основи Docker, CI/CD та розгортання"
          />
          {errors.shortDesc ? (
            <p style={{ color: 'crimson', fontSize: '0.875rem' }}>{errors.shortDesc}</p>
          ) : null}
        </div>

        <div className="form-group">
          <label htmlFor="course-deadline">Дедлайн / фокус</label>
          <input
            id="course-deadline"
            type="text"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            placeholder="Наприклад: До 20 грудня"
          />
        </div>

        <div className="form-group">
          <label htmlFor="course-first-task">Перше завдання *</label>
          <input
            id="course-first-task"
            type="text"
            value={firstTask}
            onChange={(e) => setFirstTask(e.target.value)}
            placeholder="Наприклад: Лабораторна робота № 1"
          />
          {errors.firstTask ? (
            <p style={{ color: 'crimson', fontSize: '0.875rem' }}>{errors.firstTask}</p>
          ) : null}
        </div>

        <button type="submit" className="btn-primary">
          Додати дисципліну
        </button>
      </fieldset>
    </form>
  );
}
