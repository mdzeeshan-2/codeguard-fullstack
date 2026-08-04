/// <reference types="vite/client" />

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type CSSProperties,
} from 'react';

/* ─── Types ─── */
type Language = 'JavaScript' | 'Python' | 'TypeScript' | 'Go' | 'Java' | 'Rust' | 'C++';
type IssueSeverity = 'critical' | 'warning' | 'info';
type NavSection = 'hero' | 'review' | 'pr' | 'architecture' | 'cicd';

interface CodeReviewIssue {
  severity: IssueSeverity;
  line: number | null;
  title: string;
  description: string;
  suggestion: string;
}

interface CodeReviewResult {
  score: number;
  grade: string;
  summary: string;
  issues: CodeReviewIssue[];
  security: { safe: boolean; vulnerabilities: Array<{ type: string; severity: string; description: string }> };
  metrics: { complexity: number; maintainability: number; performance: number; security: number };
  positives: string[];
}

interface PrAnalysisResult {
  prTitle: string;
  filesChanged: number;
  linesAdded: number;
  linesRemoved: number;
  reviewStatus: 'approved' | 'changes_requested' | 'needs_discussion';
  comments: Array<{ file: string; comment: string; type: 'suggestion' | 'issue' | 'praise' }>;
  summary: string;
  mergeReadiness: number;
}

interface ArchitectureNode {
  id: string;
  icon: string;
  title: string;
  description: string;
}

const LANGUAGES: Language[] = ['JavaScript', 'Python', 'TypeScript', 'Go', 'Java', 'Rust', 'C++'];
// Local dev uses the Vite proxy (empty base); production falls back to the live API.
const API_BASE =
  import.meta.env.VITE_API_URL ||
  (window.location.hostname === 'localhost' ? '' : 'https://mdzeeshan-codeguard-api.vercel.app');

const SAMPLE_CODE = `function processUserInput(input) {
  const query = "SELECT * FROM users WHERE id = " + input;
  return db.execute(query);
}`;

const NAV_ITEMS: { id: NavSection; label: string; href: string }[] = [
  { id: 'review', label: 'Review', href: '#review' },
  { id: 'pr', label: 'PR Analysis', href: '#pr' },
  { id: 'architecture', label: 'Architecture', href: '#architecture' },
  { id: 'cicd', label: 'CI/CD', href: '#cicd' },
];

const ARCH_FLOW: ArchitectureNode[] = [
  { id: 'webhook', icon: '🔗', title: 'GitHub Webhook', description: 'Receives push & PR events' },
  { id: 'gateway', icon: '🌐', title: 'API Gateway', description: 'Rate limiting & auth' },
  { id: 'orchestrator', icon: '⚙️', title: 'Review Orchestrator', description: 'Coordinates review pipeline' },
  { id: 'analyzer', icon: '🔍', title: 'Code Analyzer', description: 'AST parsing & lint rules' },
  { id: 'scanner', icon: '🛡️', title: 'Security Scanner', description: 'CVE & OWASP detection' },
  { id: 'differ', icon: '📊', title: 'PR Differ', description: 'Diff extraction & context' },
  { id: 'ai', icon: '🤖', title: 'AI Engine (Claude)', description: 'LLM-powered review' },
  { id: 'db', icon: '🗄️', title: 'Results DB', description: 'PostgreSQL persistence' },
  { id: 'notify', icon: '📬', title: 'Notification Service', description: 'Slack, email, GitHub' },
];

const BADGES = ['Docker', 'Kubernetes', 'GitHub Actions', 'Prometheus', 'Grafana', 'Redis', 'PostgreSQL', 'Terraform'];

const DEFAULT_YAML = `name: CodeGuard PR Review
on:
  pull_request:
    types: [opened, synchronize, reopened]
jobs:
  codeguard-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npx codeguard-cli scan --pr \${{ github.event.pull_request.number }}`;

