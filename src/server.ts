import { createApp } from './app.js';
import { loadConfig } from './config.js';

const config = loadConfig();
const app = createApp({ config });

const server = app.listen(config.port, '0.0.0.0', () => {
  console.log(
    `[sprout-up] listening on port ${config.port} | env=${config.appEnv} | version=${config.appVersion} | sha=${config.gitSha}`,
  );
});

function shutdown(signal: NodeJS.Signals): void {
  console.log(`[sprout-up] received ${signal}, shutting down gracefully...`);
  server.close((err) => {
    if (err) {
      console.error('[sprout-up] error during shutdown:', err);
      process.exit(1);
    }
    console.log('[sprout-up] server closed cleanly.');
    process.exit(0);
  });

  setTimeout(() => {
    console.error('[sprout-up] forced exit after timeout.');
    process.exit(1);
  }, 10_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
