import { coursesStorage } from '../storage/coursesStorage.js';
import { AppError } from '../utils/AppError.js';

export const coursesService = {
  listCourses({ page = 1, limit = 5, status, search, sort }) {
    let items = coursesStorage.findAll();

    if (status) {
      items = items.filter((c) => c.status === status);
    }

    if (search) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.shortDesc.toLowerCase().includes(q)
      );
    }

    if (sort === 'title') {
      items.sort((a, b) => a.title.localeCompare(b.title, 'uk'));
    } else if (sort === 'progress') {
      items.sort((a, b) => b.progress - a.progress);
    }

    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = (safePage - 1) * limit;
    const data = items.slice(start, start + limit);

    return {
      data,
      meta: {
        total,
        page: safePage,
        limit,
        totalPages
      }
    };
  },

  getCourseById(id) {
    const course = coursesStorage.findById(id);
    if (!course) {
      throw new AppError(404, 'COURSE_NOT_FOUND', `Дисципліну з id "${id}" не знайдено.`);
    }
    return course;
  },

  createCourse(payload) {
    const id = payload.id?.trim() || `course-${Date.now()}`;
    const existing = coursesStorage.findById(id);
    if (existing) {
      throw new AppError(409, 'COURSE_ALREADY_EXISTS', `Дисципліна з id "${id}" вже існує.`);
    }

    const newCourse = {
      id,
      title: payload.title.trim(),
      shortDesc: payload.shortDesc.trim(),
      status: payload.status || 'not-started',
      progress: payload.progress ?? 0,
      deadline: payload.deadline?.trim() || 'До кінця семестру',
      tasks: Array.isArray(payload.tasks) ? payload.tasks : []
    };

    return coursesStorage.create(newCourse);
  },

  updateCourse(id, payload) {
    const updated = coursesStorage.update(id, payload);
    if (!updated) {
      throw new AppError(404, 'COURSE_NOT_FOUND', `Дисципліну з id "${id}" не знайдено.`);
    }
    return updated;
  },

  deleteCourse(id) {
    const deleted = coursesStorage.remove(id);
    if (!deleted) {
      throw new AppError(404, 'COURSE_NOT_FOUND', `Дисципліну з id "${id}" не знайдено.`);
    }
  }
};
