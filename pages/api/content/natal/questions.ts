import type { NextApiRequest, NextApiResponse } from 'next';
import { createHash } from 'crypto';
import { getPremiumEntitlementState } from '../../../../lib/contentArchitecture';
import { consumeQuestionCredit, readPurchasesSnapshot } from '../../../../lib/oneTimePurchases';
import { getPersonalForecastPeriodKey, normalizeForecastTimezone } from '../../../../lib/personalForecastContract';
import {
  ensureValidContext,
  resolveReadingContext,
} from '../../../../lib/natalReading/apiHelper';
import {
  generateNatalQuestionAnswer,
  moderateNatalQuestion,
  NATAL_QUESTION_IDENTITY,
  NatalQuestionValidationError,
} from '../../../../lib/natalReading/natalQuestion';
import {
  appendNatalQuestionMessage,
  ensureNatalQuestionThread,
  findNatalQuestionAnswer,
  getNatalQuestionUsage,
  listNatalQuestionMessages,
  NatalQuestionLimitError,
  reserveNatalQuestionMessage,
} from '../../../../lib/natalReading/natalQuestionStore';
import { normalizePersonalForecastQuestionInput } from '../../../../lib/personalForecastQuestionModeration';
import { withLegacyNatalEvidenceAliases } from '../../../../lib/natalReading/legacyCompatibility';
import { normalizePersonalForecastQuestionSearch } from '../../../../lib/personalForecastQuestionCatalog';
import {
  generationInProgressPayload,
  withContentGenerationLock,
} from '../../../../lib/contentGenerationLock';
import { diagnosticErrorCode } from '../../../../lib/diagnosticTrace';
import { startServerOperationalDiagnostic } from '../../../../lib/serverOperationalDiagnostics';
import { resolveRequestLanguage } from '../../../../lib/requestLanguage';

export const config = { maxDuration: 90 };

