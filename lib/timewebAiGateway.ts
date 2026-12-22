import OpenAI from 'openai';
import { recordAiCall } from './aiLogger';
import type { LunaResponsesClient } from './openaiResponses';

const TIMEWEB_GATEWAY_URL = 'https://api.timeweb.ai/v1';
const TIMEWEB_LUNA_MODELS = new Set(['openai/gpt-5.6-luna', 'openai/gpt-6-luna']);

export function timewebLunaModel(env: NodeJS.ProcessEnv = process.env): string {
  return String(env.TIMEWEB_AI_GATEWAY_MODEL || '').trim() || 'openai/gpt-5.6-luna';
}

export function getTimewebResponsesClient(logRequests: boolean): LunaResponsesClient | null {
  if (String(process.env.AI_CONTENT_PROVIDER || '').trim().toLowerCase() !== 'timeweb') return null;
  const apiKey = String(process.env.TIMEWEB_AI_GATEWAY_KEY || '').trim();
  if (!apiKey) return null;
  const model = timewebLunaModel();
  if (!TIMEWEB_LUNA_MODELS.has(model)) throw new Error('TIMEWEB_AI_GATEWAY_MODEL_NOT_ALLOWED');
  const gateway = new OpenAI({
    apiKey, baseURL: TIMEWEB_GATEWAY_URL, organization: null, project: null,
    timeout: 120_000, maxRetries: 0,
  });
  return {
    responses: {
      create: async (params, options) => {
        const startedAt = Date.now();
        const format = (params.text as { format?: { type?: string; name?: string } } | undefined)?.format;
        const scenario = format?.type === 'json_schema' && format.name ? format.name
          : format?.type === 'json_object' ? 'json' : 'text';
        const call = { provider: 'timeweb', model, scenario };
        try {
          const response = await gateway.responses.create({ ...params, model }, {
            signal: options?.signal, maxRetries: 0,
          });
          if (logRequests) recordAiCall({ ...call, durationMs: Date.now() - startedAt,
            tokensPrompt: response.usage?.input_tokens || 0, tokensCompletion: response.usage?.output_tokens || 0 });
          return response;
        } catch (error) {
          // Provider errors can contain arbitrary response data. Keep only the status.
          const status = (error as { status?: unknown } | null)?.status;
          const failure = new Error(typeof status === 'number' ? 'TIMEWEB_AI_GATEWAY_HTTP_' + status
            : (error instanceof Error && error.name === 'APIConnectionTimeoutError' ? 'TIMEWEB_AI_GATEWAY_TIMEOUT' : 'TIMEWEB_AI_GATEWAY_UNAVAILABLE'));
          if (logRequests) recordAiCall({ ...call, durationMs: Date.now() - startedAt, error: failure });
          throw failure;
        }
      },
    },
  };
}
