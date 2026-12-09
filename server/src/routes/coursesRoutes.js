import { Router } from 'express';
import { coursesController } from '../controllers/coursesController.js';
import { validateCreateCourse, validateUpdateCourse } from '../middlewares/validateCourse.js';

const router = Router();

router.get('/', coursesController.list);
router.get('/:id', coursesController.getById);
router.post('/', validateCreateCourse, coursesController.create);
router.patch('/:id', validateUpdateCourse, coursesController.update);
router.put('/:id', validateUpdateCourse, coursesController.update);
router.delete('/:id', coursesController.remove);

export default router;