async function snapshot(input: {
  userId: string;
  chartId: number;
  usageDate: string;
  timezone: string;
}) {
  const [messages, usage] = await Promise.all([
    listNatalQuestionMessages({ userId: input.userId, chartId: input.chartId, pairLimit: 8 }),
    getNatalQuestionUsage({
      userId: input.userId,
      usageDate: input.usageDate,
      timezone: input.timezone,
    }),
  ]);
  return {
    chartId: input.chartId,
    messages,
    usage,
    promptVersion: NATAL_QUESTION_IDENTITY.promptVersion,
    voiceVersion: NATAL_QUESTION_IDENTITY.voiceVersion,
  };
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const diagnostic = startServerOperationalDiagnostic(req, res, 'natal_question');
  if (req.method !== 'GET' && req.method !== 'POST') {
    diagnostic.log('request', 'error', { httpStatus: 405, errorCode: 'METHOD_NOT_ALLOWED' });
    return res.status(405).json({ error: 'Method not allowed', code: 'METHOD_NOT_ALLOWED' });
  }
  try {
  const ready = await ensureValidContext(req, res, {
    requireCanonicalSnapshot: true,
    repairCanonicalSnapshot: false,
  });
  if (!ready) {
    diagnostic.log('context', 'error', {
      httpStatus: res.statusCode,
      errorCode: 'NATAL_QUESTION_CONTEXT_REJECTED',
    });
    return;
  }
  const { userId, ctx } = ready;
  diagnostic.setUser(userId);
  const language = resolveRequestLanguage(req, req.body?.language ?? req.body?.lang, ctx.language ?? ctx.profile.language);
  diagnostic.log('context', 'ok', { source: 'owned_selected_chart' });
  const entitlement = await getPremiumEntitlementState(userId);
  // Bought question packs work without Plus; each answer spends one.
  const usesQuestionCredit = !entitlement.isPremium && Number((await readPurchasesSnapshot(userId)).questionCredits || 0) > 0;
  if (!entitlement.isPremium && !usesQuestionCredit) {
    diagnostic.log('access', 'error', { httpStatus: 403, errorCode: 'PREMIUM_REQUIRED' });
    return res.status(403).json({
      error: 'Premium required',
      code: 'PREMIUM_REQUIRED',
      premiumRequired: true,
    });
  }
  if (ctx.chartId == null) {
    diagnostic.log('context', 'error', {
      httpStatus: 409,
      errorCode: 'NATAL_QUESTION_CHART_REQUIRED',
    });
    return res.status(409).json({
      error: 'Saved natal chart required',
      code: 'NATAL_QUESTION_CHART_REQUIRED',
    });
  }
  if (ctx.chartSubjectType !== 'self') {
    diagnostic.log('context', 'error', {
      httpStatus: 409,
      errorCode: 'NATAL_QUESTION_SELF_CHART_REQUIRED',
    });
    return res.status(409).json({
      error: 'Own natal chart required',
      code: 'NATAL_QUESTION_SELF_CHART_REQUIRED',
      message: language === 'ru'
        ? '«Спросить о себе» работает только с твоей основной натальной картой.'
        : language === 'es'
          ? 'Las preguntas personales solo funcionan con tu carta natal principal.'
          : 'Ask about yourself works only with your own primary natal chart.',
    });
  }

  const chartId = ctx.chartId;
  const primaryContext = await resolveReadingContext(
    userId,
    null,
    undefined,
    undefined,
    { repairCanonical: false },
  );
  const quotaTimezone = normalizeForecastTimezone(
    primaryContext?.profile.birthTimezone
      || primaryContext?.chartData?.timezone
      || 'Europe/Moscow',
  );
  const usageDate = getPersonalForecastPeriodKey('day', new Date(), quotaTimezone);

  if (req.method === 'GET') {
    const current = await snapshot({ userId, chartId, usageDate, timezone: quotaTimezone });
    diagnostic.log('snapshot', 'ok', { httpStatus: 200, source: 'selected_chart_thread' });
    return res.status(200).json(current);
  }

  const question = normalizePersonalForecastQuestionInput(req.body?.question);
  const normalizedQuestion = normalizePersonalForecastQuestionSearch(question);
  const history = await listNatalQuestionMessages({ userId, chartId, pairLimit: null });
  const moderation = moderateNatalQuestion({
    question,
    language,
    existingQuestions: history.filter((message) => message.role === 'user').map((message) => message.text),
  });
  if (moderation.status !== 'approved') {
    diagnostic.log('moderation', 'error', {
      httpStatus: 400,
      errorCode: `NATAL_QUESTION_REJECTED.${moderation.reason}`,
    });
    return res.status(400).json({
      error: 'Question rejected',
      message: language === 'ru'
        ? 'Здесь ИИ отвечает только на конкретные вопросы о тебе, которые можно разобрать по сохранённой натальной карте.'
        : language === 'es'
          ? 'Aquí la IA responde solo preguntas concretas sobre ti que puedan analizarse con tu carta natal guardada.'
          : 'Here AI answers only specific questions about you that can be interpreted from your saved natal chart.',
      code: 'NATAL_QUESTION_REJECTED',
      moderation,
    });
  }

  try {
    const threadId = await ensureNatalQuestionThread({ userId, chartId });
    const reserved = await reserveNatalQuestionMessage({
      userId,
      chartId,
      threadId,
      text: question,
      normalizedQuestion,
      usageDate,
      timezone: quotaTimezone,
    });
    const questionHash = createHash('sha256')
      .update(`${userId}:${chartId}:${normalizedQuestion}`)
      .digest('hex')
      .slice(0, 24);
    const answerResult = await withContentGenerationLock({
      lockKey: `natal-question:${questionHash}`,
      operation: 'natal-question-generation',
      readCached: async () => {
        const existing = await findNatalQuestionAnswer({
          userId,
          chartId,
          questionMessageId: reserved.message.id,
        });
        return existing ? { value: existing, source: 'natal_question_thread' } : null;
      },
      generate: async () => {
        diagnostic.log('generation', 'start', { source: 'selected_chart_context' });
        const currentHistory = await listNatalQuestionMessages({ userId, chartId, pairLimit: null });
        const answer = await generateNatalQuestionAnswer({
          chartId,
          profile: ctx.profile,
          language,
          chartData: ctx.chartData!,
          history: currentHistory,
          question,
          questionMessageId: reserved.message.id,
        });
        const savedAnswer = await appendNatalQuestionMessage({
          userId,
          chartId,
          threadId,
          role: 'assistant',
          text: answer.text,
          payload: {
            questionMessageId: reserved.message.id,
            meaningIds: answer.meaningIds,
            evidenceIds: withLegacyNatalEvidenceAliases(answer.evidenceIds),
            interpretationVersion: NATAL_QUESTION_IDENTITY.interpretationVersion,
            contractVersion: NATAL_QUESTION_IDENTITY.contractVersion,
            promptVersion: NATAL_QUESTION_IDENTITY.promptVersion,
            voiceVersion: NATAL_QUESTION_IDENTITY.voiceVersion,
            generationAttempts: answer.generationAttempts || 1,
          },
        });
        if (usesQuestionCredit) await consumeQuestionCredit(userId);
        return savedAnswer;
      },
      onLockAcquired: () => diagnostic.log('generation_lock', 'ok'),
      onLockBusy: () => diagnostic.log('generation_lock', 'in_progress'),
    });
    if (answerResult.status === 'in_progress') {
      diagnostic.log('generation', 'in_progress', { httpStatus: 202 });
      return res.status(202).json(generationInProgressPayload(answerResult.retryAfterMs));
    }
    diagnostic.log('generation', 'ok', {
      httpStatus: 200,
      source: answerResult.fromCache ? answerResult.source || 'thread_cache' : 'generated',
      attempt: Number(answerResult.value.payload?.generationAttempts) || undefined,
    });
    return res.status(200).json(await snapshot({
      userId,
      chartId,
      usageDate,
      timezone: quotaTimezone,
    }));
  } catch (error) {
    if (error instanceof NatalQuestionLimitError) {
      diagnostic.log('quota', 'error', {
        httpStatus: 429,
        errorCode: error.code,
      });
      return res.status(429).json({
        error: 'Daily question limit reached',
        code: error.code,
        usage: error.usage,
      });
    }
    const validationCode = error instanceof NatalQuestionValidationError
      ? error.validationCodes[0]
      : null;
    const generationCode = validationCode
      ? `NATAL_QUESTION_VALIDATION_FAILED.${validationCode}`
      : diagnosticErrorCode(error, 'NATAL_QUESTION_GENERATION_FAILED');
    diagnostic.error('generation', error, generationCode, {
      httpStatus: 503,
      errorCode: generationCode,
      attempt: error instanceof NatalQuestionValidationError ? error.attempts : undefined,
    });
    return res.status(503).json({
      error: 'Question answer unavailable',
      message: language === 'ru'
        ? 'Не удалось подготовить ответ по карте. Попробуй отправить вопрос ещё раз.'
        : language === 'es'
          ? 'No se pudo preparar la respuesta con tu carta. Inténtalo de nuevo.'
          : 'Unable to prepare an answer from the chart. Please submit the question again.',
      code: 'NATAL_QUESTION_GENERATION_FAILED',
    });
  }
  } catch (error) {
    const requestCode = diagnosticErrorCode(error, 'NATAL_QUESTION_REQUEST_FAILED');
    diagnostic.error('request', error, requestCode, {
      httpStatus: 503,
      errorCode: requestCode,
    });
    return res.status(503).json({
      error: 'Question request unavailable',
      code: 'NATAL_QUESTION_REQUEST_FAILED',
    });
  }
}
