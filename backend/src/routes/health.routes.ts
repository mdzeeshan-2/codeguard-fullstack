import { Router } from 'express';
import { config } from '../config/env.js';
import { ARCHITECTURE, CODEGUARD_WORKFLOW_YAML } from '../data/staticContent.js';
import type { ApiSuccessResponse } from '../types/review.types.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    data: {
      service: 'CodeGuard API',
      version: '1.0.0',
      status: 'healthy',
      aiProvider: config.demoMode ? 'demo' : config.aiProvider,
      demoMode: config.demoMode,
      gatewayTokenPresent: config.gateway.token.length > 10,
      timestamp: new Date().toISOString(),
    },
  });
});

router.get('/info', (_req, res) => {
  const body: ApiSuccessResponse<{
    name: string;
    description: string;
    endpoints: string[];
    aiProvider: string;
  }> = {
    success: true,
    data: {
      name: 'CodeGuard',
      description: 'Agentic AI-Powered Code Review • Security Scanning • PR Analysis',
      endpoints: [
        'POST /api/review/code',
        'POST /api/review/pr',
        'GET /api/cicd/workflow',
        'GET /api/architecture',
        'GET /api/health',
      ],
      aiProvider: config.aiProvider,
    },
  };
  res.json(body);
});

export default router;

export const cicdRouter = Router();

cicdRouter.get('/workflow', (_req, res) => {
  const body: ApiSuccessResponse<{ yaml: string; caption: string }> = {
    success: true,
    data: {
      yaml: CODEGUARD_WORKFLOW_YAML,
      caption: 'This CI/CD pipeline integrates CodeGuard directly into your GitHub workflow',
    },
  };
  res.json(body);
});

export const architectureRouter = Router();

architectureRouter.get('/', (_req, res) => {
  const body: ApiSuccessResponse<typeof ARCHITECTURE> = {
    success: true,
    data: ARCHITECTURE,
  };
  res.json(body);
});
