import {
  createLunaStructuredResponse, createOpenAILunaStructuredResponse, getLunaContentProvider,
  getOpenAIResponsesClient,
} from '../lib/openaiResponses';
import { getTimewebResponsesClient } from '../lib/timewebAiGateway';
import { recordAiCall } from '../lib/aiLogger';

jest.mock('../lib/aiLogger', () => ({ recordAiCall: jest.fn() }));

const originalEnv = process.env;
const payload = {
  instructions: 'Fixture instructions',
  input: '{"history":["fixture only"]}',
  maxOutputTokens: 300,
  schemaName: 'timeweb_fixture',
  schema: { type: 'object' as const, properties: { text: { type: 'string' } },
    required: ['text'], additionalProperties: false as const },
  store: false,
};
function result() {
  return Response.json({
    id: 'test-response', model: 'openai/gpt-5.6-luna', status: 'completed',
    output: [{ type: 'message', content: [{ type: 'output_text', text: '{"text":"fixture"}' }] }],
    usage: { input_tokens: 51, output_tokens: 27, output_tokens_details: { reasoning_tokens: 3 } },
  });
}

let network: jest.SpiedFunction<typeof fetch>;
beforeEach(() => {
  process.env = { ...originalEnv, AI_CONTENT_PROVIDER: 'timeweb', TIMEWEB_AI_GATEWAY_KEY: 'test-gateway-key',
    OPENAI_API_KEY: 'test-legacy-key', ANTHROPIC_API_KEY: 'test-claude-key' };
  delete process.env.TIMEWEB_AI_GATEWAY_MODEL;
  network = jest.spyOn(globalThis, 'fetch').mockImplementation(async () => result());
  jest.mocked(recordAiCall).mockReset();
});
afterEach(() => {
  process.env = originalEnv;
  jest.restoreAllMocks();
});
function request() {
  const [url, init] = network.mock.calls[0];
  return { url: String(url), headers: new Headers(init?.headers), body: JSON.parse(String(init?.body)) };
}

it('does not activate with a Gateway key alone', () => {
  delete process.env.AI_CONTENT_PROVIDER;
  expect(getLunaContentProvider().provider).toBe('anthropic');
  expect(getTimewebResponsesClient(true)).toBeNull();
  expect(network).not.toHaveBeenCalled();
});
it('fails closed without its own key, even for an OpenAI-first writer', async () => {
  delete process.env.TIMEWEB_AI_GATEWAY_KEY;
  expect(getOpenAIResponsesClient()).toBeNull();
  await expect(createOpenAILunaStructuredResponse(payload)).rejects.toThrow('TIMEWEB_AI_GATEWAY_KEY is not configured');
  expect(network).not.toHaveBeenCalled();
});
it('sends strict schema, instructions and app-owned history to the documented Responses route', async () => {
  await expect(createOpenAILunaStructuredResponse(payload)).resolves.toEqual({
    responseId: 'test-response', content: '{"text":"fixture"}', inputTokens: 51, outputTokens: 27, reasoningTokens: 3,
  });
  const call = request();
  expect(call.url).toBe('https://api.timeweb.ai/v1/responses');
  expect(call.headers.get('authorization')).toBe('Bearer test-gateway-key');
  expect(call.body).toMatchObject({
    model: 'openai/gpt-5.6-luna', instructions: payload.instructions, input: payload.input, store: false,
    max_output_tokens: 300, text: { format: { strict: true, name: payload.schemaName, schema: payload.schema } },
  });
  expect(recordAiCall).toHaveBeenCalledTimes(1);
  expect(recordAiCall).toHaveBeenCalledWith(expect.objectContaining({
    provider: 'timeweb', model: 'openai/gpt-5.6-luna', tokensPrompt: 51, tokensCompletion: 27,
  }));
});
it('routes direct writer clients through the same provider and preserves Responses history fields', async () => {
  process.env.TIMEWEB_AI_GATEWAY_MODEL = 'openai/gpt-6-luna';
  await getOpenAIResponsesClient()!.responses.create({
    model: 'gpt-6-luna', input: 'follow-up', previous_response_id: 'gateway-response-id', instructions: 'fixture',
  });
  expect(request().body).toMatchObject({ model: 'openai/gpt-6-luna', previous_response_id: 'gateway-response-id' });
  expect(recordAiCall).toHaveBeenCalledTimes(1);
});
it('rejects models outside the two Luna aliases before sending any request', async () => {
  process.env.TIMEWEB_AI_GATEWAY_MODEL = 'openai/not-approved';
  await expect(createLunaStructuredResponse(payload)).rejects.toThrow('TIMEWEB_AI_GATEWAY_MODEL_NOT_ALLOWED');
  expect(network).not.toHaveBeenCalled();
});
it('makes no retry or provider fallback on a Gateway 429 and does not expose provider response text', async () => {
  network.mockImplementation(async () => Response.json({
    error: { message: 'arbitrary upstream data' },
  }, { status: 429 }));
  await expect(createOpenAILunaStructuredResponse(payload)).rejects.toThrow('TIMEWEB_AI_GATEWAY_HTTP_429');
  expect(network).toHaveBeenCalledTimes(1);
  expect(recordAiCall).toHaveBeenCalledTimes(1);
  expect(String(jest.mocked(recordAiCall).mock.calls[0][0].error)).not.toContain('arbitrary upstream data');
});
