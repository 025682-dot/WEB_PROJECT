import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import type { Course } from '../types/course';
import { getCourseVisual } from '../utils/courseHelpers';

export interface CourseCardProps {
  course: Course;
  onOpenModal: (courseId: string) => void;
}

export function CourseCard({ course, onOpenModal }: CourseCardProps) {
  const visual = getCourseVisual(course.id);
  const remaining = course.taskItems.filter((t) => !t.done).length;

  const bannerStyle = {
    '--banner-start': visual.start,
    '--banner-end': visual.end
  } as CSSProperties;

  return (
    <article className="card">
      <div className="card-banner" style={bannerStyle}>
        <span className="card-badge">{visual.tag}</span>
        <div className="card-icon" aria-hidden="true">
          {visual.icon}
        </div>
      </div>

      <div className="card-content">
        <h3 className="card-title">{course.title}</h3>
        <p className="card-desc">{course.shortDesc}</p>

        <div className="progress-wrapper">
          <div className="progress-header">
            <span>{course.statusLabel}</span>
            <strong>Виконано {course.progress}%</strong>
          </div>
          <div className="progress-track">
            <div
              className={`progress-fill ${course.progress === 100 ? 'is-done' : ''}`}
              style={{ width: `${course.progress}%` }}
            />
          </div>
        </div>

        <div className="card-footer">
          <span className="card-deadline">
            {remaining === 0 ? 'Усе виконано' : `Залишилось завдань: ${remaining}`}
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onOpenModal(course.id)}
            >
              Швидко
            </button>
            <Link to={`/courses/${course.id}`} className="btn btn-secondary">
              Деталі
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
