import type { CourseLevel, CreateCourseInput } from '../data/courses.js';

const VALID_LEVELS: readonly CourseLevel[] = ['beginner', 'intermediate', 'advanced'];

export type ValidationResult =
  | { ok: true; data: CreateCourseInput }
  | { ok: false; errors: string[] };

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function validateCreateCourse(payload: unknown): ValidationResult {
  if (typeof payload !== 'object' || payload === null) {
    return { ok: false, errors: ['Request body must be a JSON object.'] };
  }

  const record = payload as Record<string, unknown>;
  const errors: string[] = [];

  const title = typeof record.title === 'string' ? record.title.trim() : '';
  const track = typeof record.track === 'string' ? record.track.trim() : '';
  const level = typeof record.level === 'string' ? record.level.trim().toLowerCase() : '';
  const instructor =
    typeof record.instructor === 'string' && record.instructor.trim().length > 0
      ? record.instructor.trim()
      : 'Sprout Up Team';
  const summary =
    typeof record.summary === 'string' && record.summary.trim().length > 0
      ? record.summary.trim()
      : 'Hands-on Sprout Up course module.';
  const durationHours = Number(record.durationHours);

  if (title.length < 3 || title.length > 80) {
    errors.push('title must be between 3 and 80 characters.');
  }

  if (track.length < 2 || track.length > 40) {
    errors.push('track must be between 2 and 40 characters.');
  }

  if (!VALID_LEVELS.includes(level as CourseLevel)) {
    errors.push('level must be one of: beginner, intermediate, advanced.');
  }

  if (!Number.isFinite(durationHours) || durationHours <= 0 || durationHours > 100) {
    errors.push('durationHours must be a number greater than 0 and at most 100.');
  }

  if (summary.length > 240) {
    errors.push('summary must be 240 characters or fewer.');
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      title,
      track,
      level: level as CourseLevel,
      durationHours,
      instructor,
      summary,
    },
  };
}
