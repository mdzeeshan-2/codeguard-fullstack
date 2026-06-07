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
      : callGemini;

  return { complete };
}

export const aiClient = createAiClient();
