import express, { type Express } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig, type AppConfig } from './config.js';
import { INITIAL_COURSES, type Course } from './data/courses.js';
import { createCoursesRouter } from './routes/courses.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface CreateAppOptions {
  config?: AppConfig;
  initialCourses?: Course[];
}

export function createApp(options: CreateAppOptions = {}): Express {
  const config = options.config ?? loadConfig();
  const app = express();
  const startedAt = Date.now();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'sprout-up-cicd-demo',
      version: config.appVersion,
      commit: config.gitSha,
      environment: config.appEnv,
      uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/version', (_req, res) => {
    res.json({
      service: 'sprout-up-cicd-demo',
      version: config.appVersion,
      commit: config.gitSha,
      environment: config.appEnv,
    });
  });

  app.use('/api/courses', createCoursesRouter(options.initialCourses ?? INITIAL_COURSES));

  const publicDir = path.resolve(__dirname, '../public');
  app.use(express.static(publicDir));

  app.use((req, res) => {
    res.status(404).json({
      error: `Route not found: ${req.method} ${req.path}`,
    });
  });

  return app;
}
