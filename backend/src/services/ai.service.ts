import { config } from '../config/env.js';

export interface AiMessage {
  role: 'system' | 'user';
  content: string;
}

export interface AiCompletionResult {
  content: string;
  provider: string;
  model: string;
  latencyMs: number;
}

export interface AiProviderClient {
  complete(systemPrompt: string, userPrompt: string): Promise<AiCompletionResult>;
}

/** Models tried in order until one succeeds on the Vercel AI Gateway. */
const GATEWAY_MODEL_CANDIDATES = [
  config.gateway.model,
  'openai/gpt-5.4',
  'anthropic/claude-haiku-4.5',
  'google/gemini-3-flash',
];

async function callGatewayModel(
  model: string,
  systemPrompt: string,
  userPrompt: string,
): Promise<AiCompletionResult> {
  const start = Date.now();

  const response = await fetch(`${config.gateway.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.gateway.token}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.2,
      max_tokens: 4096,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`AI Gateway error (${response.status}, model=${model}): ${errorBody.slice(0, 500)}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error(`Empty response from AI Gateway (model=${model})`);
  }

  return {
    content,
    provider: 'vercel-ai-gateway',
    model,
    latencyMs: Date.now() - start,
  };
}

async function callGateway(systemPrompt: string, userPrompt: string): Promise<AiCompletionResult> {
  const models = [...new Set(GATEWAY_MODEL_CANDIDATES)];
  let lastError: unknown;

  for (const model of models) {
    try {
      return await callGatewayModel(model, systemPrompt, userPrompt);
    } catch (err) {
      lastError = err;
      console.warn(`AI Gateway model ${model} failed, trying next.`, err instanceof Error ? err.message : err);
    }
  }

  throw lastError instanceof Error ? lastError : new Error('All AI Gateway models failed');
}

/** Free keyless models on llm7.io, tried in order until one succeeds. */
const LLM7_MODEL_CANDIDATES = [
  config.llm7.model,
  'deepseek-v4-flash:0731',
  'codestral-latest',
  'gpt-oss:20b',
  'mistral-Nemo-Instruct-2407',
  'minimax-m2.7',
];

async function callLlm7Model(
  model: string,
  systemPrompt: string,
  userPrompt: string,
): Promise<AiCompletionResult> {
  const start = Date.now();

  const response = await fetch(`${config.llm7.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      // llm7.io is free and keyless; any placeholder bearer token is accepted.
      Authorization: 'Bearer unused',
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.2,
      max_tokens: 4096,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`llm7 API error (${response.status}, model=${model}): ${errorBody.slice(0, 500)}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error(`Empty response from llm7 API (model=${model})`);
  }

  return {
    content,
    provider: 'llm7',
    model,
    latencyMs: Date.now() - start,
  };
}

async function callLlm7(systemPrompt: string, userPrompt: string): Promise<AiCompletionResult> {
  const models = [...new Set(LLM7_MODEL_CANDIDATES)];
  let lastError: unknown;

  for (const model of models) {
    try {
      return await callLlm7Model(model, systemPrompt, userPrompt);
    } catch (err) {
      lastError = err;
      console.warn(`llm7 model ${model} failed, trying next.`, err instanceof Error ? err.message : err);
    }
  }

  throw lastError instanceof Error ? lastError : new Error('All llm7 models failed');
}

async function callGemini(systemPrompt: string, userPrompt: string): Promise<AiCompletionResult> {
  const start = Date.now();
  const url = `${config.gemini.baseUrl}/models/${config.gemini.model}:generateContent?key=${config.gemini.apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 4096,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errorBody}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };

  const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!content) {
    throw new Error('Empty response from Gemini API');
  }

  return {
    content,
    provider: 'gemini',
    model: config.gemini.model,
    latencyMs: Date.now() - start,
  };
}

async function callAnthropic(systemPrompt: string, userPrompt: string): Promise<AiCompletionResult> {
  const start = Date.now();

  const response = await fetch(`${config.anthropic.baseUrl}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': config.anthropic.apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: config.anthropic.model,
      max_tokens: 4096,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Anthropic API error (${response.status}): ${errorBody}`);
  }

  const data = (await response.json()) as {
    content?: Array<{ type: string; text?: string }>;
  };

  const textBlock = data.content?.find((block) => block.type === 'text');
  if (!textBlock?.text) {
    throw new Error('Empty response from Anthropic API');
  }

  return {
    content: textBlock.text,
    provider: 'anthropic',
    model: config.anthropic.model,
    latencyMs: Date.now() - start,
  };
}

export function createAiClient(): AiProviderClient {
  const complete =
    config.aiProvider === 'anthropic'
      ? callAnthropic
      : config.aiProvider === 'gemini'
        ? callGemini
        : config.aiProvider === 'gateway'
          ? callGateway
          : callLlm7;

  return { complete };
}

export const aiClient = createAiClient();
