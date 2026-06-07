import type { CodeReviewResult, PrAnalysisResult } from '../types/review.types.js';

export function mockCodeReview(code: string, language: string): CodeReviewResult {
  const hasSqlInjection = /SELECT.*\+.*input|execute\s*\(\s*query/i.test(code);

  return {
    score: hasSqlInjection ? 42 : 78,
    grade: hasSqlInjection ? 'F' : 'B+',
    summary: hasSqlInjection
      ? `Critical security issues detected in this ${language} snippet. SQL injection via string concatenation is a severe vulnerability that must be fixed before deployment.`
      : `This ${language} code is generally readable with room for improvement. Consider adding input validation, error handling, and following language-specific best practices.`,
    issues: hasSqlInjection
      ? [
          {
            severity: 'critical',
            line: 2,
            title: 'SQL Injection vulnerability',
            description:
              'User input is concatenated directly into a SQL query, allowing attackers to execute arbitrary SQL.',
            suggestion: 'Use parameterized queries or an ORM (e.g. prepared statements with ? placeholders).',
          },
          {
            severity: 'warning',
            line: 1,
            title: 'Missing input validation',
            description: 'The function accepts raw input without type or format checks.',
            suggestion: 'Validate and sanitize input before use. Reject unexpected types early.',
          },
        ]
      : [
          {
            severity: 'info',
            line: 1,
            title: 'Consider explicit return types',
            description: 'Adding type annotations improves maintainability in typed codebases.',
            suggestion: 'Add return type annotations and document expected parameters.',
          },
        ],
    security: {
      safe: !hasSqlInjection,
      vulnerabilities: hasSqlInjection
        ? [
            {
              type: 'SQL Injection (CWE-89)',
              severity: 'critical',
              description: 'Unsanitized user input in SQL query construction.',
            },
          ]
        : [],
    },
    metrics: {
      complexity: hasSqlInjection ? 65 : 35,
      maintainability: hasSqlInjection ? 40 : 72,
      performance: 68,
      security: hasSqlInjection ? 15 : 80,
    },
    positives: hasSqlInjection
      ? ['Function has a clear, single responsibility']
      : ['Clean function structure', 'Readable naming conventions'],
  };
}

export function mockPrAnalysis(prUrl: string): PrAnalysisResult {
  const repoMatch = prUrl.match(/github\.com\/([^/]+\/[^/]+)/);
  const repo = repoMatch?.[1] ?? 'org/repo';

  return {
    prTitle: `feat: improve error handling in ${repo.split('/')[1]}`,
    filesChanged: 8,
    linesAdded: 142,
    linesRemoved: 37,
    reviewStatus: 'changes_requested',
    comments: [
      {
        file: 'src/utils/parser.ts',
        comment: 'Consider adding unit tests for edge cases in the JSON parser.',
        type: 'suggestion',
      },
      {
        file: 'src/api/routes.ts',
        comment: 'Missing rate limiting on the new POST endpoint — recommend adding middleware.',
        type: 'issue',
      },
      {
        file: 'src/services/auth.ts',
        comment: 'Nice refactor! Token refresh logic is much cleaner now.',
        type: 'praise',
      },
    ],
    summary: `This PR introduces solid improvements to ${repo} but needs a few changes before merge. Address the missing rate limiting and add test coverage for the parser module.`,
    mergeReadiness: 72,
  };
}
