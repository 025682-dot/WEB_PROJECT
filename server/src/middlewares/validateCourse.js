import { AppError } from '../utils/AppError.js';

const ALLOWED_STATUSES = new Set(['not-started', 'in-progress', 'completed']);

function collectFieldErrors(body, isUpdate) {
  const details = [];

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    details.push({ field: 'body', message: 'Тіло запиту має бути JSON-об’єктом.' });
    return details;
  }

  if (!isUpdate || body.title !== undefined) {
    if (typeof body.title !== 'string' || body.title.trim().length < 3) {
      details.push({
        field: 'title',
        message: 'Поле "title" обов’язкове і має містити щонайменше 3 символи.'
      });
    }
  }

  if (!isUpdate || body.shortDesc !== undefined) {
    if (typeof body.shortDesc !== 'string' || body.shortDesc.trim().length < 5) {
      details.push({
        field: 'shortDesc',
        message: 'Поле "shortDesc" обов’язкове і має містити щонайменше 5 символів.'
      });
    }
  }

  if (body.status !== undefined && !ALLOWED_STATUSES.has(body.status)) {
    details.push({
      field: 'status',
      message: 'Поле "status" має бути одним із: not-started, in-progress, completed.'
    });
  }

  if (body.progress !== undefined) {
    if (typeof body.progress !== 'number' || Number.isNaN(body.progress) || body.progress < 0 || body.progress > 100) {
      details.push({
        field: 'progress',
        message: 'Поле "progress" має бути числом від 0 до 100.'
      });
    }
  }

  if (body.tasks !== undefined) {
    if (!Array.isArray(body.tasks) || !body.tasks.every((t) => typeof t === 'string')) {
      details.push({
        field: 'tasks',
        message: 'Поле "tasks" має бути масивом рядків.'
      });
    }
  }

  if (isUpdate && Object.keys(body).length === 0) {
    details.push({
      field: 'body',
      message: 'Потрібно передати хоча б одне поле для оновлення.'
    });
  }

  return details;
}

export function validateCreateCourse(req, _res, next) {
  const details = collectFieldErrors(req.body, false);
  if (details.length > 0) {
    return next(new AppError(422, 'VALIDATION_ERROR', 'Помилка валідації вхідних даних.', details));
  }
  return next();
}

export function validateUpdateCourse(req, _res, next) {
  const details = collectFieldErrors(req.body, true);
  if (details.length > 0) {
    return next(new AppError(422, 'VALIDATION_ERROR', 'Помилка валідації вхідних даних.', details));
  }
  return next();
}
