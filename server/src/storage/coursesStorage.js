import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataFilePath = path.resolve(__dirname, '../../../public/data/courses.json');

const rawJson = fs.readFileSync(dataFilePath, 'utf-8');
const initialCourses = JSON.parse(rawJson);

let courses = Array.isArray(initialCourses) ? [...initialCourses] : [];

export const coursesStorage = {
  findAll() {
    return [...courses];
  },

  findById(id) {
    return courses.find((course) => course.id === id) || null;
  },

  create(newCourse) {
    courses = [newCourse, ...courses];
    return newCourse;
  },

  update(id, updatedFields) {
    const index = courses.findIndex((course) => course.id === id);
    if (index === -1) return null;

    courses[index] = { ...courses[index], ...updatedFields };
    return courses[index];
  },

  remove(id) {
    const index = courses.findIndex((course) => course.id === id);
    if (index === -1) return false;

    courses.splice(index, 1);
    return true;
  }
};
