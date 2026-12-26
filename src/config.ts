export interface AppConfig {
  port: number;
  appEnv: string;
  appVersion: string;
  gitSha: string;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const rawPort = Number(env.PORT ?? '3000');
  const port = Number.isInteger(rawPort) && rawPort > 0 && rawPort <= 65535 ? rawPort : 3000;

  return {
    port,
    appEnv: env.APP_ENV?.trim() || 'local',
    appVersion: env.APP_VERSION?.trim() || '1.0.0-dev',
    gitSha: env.GIT_SHA?.trim() || 'local',
  };
}
