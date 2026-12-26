export type CourseLevel = 'beginner' | 'intermediate' | 'advanced';

export interface Course {
  id: string;
  title: string;
  track: string;
  level: CourseLevel;
  durationHours: number;
  instructor: string;
  summary: string;
}

export interface CreateCourseInput {
  title: string;
  track: string;
  level: CourseLevel;
  durationHours: number;
  instructor: string;
  summary: string;
}

export const INITIAL_COURSES: Course[] = [
  {
    id: 'cicd-github-actions',
    title: 'CI/CD with GitHub Actions',
    track: 'DevOps',
    level: 'beginner',
    durationHours: 2,
    instructor: 'Sprout Up Team',
    summary: 'From first commit to automated testing, Docker, security scans, and production deploy.',
  },
  {
    id: 'git-for-teams',
    title: 'Git & Pull Requests in Real Teams',
    track: 'Foundations',
    level: 'beginner',
    durationHours: 1.5,
    instructor: 'Sprout Up Team',
    summary: 'Branching strategies, clean commits, code review etiquette, and resolving merge conflicts.',
  },
  {
    id: 'docker-essentials',
    title: 'Docker Essentials for Developers',
    track: 'DevOps',
    level: 'beginner',
    durationHours: 2.5,
    instructor: 'Sprout Up Team',
    summary: 'Images, containers, multi-stage Dockerfiles, Compose, and shipping predictable builds.',
  },
  {
    id: 'ts-backend-testing',
    title: 'Testing TypeScript APIs with Vitest',
    track: 'Backend',
    level: 'intermediate',
    durationHours: 2,
    instructor: 'Sprout Up Team',
    summary: 'Unit tests, Supertest integration tests, coverage thresholds, and fast CI feedback loops.',
  },
  {
    id: 'linux-ssh-basics',
    title: 'Linux & SSH for Fresh Graduates',
    track: 'Infrastructure',
    level: 'beginner',
    durationHours: 2,
    instructor: 'Sprout Up Team',
    summary: 'Deploying safely to a VPS with SSH keys, systemd, firewall basics, and container logs.',
  },
];
