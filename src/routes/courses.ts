import { Router } from 'express';
import { INITIAL_COURSES, type Course } from '../data/courses.js';
import { slugifyTitle, validateCreateCourse } from '../utils/validation.js';

export function createCoursesRouter(seed: Course[] = INITIAL_COURSES): Router {
  const router = Router();
  const courses: Course[] = seed.map((course) => ({ ...course }));

  router.get('/', (req, res) => {
    const levelFilter = typeof req.query.level === 'string' ? req.query.level.trim().toLowerCase() : '';
    const trackFilter = typeof req.query.track === 'string' ? req.query.track.trim().toLowerCase() : '';
    const searchFilter = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

    const filtered = courses.filter((course) => {
      if (levelFilter && course.level !== levelFilter) return false;
      if (trackFilter && course.track.toLowerCase() !== trackFilter) return false;
      if (
        searchFilter &&
        !course.title.toLowerCase().includes(searchFilter) &&
        !course.summary.toLowerCase().includes(searchFilter)
      ) {
        return false;
      }
      return true;
    });

    res.json({
      count: filtered.length,
      courses: filtered,
    });
  });

  router.get('/:id', (req, res) => {
    const course = courses.find((item) => item.id === req.params.id);
    if (!course) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }

    res.json({ course });
  });

  router.post('/', (req, res) => {
    const result = validateCreateCourse(req.body);
    if (!result.ok) {
      res.status(400).json({ errors: result.errors });
      return;
    }

    const baseId = slugifyTitle(result.data.title) || 'course';
    let id = baseId;
    let suffix = 2;
    while (courses.some((course) => course.id === id)) {
      id = `${baseId}-${suffix}`;
      suffix += 1;
    }

    const newCourse: Course = {
      id,
      ...result.data,
    };
    courses.push(newCourse);

    res.status(201).json({ course: newCourse });
  });

  return router;
}
