import { describe, expect, it } from 'vitest';
import { slugifyTitle, validateCreateCourse } from '../src/utils/validation.js';

describe('slugifyTitle', () => {
  it('converts mixed-case titles with symbols into URL-safe slugs', () => {
    expect(slugifyTitle('CI/CD with GitHub Actions!')).toBe('ci-cd-with-github-actions');
  });

  it('trims leading and trailing hyphens', () => {
    expect(slugifyTitle('  ---Docker 101---  ')).toBe('docker-101');
  });
});

describe('validateCreateCourse', () => {
  it('accepts valid course payload and applies defaults', () => {
    const result = validateCreateCourse({
      title: 'Kubernetes Fundamentals',
      track: 'DevOps',
      level: 'Intermediate',
      durationHours: 3,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toEqual({
        title: 'Kubernetes Fundamentals',
        track: 'DevOps',
        level: 'intermediate',
        durationHours: 3,
        instructor: 'Sprout Up Team',
        summary: 'Hands-on Sprout Up course module.',
      });
    }
  });

  it('rejects non-object bodies', () => {
    const result = validateCreateCourse('invalid');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toContain('Request body must be a JSON object.');
    }
  });

  it('returns clear validation errors for invalid fields', () => {
    const result = validateCreateCourse({
      title: 'JS',
      track: 'X',
      level: 'expert',
      durationHours: -2,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.length).toBeGreaterThanOrEqual(4);
    }
  });
});
