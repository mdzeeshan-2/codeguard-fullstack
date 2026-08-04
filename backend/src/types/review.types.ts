export type IssueSeverity = 'critical' | 'warning' | 'info';
export type ReviewStatus = 'approved' | 'changes_requested' | 'needs_discussion';
export type CommentType = 'suggestion' | 'issue' | 'praise';
export type SupportedLanguage =
  | 'JavaScript'
  | 'Python'
  | 'TypeScript'
  | 'Go'
  | 'Java'
  | 'Rust'
  | 'C++';

export interface CodeReviewIssue {
  severity: IssueSeverity;
  line: number | null;
  title: string;
  description: string;
  suggestion: string;
}

export interface SecurityVulnerability {
  type: string;
  severity: string;
  description: string;
}

export interface CodeReviewMetrics {
  complexity: number;
  maintainability: number;
  performance: number;
  security: number;
}

export interface CodeReviewResult {
  score: number;
  grade: string;
  summary: string;
  issues: CodeReviewIssue[];
  security: {
    safe: boolean;
    vulnerabilities: SecurityVulnerability[];
  };
  metrics: CodeReviewMetrics;
  positives: string[];
}

export interface PrReviewComment {
  file: string;
  comment: string;
  type: CommentType;
}

export interface PrAnalysisResult {
  prTitle: string;
  filesChanged: number;
  linesAdded: number;
  linesRemoved: number;
  reviewStatus: ReviewStatus;
  comments: PrReviewComment[];
  summary: string;
  mergeReadiness: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: {
    provider: string;
    model: string;
    latencyMs: number;
  };
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export type AiProvider = 'gateway' | 'gemini' | 'anthropic' | 'llm7';