/* ─── CSS Keyframes (injected once) ─── */
const GLOBAL_STYLES = `
  @keyframes scanline {
    0% { transform: translateY(-100%); }
    100% { transform: translateY(100vh); }
  }
  @keyframes dotFlow {
    0% { offset-distance: 0%; opacity: 0; }
    10% { opacity: 1; }
    90% { opacity: 1; }
    100% { offset-distance: 100%; opacity: 0; }
  }
  @keyframes gaugeFill {
    from { stroke-dashoffset: 283; }
  }
  @keyframes typing {
    from { width: 0; }
    to { width: 100%; }
  }
  .grid-bg {
    background-image:
      linear-gradient(rgba(0,255,136,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0,255,136,0.03) 1px, transparent 1px);
    background-size: 40px 40px;
  }
  .scanline::after {
    content: '';
    position: fixed;
    top: 0; left: 0; right: 0;
    height: 2px;
    background: linear-gradient(90deg, transparent, rgba(0,255,136,0.08), transparent);
    animation: scanline 8s linear infinite;
    pointer-events: none;
    z-index: 9999;
  }
  .glass {
    background: rgba(15, 20, 28, 0.75);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(0, 255, 136, 0.12);
  }
  .glass-active {
    border-color: rgba(0, 255, 136, 0.4);
    box-shadow: 0 0 20px rgba(0, 255, 136, 0.08);
  }
  .nav-glow {
    text-shadow: 0 0 12px rgba(0, 255, 136, 0.6);
    color: #00ff88 !important;
  }
  .typing-text {
    overflow: hidden;
    white-space: nowrap;
    animation: typing 1.5s steps(40) forwards;
    border-right: 2px solid #00ff88;
  }
`;

/* ─── Helpers ─── */
function gradeColor(grade: string): string {
  if (grade.startsWith('A')) return '#00ff88';
  if (grade.startsWith('B')) return '#22d3ee';
  if (grade.startsWith('C')) return '#f59e0b';
  return '#ef4444';
}

function severityColor(s: IssueSeverity): string {
  if (s === 'critical') return '#ef4444';
  if (s === 'warning') return '#f59e0b';
  return '#64748b';
}

function statusColor(s: PrAnalysisResult['reviewStatus']): string {
  if (s === 'approved') return '#00ff88';
  if (s === 'changes_requested') return '#ef4444';
  return '#f59e0b';
}

function statusLabel(s: PrAnalysisResult['reviewStatus']): string {
  if (s === 'approved') return 'Approved';
  if (s === 'changes_requested') return 'Changes Requested';
  return 'Needs Discussion';
}

async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.error?.message ?? 'Request failed');
  }
  return json.data as T;
}

async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.error?.message ?? 'Request failed');
  }
  return json.data as T;
}

/* ─── Sub-components (inline in same file) ─── */
function CountUp({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / 60;
    const id = setInterval(() => {
      start += step;
      if (start >= target) {
        setVal(target);
        clearInterval(id);
      } else {
        setVal(Math.floor(start));
      }
    }, 30);
    return () => clearInterval(id);
  }, [target]);
  return (
    <span>
      {val.toLocaleString()}
      {suffix}
    </span>
  );
}

function ScoreGauge({ score, grade }: { score: number; grade: string }) {
  const color = gradeColor(grade);
  const circumference = 283;
  const offset = circumference - (score / 100) * circumference;
  return (
    <div className="relative flex flex-col items-center">
      <svg width="120" height="120" viewBox="0 0 100 100" className="-rotate-90">
        <circle cx="50" cy="50" r="45" fill="none" stroke="#1e293b" strokeWidth="8" />
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ animation: 'gaugeFill 1.2s ease-out forwards', transition: 'stroke-dashoffset 1s' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-heading text-3xl font-bold" style={{ color }}>
          {score}
        </span>
        <span className="font-mono text-sm text-slate-400">{grade}</span>
      </div>
    </div>
  );
}

