import { coursesService } from '../services/coursesService.js';

export const coursesController = {
  list(req, res) {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 5);
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const sort = typeof req.query.sort === 'string' ? req.query.sort : undefined;

    const result = coursesService.listCourses({
      page: Number.isNaN(page) ? 1 : page,
      limit: Number.isNaN(limit) ? 5 : limit,
      status,
      search,
      sort
    });

    res.status(200).json(result);
  },

  getById(req, res) {
    const course = coursesService.getCourseById(req.params.id);
    res.status(200).json({ data: course });
  },

  create(req, res) {
    const created = coursesService.createCourse(req.body);
    res.status(201).json({ data: created });
  },

  update(req, res) {
    const updated = coursesService.updateCourse(req.params.id, req.body);
    res.status(200).json({ data: updated });
  },

  remove(req, res) {
    coursesService.deleteCourse(req.params.id);
    res.status(204).send();
  }
};
