import { z } from 'zod';
import type { AiProvider } from '../types/review.types.js';

function requireEnv(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  AI_PROVIDER: z.enum(['gateway', 'gemini', 'anthropic']).default('gateway'),
  AI_GATEWAY_API_KEY: z.string().optional(),
  GATEWAY_MODEL: z.string().default('openai/gpt-5.4'),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default('gemini-2.0-flash'),
  ANTHROPIC_API_KEY: z.string().optional(),
  ANTHROPIC_MODEL: z.string().default('claude-sonnet-4-20250514'),
  RATE_LIMIT_MAX: z.coerce.number().default(30),
  DEMO_MODE: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const env = parsed.data;

function isPlaceholderKey(key: string | undefined): boolean {
  if (!key) return true;
  const placeholders = ['your_gemini_api_key_here', 'your_anthropic_api_key_here', 'sk-ant-...your_key_here'];
  return placeholders.some((p) => key.includes(p)) || key.length < 10;
}

/**
 * Vercel AI Gateway auth: an explicit AI_GATEWAY_API_KEY, or the OIDC token
 * that Vercel injects into deployed functions automatically.
 */
function gatewayToken(): string {
  return env.AI_GATEWAY_API_KEY ?? process.env.VERCEL_OIDC_TOKEN ?? '';
}

/**
 * Picks the first AI provider with working credentials.
 * Explicit AI_PROVIDER choice wins when its key is present.
 * Returns null when no credentials exist anywhere (demo mode).
 */
function resolveProvider(): AiProvider | null {
  if (env.AI_PROVIDER === 'gemini' && !isPlaceholderKey(env.GEMINI_API_KEY)) return 'gemini';
  if (env.AI_PROVIDER === 'anthropic' && !isPlaceholderKey(env.ANTHROPIC_API_KEY)) return 'anthropic';
  if (gatewayToken().length > 10) return 'gateway';
  if (!isPlaceholderKey(env.GEMINI_API_KEY)) return 'gemini';
  if (!isPlaceholderKey(env.ANTHROPIC_API_KEY)) return 'anthropic';
  return null;
}

const activeProvider = resolveProvider();

// Demo (mock) mode only when there are no AI credentials at all.
// A configured provider always takes priority, even if DEMO_MODE=true is set.
const demoMode = activeProvider === null;

export const config = {
  port: env.PORT,
  nodeEnv: env.NODE_ENV,
  corsOrigin: env.CORS_ORIGIN,
  aiProvider: (activeProvider ?? env.AI_PROVIDER) as AiProvider,
  gateway: {
    get token() {
      return gatewayToken();
    },
    model: env.GATEWAY_MODEL,
    baseUrl: 'https://ai-gateway.vercel.sh/v1',
  },
  gemini: {
    apiKey: env.GEMINI_API_KEY ?? '',
    model: env.GEMINI_MODEL,
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
  },
  anthropic: {
    apiKey: env.ANTHROPIC_API_KEY ?? '',
    model: env.ANTHROPIC_MODEL,
    baseUrl: 'https://api.anthropic.com/v1',
  },
  rateLimitMax: env.RATE_LIMIT_MAX,
  isDev: env.NODE_ENV === 'development',
  demoMode,
} as const;

export function validateAiConfig(): void {
  if (config.demoMode) {
    console.warn(
      '⚠️  CodeGuard running in DEMO mode — using mock AI responses. Deploy on Vercel (AI Gateway OIDC) or set AI_GATEWAY_API_KEY / GEMINI_API_KEY for live analysis.',
    );
    return;
  }
  console.log(`✓ CodeGuard AI provider: ${config.aiProvider}`);
}

export { requireEnv };