function MetricBar({ label, value }: { label: string; value: number }) {
  const color = value >= 70 ? '#00ff88' : value >= 40 ? '#f59e0b' : '#ef4444';
  return (
    <div className="mb-3">
      <div className="mb-1 flex justify-between font-mono text-xs">
        <span className="text-slate-400">{label}</span>
        <span style={{ color }}>{value}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{ width: `${value}%`, background: color }}
        />
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <div className="flex items-center justify-center gap-3 py-8">
      <div
        className="h-8 w-8 animate-spin rounded-full border-2 border-transparent"
        style={{ borderTopColor: '#00ff88', borderRightColor: '#00ff8844' }}
      />
      <span className="font-mono text-sm text-accent">Analyzing code...</span>
    </div>
  );
}

function ErrorCard({ message }: { message: string }) {
  return (
    <div className="glass rounded-lg border border-critical/40 p-4">
      <p className="font-mono text-sm text-critical">⚠ {message}</p>
    </div>
  );
}

function SkeletonBlock({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-slate-800/60 ${className}`} />;
}

/* ─── Main App ─── */
export default function App() {
  const [activeNav, setActiveNav] = useState<NavSection>('hero');
  const [code, setCode] = useState(SAMPLE_CODE);
  const [language, setLanguage] = useState<Language>('JavaScript');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewResult, setReviewResult] = useState<CodeReviewResult | null>(null);
  const [expandedIssues, setExpandedIssues] = useState<Set<number>>(new Set());
  const [typedSummary, setTypedSummary] = useState('');

  const [prUrl, setPrUrl] = useState('https://github.com/facebook/react/pull/12345');
  const [prLoading, setPrLoading] = useState(false);
  const [prError, setPrError] = useState('');
  const [prResult, setPrResult] = useState<PrAnalysisResult | null>(null);
  const [typedPrSummary, setTypedPrSummary] = useState('');

  const [workflowYaml, setWorkflowYaml] = useState(DEFAULT_YAML);
  const [copied, setCopied] = useState(false);

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  /* Google Fonts */
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&family=JetBrains+Mono:wght@400;500;600&family=Syne:wght@600;700;800&display=swap';
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  /* Fetch CI/CD YAML from backend */
  useEffect(() => {
    apiGet<{ yaml: string }>('/api/cicd/workflow')
      .then((d) => setWorkflowYaml(d.yaml))
      .catch(() => {});
  }, []);

  /* Scroll spy */
  useEffect(() => {
    const handler = () => {
      const sections: NavSection[] = ['review', 'pr', 'architecture', 'cicd'];
      for (const id of sections) {
        const el = sectionRefs.current[id];
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 120 && rect.bottom > 120) {
            setActiveNav(id);
            return;
          }
        }
      }
      if (window.scrollY < 300) setActiveNav('hero');
    };
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  /* Typing animation for summaries */
  const typeText = useCallback((text: string, setter: (s: string) => void) => {
    setter('');
    let i = 0;
    const id = setInterval(() => {
      if (i <= text.length) {
        setter(text.slice(0, i));
        i++;
      } else {
        clearInterval(id);
      }
    }, 18);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (reviewResult?.summary) return typeText(reviewResult.summary, setTypedSummary);
  }, [reviewResult, typeText]);

  useEffect(() => {
    if (prResult?.summary) return typeText(prResult.summary, setTypedPrSummary);
  }, [prResult, typeText]);

  const scrollTo = (href: string, id: NavSection) => {
    setActiveNav(id);
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleReview = async (e: FormEvent) => {
    e.preventDefault();
    setReviewLoading(true);
    setReviewError('');
    setReviewResult(null);
    try {
      const data = await apiPost<CodeReviewResult>('/api/review/code', { code, language });
      setReviewResult(data);
      setExpandedIssues(new Set());
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setReviewLoading(false);
    }
  };

  const handlePr = async (e: FormEvent) => {
    e.preventDefault();
    setPrLoading(true);
    setPrError('');
    setPrResult(null);
    try {
      const data = await apiPost<PrAnalysisResult>('/api/review/pr', { prUrl });
      setPrResult(data);
    } catch (err) {
      setPrError(err instanceof Error ? err.message : 'PR analysis failed');
    } finally {
      setPrLoading(false);
    }
  };

  const copyYaml = () => {
    navigator.clipboard.writeText(workflowYaml);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleIssue = (idx: number) => {
    setExpandedIssues((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <div className="scanline grid-bg min-h-screen bg-bg font-body text-slate-200">
      <style dangerouslySetInnerHTML={{ __html: GLOBAL_STYLES }} />

      {/* ── Navbar ── */}
      <nav className="glass fixed left-0 right-0 top-0 z-50 border-b border-accent/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <button
            onClick={() => scrollTo('#hero', 'hero')}
            className="font-heading text-lg font-bold text-accent sm:text-xl"
          >
            ⬡ CodeGuard
          </button>
          <div className="flex gap-1 sm:gap-4">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollTo(item.href, item.id)}
                className={`rounded px-2 py-1 font-mono text-xs transition-all sm:px-3 sm:text-sm ${
                  activeNav === item.id ? 'nav-glow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section id="hero" ref={(el) => { sectionRefs.current.hero = el; }} className="relative px-4 pb-20 pt-28 sm:px-6 sm:pt-36">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="font-heading text-5xl font-extrabold tracking-tight sm:text-7xl">
            <span className="text-accent" style={{ textShadow: '0 0 40px rgba(0,255,136,0.3)' }}>
              CodeGuard
            </span>
            <span className="ml-1 inline-block w-3 animate-blink bg-accent sm:w-4" style={{ height: '0.85em' }} />
          </h1>
          <p className="mt-4 font-body text-base text-slate-400 sm:text-lg">
            Agentic AI-Powered Code Review • Security Scanning • PR Analysis
          </p>

          <div className="glass mx-auto mt-10 flex max-w-2xl flex-wrap items-center justify-center gap-4 rounded-xl px-6 py-4 sm:gap-8">
            <div className="text-center">
              <p className="font-heading text-2xl font-bold text-accent sm:text-3xl">
                <CountUp target={1240} />
              </p>
              <p className="font-mono text-xs text-slate-500">PRs Reviewed</p>
            </div>
            <div className="hidden h-8 w-px bg-accent/20 sm:block" />
            <div className="text-center">
              <p className="font-heading text-2xl font-bold text-warning sm:text-3xl">
                <CountUp target={3892} />
              </p>
              <p className="font-mono text-xs text-slate-500">Bugs Caught</p>
            </div>
            <div className="hidden h-8 w-px bg-accent/20 sm:block" />
            <div className="text-center">
              <p className="font-heading text-2xl font-bold text-accent sm:text-3xl">
                <CountUp target={98.2} suffix="%" />
              </p>
              <p className="font-mono text-xs text-slate-500">Accuracy</p>
            </div>
          </div>

          <button
            onClick={() => scrollTo('#review', 'review')}
            className="mt-10 inline-flex items-center gap-2 rounded-lg px-8 py-3 font-mono text-sm font-medium text-bg transition-all hover:scale-105"
            style={{
              background: 'linear-gradient(135deg, #00ff88, #00cc6a)',
              boxShadow: '0 0 30px rgba(0,255,136,0.25)',
            }}
          >
            Start Code Review →
          </button>
        </div>
      </section>

      {/* ── Code Review Tool ── */}
      <section
        id="review"
        ref={(el) => { sectionRefs.current.review = el; }}
        className="px-4 py-16 sm:px-6"
      >
        <div className="mx-auto max-w-5xl">
          <h2 className="font-heading mb-2 text-3xl font-bold text-white sm:text-4xl">Code Review Tool</h2>
          <p className="mb-8 font-mono text-sm text-slate-500">Live AI analysis powered by CodeGuard backend</p>

          <form onSubmit={handleReview} className="glass glass-active rounded-xl p-4 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <label className="font-mono text-xs text-slate-400">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="glass rounded border border-accent/20 bg-transparent px-3 py-1.5 font-mono text-sm text-accent outline-none"
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l} className="bg-bg">
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              rows={12}
              spellCheck={false}
              className="w-full resize-y rounded-lg border border-accent/10 bg-[#060810] p-4 font-mono text-sm leading-relaxed text-slate-300 outline-none focus:border-accent/30"
              placeholder="Paste your code here..."
            />

            <button
              type="submit"
              disabled={reviewLoading}
              className="mt-4 flex items-center gap-2 rounded-lg px-6 py-2.5 font-mono text-sm font-medium transition-all disabled:opacity-50"
              style={{ background: '#00ff8822', color: '#00ff88', border: '1px solid #00ff8844' }}
            >
              {reviewLoading ? 'Analyzing...' : 'Analyze Code'}
            </button>
          </form>

          {reviewLoading && <Spinner />}
          {reviewError && <div className="mt-4"><ErrorCard message={reviewError} /></div>}

          {reviewResult && (
            <div className="mt-8 animate-fadeUp space-y-6">
              <div className="glass grid gap-6 rounded-xl p-6 sm:grid-cols-[auto_1fr]">
                <ScoreGauge score={reviewResult.score} grade={reviewResult.grade} />
                <div>
                  <p className="mb-2 font-mono text-xs uppercase tracking-widest text-accent">Summary</p>
                  <p className="font-body text-sm leading-relaxed text-slate-300">
                    {typedSummary}
                    <span className="animate-blink text-accent">▌</span>
                  </p>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {(['complexity', 'maintainability', 'performance', 'security'] as const).map((k) => (
                      <MetricBar key={k} label={k.charAt(0).toUpperCase() + k.slice(1)} value={reviewResult.metrics[k]} />
                    ))}
                  </div>
                </div>
              </div>

              {/* Issues */}
              <div className="glass rounded-xl p-6">
                <h3 className="font-heading mb-4 text-lg font-semibold">
                  Issues <span className="font-mono text-sm text-slate-500">({reviewResult.issues.length})</span>
                </h3>
                {reviewResult.issues.length === 0 ? (
                  <p className="font-mono text-sm text-accent">✓ No issues found</p>
                ) : (
                  <div className="space-y-2">
                    {reviewResult.issues.map((issue, i) => (
                      <div
                        key={i}
                        className="cursor-pointer rounded-lg border border-slate-800 p-3 transition-colors hover:border-accent/20"
                        onClick={() => toggleIssue(i)}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className="mt-0.5 shrink-0 rounded px-2 py-0.5 font-mono text-xs uppercase"
                            style={{ background: `${severityColor(issue.severity)}22`, color: severityColor(issue.severity) }}
                          >
                            {issue.severity}
                          </span>
                          <div className="flex-1">
                            <p className="font-mono text-sm font-medium text-slate-200">
                              {issue.line != null && <span className="mr-2 text-slate-500">L{issue.line}</span>}
                              {issue.title}
                            </p>
                            {expandedIssues.has(i) && (
                              <div className="mt-2 space-y-1 font-mono text-xs text-slate-400">
                                <p>{issue.description}</p>
                                <p className="text-accent">→ {issue.suggestion}</p>
                              </div>
                            )}
                          </div>
                          <span className="text-slate-600">{expandedIssues.has(i) ? '▲' : '▼'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Security */}
              <div className="glass rounded-xl p-6">
                <h3 className="font-heading mb-4 text-lg font-semibold">Security</h3>
                {reviewResult.security.safe ? (
                  <div className="flex items-center gap-2 font-mono text-sm text-accent">
                    <span className="text-xl">🛡️</span> No vulnerabilities detected
                  </div>
                ) : (
                  <div className="space-y-2">
                    {reviewResult.security.vulnerabilities.map((v, i) => (
                      <div key={i} className="rounded border border-critical/30 bg-critical/5 p-3">
                        <p className="font-mono text-sm font-medium text-critical">{v.type}</p>
                        <p className="mt-1 font-mono text-xs text-slate-400">{v.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Positives */}
              {reviewResult.positives.length > 0 && (
                <div className="glass rounded-xl p-6">
                  <h3 className="font-heading mb-3 text-lg font-semibold">Positives</h3>
                  <ul className="space-y-2">
                    {reviewResult.positives.map((p, i) => (
                      <li key={i} className="flex items-start gap-2 font-mono text-sm text-slate-300">
                        <span className="text-accent">✓</span> {p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ── PR Analysis ── */}
      <section id="pr" ref={(el) => { sectionRefs.current.pr = el; }} className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-heading mb-2 text-3xl font-bold text-white sm:text-4xl">PR Analysis</h2>
          <p className="mb-8 font-mono text-sm text-slate-500">Simulate an AI-powered GitHub pull request review</p>

          <form onSubmit={handlePr} className="glass rounded-xl p-4 sm:p-6">
            <input
              type="url"
              value={prUrl}
              onChange={(e) => setPrUrl(e.target.value)}
              placeholder="https://github.com/org/repo/pull/123"
              className="w-full rounded-lg border border-accent/10 bg-[#060810] px-4 py-3 font-mono text-sm text-slate-300 outline-none focus:border-accent/30"
            />
            <button
              type="submit"
              disabled={prLoading}
              className="mt-4 rounded-lg px-6 py-2.5 font-mono text-sm font-medium transition-all disabled:opacity-50"
              style={{ background: '#00ff8822', color: '#00ff88', border: '1px solid #00ff8844' }}
            >
              {prLoading ? 'Simulating...' : 'Simulate PR Review'}
            </button>
          </form>

          {prLoading && (
            <div className="mt-6 space-y-3">
              <SkeletonBlock className="h-6 w-2/3" />
              <SkeletonBlock className="h-4 w-full" />
              <SkeletonBlock className="h-4 w-5/6" />
              <SkeletonBlock className="h-32 w-full" />
            </div>
          )}
          {prError && <div className="mt-4"><ErrorCard message={prError} /></div>}

          {prResult && (
            <div className="glass mt-8 animate-fadeUp rounded-xl border border-slate-800 p-6">
              {/* PR Header */}
              <div className="mb-6 border-b border-slate-800 pb-4">
                <h3 className="font-heading text-xl font-bold text-white">{prResult.prTitle}</h3>
                <div className="mt-2 flex flex-wrap gap-4 font-mono text-xs text-slate-400">
                  <span>{prResult.filesChanged} files changed</span>
                  <span className="text-accent">+{prResult.linesAdded}</span>
                  <span className="text-critical">-{prResult.linesRemoved}</span>
                  <span
                    className="rounded px-2 py-0.5 font-medium"
                    style={{ background: `${statusColor(prResult.reviewStatus)}22`, color: statusColor(prResult.reviewStatus) }}
                  >
                    {statusLabel(prResult.reviewStatus)}
                  </span>
                </div>
              </div>

              {/* Merge Readiness */}
              <div className="mb-6">
                <div className="mb-1 flex justify-between font-mono text-xs">
                  <span className="text-slate-400">Merge Readiness</span>
                  <span className="text-accent">{prResult.mergeReadiness}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-accent transition-all duration-1000"
                    style={{ width: `${prResult.mergeReadiness}%` }}
                  />
                </div>
              </div>

              {/* Summary */}
              <p className="mb-6 font-body text-sm leading-relaxed text-slate-300">
                {typedPrSummary}
                <span className="animate-blink text-accent">▌</span>
              </p>

              {/* Comments */}
              <div className="space-y-3">
                <p className="font-mono text-xs uppercase tracking-widest text-slate-500">Review Comments</p>
                {prResult.comments.map((c, i) => (
                  <div key={i} className="rounded-lg border border-slate-800 bg-[#060810] p-4">
                    <p className="font-mono text-xs text-accent">{c.file}</p>
                    <p className="mt-2 font-mono text-sm text-slate-300">{c.comment}</p>
                    <span
                      className="mt-2 inline-block rounded px-2 py-0.5 font-mono text-xs"
                      style={{
                        background: c.type === 'praise' ? '#00ff8822' : c.type === 'issue' ? '#ef444422' : '#f59e0b22',
                        color: c.type === 'praise' ? '#00ff88' : c.type === 'issue' ? '#ef4444' : '#f59e0b',
                      }}
                    >
                      {c.type}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Architecture ── */}
      <section id="architecture" ref={(el) => { sectionRefs.current.architecture = el; }} className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-heading mb-2 text-3xl font-bold text-white sm:text-4xl">Architecture</h2>
          <p className="mb-8 font-mono text-sm text-slate-500">
            Production Architecture (Implementation available on GitHub)
          </p>

          <div className="glass overflow-x-auto rounded-xl p-6">
            <div className="flex min-w-[700px] flex-wrap items-center justify-center gap-2">
              {ARCH_FLOW.map((node, i) => (
                <div key={node.id} className="flex items-center">
                  <div
                    className="glass w-36 rounded-lg p-3 text-center transition-all hover:glass-active"
                    style={{ animationDelay: `${i * 0.1}s` } as CSSProperties}
                  >
                    <div className="text-2xl">{node.icon}</div>
                    <p className="mt-1 font-mono text-xs font-medium text-accent">{node.title}</p>
                    <p className="mt-0.5 font-mono text-[10px] leading-tight text-slate-500">{node.description}</p>
                  </div>
                  {i < ARCH_FLOW.length - 1 && (
                    <div className="mx-1 flex items-center">
                      <svg width="32" height="12" viewBox="0 0 32 12">
                        <line x1="0" y1="6" x2="28" y2="6" stroke="#00ff8844" strokeWidth="1" strokeDasharray="4 3" />
                        <circle r="2" fill="#00ff88" cx="16" cy="6">
                          <animate attributeName="cx" values="0;32;0" dur="2s" repeatCount="indefinite" />
                          <animate attributeName="opacity" values="0;1;0" dur="2s" repeatCount="indefinite" />
                        </circle>
                        <polygon points="28,3 32,6 28,9" fill="#00ff8844" />
                      </svg>
                    </div>
                  )}
                  {/* Branch after orchestrator */}
                  {node.id === 'orchestrator' && (
                    <div className="mx-1 font-mono text-[10px] text-slate-600">|</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {BADGES.map((b) => (
              <span
                key={b}
                className="glass rounded-full px-4 py-1.5 font-mono text-xs text-slate-400 transition-colors hover:text-accent"
              >
                {b}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── CI/CD ── */}
      <section id="cicd" ref={(el) => { sectionRefs.current.cicd = el; }} className="px-4 py-16 pb-24 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-heading mb-2 text-3xl font-bold text-white sm:text-4xl">GitHub Actions CI/CD</h2>
          <p className="mb-8 font-mono text-sm text-slate-500">
            This CI/CD pipeline integrates CodeGuard directly into your GitHub workflow
          </p>

          <div className="glass relative rounded-xl">
            <button
              onClick={copyYaml}
              className="absolute right-4 top-4 z-10 rounded px-3 py-1 font-mono text-xs transition-all"
              style={{
                background: copied ? '#00ff8833' : '#ffffff11',
                color: copied ? '#00ff88' : '#94a3b8',
                border: '1px solid #ffffff22',
              }}
            >
              {copied ? 'Copied!' : 'Copy YAML'}
            </button>
            <pre className="overflow-x-auto p-6 pt-12 font-mono text-xs leading-relaxed text-slate-300">
              {workflowYaml.split('\n').map((line, i) => (
                <div key={i} className="flex">
                  <span className="mr-4 inline-block w-6 shrink-0 select-none text-right text-slate-600">
                    {i + 1}
                  </span>
                  <span
                    dangerouslySetInnerHTML={{
                      __html: line
                        .replace(/^(name:|on:|jobs:|steps:|env:)/, '<span style="color:#00ff88">$1</span>')
                        .replace(/(uses:|run:|with:)/g, '<span style="color:#f59e0b">$1</span>')
                        .replace(/('\${{.*?}}')/g, '<span style="color:#ef4444">$1</span>')
                        .replace(/(#.*)/, '<span style="color:#64748b">$1</span>'),
                    }}
                  />
                </div>
              ))}
            </pre>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-accent/10 py-6 text-center font-mono text-xs text-slate-600">
        CodeGuard © 2026 — Md Zeeshan
      </footer>
    </div>
  );
}
