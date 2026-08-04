import { z } from 'zod';
import {
  CODE_REVIEW_SYSTEM_PROMPT,
  PR_ANALYSIS_SYSTEM_PROMPT,
  buildCodeReviewUserPrompt,
  buildPrAnalysisUserPrompt,
} from '../prompts/review.prompts.js';
import { config } from '../config/env.js';
import { aiClient } from './ai.service.js';
import { mockCodeReview, mockPrAnalysis } from './mock.service.js';
import { parseAiJson } from '../utils/jsonParser.js';
import type { CodeReviewResult, PrAnalysisResult } from '../types/review.types.js';

const issueSchema = z.object({
  severity: z.enum(['critical', 'warning', 'info']),
  line: z.number().nullable(),
  title: z.string(),
  description: z.string(),
  suggestion: z.string(),
});

const codeReviewResultSchema = z.object({
  score: z.number().min(0).max(100),
  grade: z.string(),
  summary: z.string(),
  issues: z.array(issueSchema),
  security: z.object({
    safe: z.boolean(),
    vulnerabilities: z.array(
      z.object({
        type: z.string(),
        severity: z.string(),
        description: z.string(),
      }),
    ),
  }),
  metrics: z.object({
    complexity: z.number().min(0).max(100),
    maintainability: z.number().min(0).max(100),
    performance: z.number().min(0).max(100),
    security: z.number().min(0).max(100),
  }),
  positives: z.array(z.string()),
});

const prAnalysisResultSchema = z.object({
  prTitle: z.string(),
  filesChanged: z.number().min(1),
  linesAdded: z.number().min(0),
  linesRemoved: z.number().min(0),
  reviewStatus: z.enum(['approved', 'changes_requested', 'needs_discussion']),
  comments: z.array(
    z.object({
      file: z.string(),
      comment: z.string(),
      type: z.enum(['suggestion', 'issue', 'praise']),
    }),
  ),
  summary: z.string(),
  mergeReadiness: z.number().min(0).max(100),
});

export async function analyzeCode(code: string, language: string) {
  if (!config.demoMode) {
    try {
      const userPrompt = buildCodeReviewUserPrompt(code, language);
      const aiResult = await aiClient.complete(CODE_REVIEW_SYSTEM_PROMPT, userPrompt);
      const parsed = parseAiJson<unknown>(aiResult.content);
      const validated = codeReviewResultSchema.parse(parsed);

      return {
        result: validated as CodeReviewResult,
        meta: {
          provider: aiResult.provider,
          model: aiResult.model,
          latencyMs: aiResult.latencyMs,
        },
      };
    } catch (err) {
      console.error('AI code review failed, falling back to mock:', err instanceof Error ? err.message : err);
    }
  }

  return {
    result: mockCodeReview(code, language),
    meta: { provider: 'demo', model: 'mock', latencyMs: 120 },
  };
}

export async function analyzePullRequest(prUrl: string) {
  if (!config.demoMode) {
    try {
      const userPrompt = buildPrAnalysisUserPrompt(prUrl);
      const aiResult = await aiClient.complete(PR_ANALYSIS_SYSTEM_PROMPT, userPrompt);
      const parsed = parseAiJson<unknown>(aiResult.content);
      const validated = prAnalysisResultSchema.parse(parsed);

      return {
        result: validated as PrAnalysisResult,
        meta: {
          provider: aiResult.provider,
          model: aiResult.model,
          latencyMs: aiResult.latencyMs,
        },
      };
    } catch (err) {
      console.error('AI PR analysis failed, falling back to mock:', err instanceof Error ? err.message : err);
    }
  }

  return {
    result: mockPrAnalysis(prUrl),
    meta: { provider: 'demo', model: 'mock', latencyMs: 95 },
  };
}
