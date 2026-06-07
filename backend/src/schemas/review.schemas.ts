import { z } from 'zod';

const supportedLanguages = [
  'JavaScript',
  'Python',
  'TypeScript',
  'Go',
  'Java',
  'Rust',
  'C++',
] as const;

export const codeReviewRequestSchema = z.object({
  code: z
    .string()
    .min(1, 'Code cannot be empty')
    .max(50_000, 'Code exceeds maximum length of 50,000 characters'),
  language: z.enum(supportedLanguages, {
    errorMap: () => ({ message: 'Unsupported programming language' }),
  }),
});

export const prAnalysisRequestSchema = z.object({
  prUrl: z
    .string()
    .url('Must be a valid URL')
    .regex(
      /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/\d+\/?$/,
      'Must be a valid GitHub PR URL (e.g. https://github.com/org/repo/pull/123)',
    ),
});

export type CodeReviewRequest = z.infer<typeof codeReviewRequestSchema>;
export type PrAnalysisRequest = z.infer<typeof prAnalysisRequestSchema>;
