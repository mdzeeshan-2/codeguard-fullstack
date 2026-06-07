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
  AI_PROVIDER: z.enum(['gemini', 'anthropic']).default('gemini'),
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

function hasAiApiKey(): boolean {
  if (env.AI_PROVIDER === 'anthropic') {
    return !isPlaceholderKey(env.ANTHROPIC_API_KEY);
  }
  return !isPlaceholderKey(env.GEMINI_API_KEY);
}

const demoMode = env.DEMO_MODE === true || (env.NODE_ENV === 'development' && !hasAiApiKey());

export const config = {
  port: env.PORT,
  nodeEnv: env.NODE_ENV,
  corsOrigin: env.CORS_ORIGIN,
  aiProvider: env.AI_PROVIDER as AiProvider,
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
    console.warn('⚠️  CodeGuard running in DEMO mode — using mock AI responses. Set GEMINI_API_KEY for live analysis.');
    return;
  }
  if (config.aiProvider === 'gemini' && isPlaceholderKey(config.gemini.apiKey)) {
    throw new Error(
      'GEMINI_API_KEY is required when AI_PROVIDER=gemini. Get a free key at https://aistudio.google.com/apikey',
    );
  }
  if (config.aiProvider === 'anthropic' && isPlaceholderKey(config.anthropic.apiKey)) {
    throw new Error(
      'ANTHROPIC_API_KEY is required when AI_PROVIDER=anthropic. Sign up at https://console.anthropic.com/',
    );
  }
}

export { requireEnv };
