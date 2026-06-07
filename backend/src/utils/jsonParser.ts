/**
 * Extracts and parses JSON from AI model responses that may include markdown fences.
 */
export function parseAiJson<T>(raw: string): T {
  const trimmed = raw.trim();

  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;

  const jsonStart = candidate.indexOf('{');
  const jsonEnd = candidate.lastIndexOf('}');

  if (jsonStart === -1 || jsonEnd === -1) {
    throw new Error('AI response did not contain valid JSON');
  }

  const jsonStr = candidate.slice(jsonStart, jsonEnd + 1);

  try {
    return JSON.parse(jsonStr) as T;
  } catch {
    throw new Error('Failed to parse AI response as JSON');
  }
}
