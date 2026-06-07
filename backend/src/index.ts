import 'dotenv/config';
import { config, validateAiConfig } from './config/env.js';
import { createApp } from './app.js';

validateAiConfig();

const app = createApp();

app.listen(config.port, () => {
  console.log(`
  ╔══════════════════════════════════════════╗
  ║          CodeGuard API Server            ║
  ╠══════════════════════════════════════════╣
  ║  Port:      ${String(config.port).padEnd(28)}║
  ║  Provider:  ${config.aiProvider.padEnd(28)}║
  ║  Env:       ${config.nodeEnv.padEnd(28)}║
  ${config.demoMode ? '║  Mode:      demo (mock AI responses)     ║\n' : ''}  ╚══════════════════════════════════════════╝

  Endpoints:
    GET  /api/health
    GET  /api/info
    POST /api/review/code
    POST /api/review/pr
    GET  /api/cicd/workflow
    GET  /api/architecture
  `);
});

export default app;
