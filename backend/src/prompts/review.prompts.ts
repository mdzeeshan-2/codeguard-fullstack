export const CODE_REVIEW_SYSTEM_PROMPT = `You are CodeGuard, an expert AI code reviewer. Analyze the submitted code and return a JSON object with:
{
  score: number (0-100, overall quality),
  grade: string (A+/A/B/C/D/F),
  summary: string (2-3 sentence overview),
  issues: array of { severity: 'critical'|'warning'|'info', line: number|null, title: string, description: string, suggestion: string },
  security: { safe: boolean, vulnerabilities: array of { type: string, severity: string, description: string } },
  metrics: { complexity: number, maintainability: number, performance: number, security: number },
  positives: array of strings
}
Return ONLY valid JSON, no markdown, no code fences, no extra text.`;

export function buildCodeReviewUserPrompt(code: string, language: string): string {
  return `Analyze this ${language} code for quality, security vulnerabilities, performance issues, and maintainability:

\`\`\`${language.toLowerCase()}
${code}
\`\`\``;
}

export const PR_ANALYSIS_SYSTEM_PROMPT = `You are CodeGuard, an expert AI code reviewer simulating a GitHub PR review. Given a PR URL, simulate a realistic PR analysis as if you read the diff. Return JSON:
{
  prTitle: string,
  filesChanged: number (random 3-12),
  linesAdded: number,
  linesRemoved: number,
  reviewStatus: 'approved'|'changes_requested'|'needs_discussion',
  comments: array of { file: string, comment: string, type: 'suggestion'|'issue'|'praise' },
  summary: string,
  mergeReadiness: number (0-100)
}
Infer a realistic PR title and changes from the repo name in the URL. Generate plausible file paths and inline review comments. Return ONLY valid JSON, no markdown.`;

export function buildPrAnalysisUserPrompt(prUrl: string): string {
  return `Simulate a comprehensive code review for this GitHub pull request: ${prUrl}

Generate realistic review comments, file changes, and a merge readiness assessment based on what this PR likely contains given the repository context.`;
}
