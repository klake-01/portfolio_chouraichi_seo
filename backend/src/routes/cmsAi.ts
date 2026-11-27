import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '../plugins/db.js';
import { requireAdminAuth } from '../middleware/authGuard.js';
import { encryptSecret, decryptSecret, maskApiKey } from '../utils/cryptoVault.js';
import {
  validateZeroCostModel,
  buildEditorialPrompt,
  executeOpenRouterCompletion,
  executeGeminiCompletion,
  generateMockAiCompletion,
  getOpenRouterFreeModels,
  isOpenRouterModelStrictlyFree,
  GEMINI_FREE_ALLOWLIST,
  FreeModelSummary,
  EditorialPromptContext,
} from '../utils/aiFreeAdapters.js';

const DEFAULT_OPENROUTER_FREE_MODELS: FreeModelSummary[] = [
  { id: 'meta-llama/llama-3.3-70b-instruct:free', name: 'Meta: Llama 3.3 70B Instruct (Free)', provider: 'OPENROUTER', contextLength: 131072, isFree: true },
  { id: 'google/gemini-2.0-flash-exp:free', name: 'Google: Gemini 2.0 Flash Experimental (Free)', provider: 'OPENROUTER', contextLength: 1048576, isFree: true },
  { id: 'deepseek/deepseek-r1:free', name: 'DeepSeek: R1 Reasoning (Free)', provider: 'OPENROUTER', contextLength: 64000, isFree: true },
  { id: 'qwen/qwen-2.5-72b-instruct:free', name: 'Qwen: Qwen 2.5 72B Instruct (Free)', provider: 'OPENROUTER', contextLength: 32768, isFree: true },
  { id: 'mistralai/mistral-7b-instruct:free', name: 'Mistral: 7B Instruct (Free)', provider: 'OPENROUTER', contextLength: 32768, isFree: true },
];

const DEFAULT_GEMINI_FREE_MODELS: FreeModelSummary[] = GEMINI_FREE_ALLOWLIST.map((id) => ({
  id,
  name: id
    .split('-')
    .map((part) => (/^\d+b$/i.test(part) ? part.toUpperCase() : part === 'it' ? '' : part.charAt(0).toUpperCase() + part.slice(1)))
    .filter(Boolean)
    .join(' '),
  provider: 'GEMINI',
  contextLength: 1048576,
  isFree: true,
}));

/** Live free catalogue when reachable, the bundled list otherwise. */
async function openRouterModels(): Promise<{ models: FreeModelSummary[]; live: boolean }> {
  const live = await getOpenRouterFreeModels();
  return live ? { models: live, live: true } : { models: DEFAULT_OPENROUTER_FREE_MODELS, live: false };
}

/** Keeps the stored provider row in line with the live catalogue (default/fallback still free). */
async function refreshOpenRouterRow() {
  const row = await prisma.aiProvider.findUnique({ where: { provider: 'OPENROUTER' } });
  const { models, live } = await openRouterModels();
  if (!row || !live) return;
  const ids = new Set(models.map((m) => m.id));
  const stale = !row.catalogFetchedAt || Date.now() - row.catalogFetchedAt.getTime() > 60 * 60 * 1000;
  const badDefault = !row.defaultModelId || !ids.has(row.defaultModelId);
  const badFallback = !row.fallbackFreeModelId || !ids.has(row.fallbackFreeModelId);
  if (!stale && !badDefault && !badFallback) return;
  const def = badDefault ? models[0].id : row.defaultModelId!;
  await prisma.aiProvider.update({
    where: { id: row.id },
    data: {
      cachedFreeModelsJson: models as any,
      catalogFetchedAt: new Date(),
      defaultModelId: def,
      fallbackFreeModelId: badFallback ? (models.find((m) => m.id !== def)?.id ?? def) : row.fallbackFreeModelId
    }
  });
}

export async function cmsAiRoutes(server: FastifyInstance) {
  // Every AI route is admin-only (API keys, paid-model guard, article writes).
  server.addHook('preHandler', requireAdminAuth);

  /**
   * 1. GET /api/v1/admin/ai/providers
   * Returns configured providers with masked keys. Plaintext keys are NEVER exposed.
   */
  server.get('/api/v1/admin/ai/providers', async (_request: FastifyRequest, reply: FastifyReply) => {
    try {
      await refreshOpenRouterRow().catch(() => undefined);
      const providers = await prisma.aiProvider.findMany({
        orderBy: { provider: 'asc' },
      });

      const sanitized = providers.map((p) => ({
        id: p.id,
        provider: p.provider,
        isConnected: p.isConnected,
        keyMask: p.keyMask,
        defaultModelId: p.defaultModelId,
        fallbackFreeModelId: p.fallbackFreeModelId,
        cachedFreeModels: p.cachedFreeModelsJson,
        catalogFetchedAt: p.catalogFetchedAt,
        isDefaultProvider: p.isDefaultProvider,
        lastTestedAt: p.lastTestedAt,
        updatedAt: p.updatedAt,
      }));

      return reply.send({ providers: sanitized });
    } catch (err: any) {
      server.log.error(err, '[cmsAi] Failed to get AI providers');
      return reply.status(500).send({ error: 'INTERNAL_SERVER_ERROR', message: err.message });
    }
  });

  /**
   * 2. POST /api/v1/admin/ai/providers/:provider/configure
   * Configures & validates provider key with AES-256-GCM encryption
   */
  server.post(
    '/api/v1/admin/ai/providers/:provider/configure',
    async (
      request: FastifyRequest<{
        Params: { provider: string };
        Body: {
          apiKey?: string;
          defaultModelId?: string;
          fallbackFreeModelId?: string;
          isDefaultProvider?: boolean;
        };
      }>,
      reply: FastifyReply
    ) => {
      try {
        const providerType = request.params.provider.toUpperCase() as 'OPENROUTER' | 'GEMINI';
        if (providerType !== 'OPENROUTER' && providerType !== 'GEMINI') {
          return reply.status(400).send({ error: 'INVALID_PROVIDER', message: 'Provider must be OPENROUTER or GEMINI' });
        }

        const { defaultModelId, fallbackFreeModelId, isDefaultProvider } = request.body || {};
        const apiKey = typeof request.body?.apiKey === 'string' ? request.body.apiKey.trim() : '';

        if (apiKey && (apiKey.length < 10 || apiKey.length > 500 || /\s/.test(apiKey))) {
          return reply.status(400).send({
            error: 'INVALID_API_KEY_FORMAT',
            message: 'La clé API doit contenir entre 10 et 500 caractères, sans espace.',
          });
        }

        // Layer 2 Pre-Validation: Default and Fallback models MUST be zero-cost
        if (defaultModelId && !validateZeroCostModel(providerType, defaultModelId)) {
          return reply.status(403).send({
            error: 'PAID_MODEL_FORBIDDEN',
            message: `Selected default model "${defaultModelId}" is not a verified zero-cost model.`,
          });
        }

        if (fallbackFreeModelId && !validateZeroCostModel(providerType, fallbackFreeModelId)) {
          return reply.status(403).send({
            error: 'PAID_MODEL_FORBIDDEN',
            message: `Selected fallback model "${fallbackFreeModelId}" is not a verified zero-cost model.`,
          });
        }

        const existing = await prisma.aiProvider.findUnique({
          where: { provider: providerType },
        });

        const keyChanged = Boolean(apiKey);
        const encryptedApiKey = keyChanged ? encryptSecret(apiKey) : existing?.encryptedApiKey || null;
        const keyMask = keyChanged ? maskApiKey(apiKey) : existing?.keyMask || null;

        const fallbackDefaultModel =
          defaultModelId ||
          existing?.defaultModelId ||
          (providerType === 'OPENROUTER' ? 'meta-llama/llama-3.3-70b-instruct:free' : 'gemini-2.0-flash');

        const fallbackSecondary =
          fallbackFreeModelId ||
          existing?.fallbackFreeModelId ||
          (providerType === 'OPENROUTER' ? 'google/gemini-2.0-flash-exp:free' : 'gemini-2.0-flash-lite');

        const cachedModels = providerType === 'OPENROUTER' ? (await openRouterModels()).models : DEFAULT_GEMINI_FREE_MODELS;

        // A single default provider: promoting one demotes the other.
        const otherDefaults = await prisma.aiProvider.count({
          where: { provider: { not: providerType }, isDefaultProvider: true },
        });
        const makeDefault = isDefaultProvider === true || (!existing && otherDefaults === 0);

        const updated = await prisma.$transaction(async (tx) => {
          if (makeDefault) {
            await tx.aiProvider.updateMany({
              where: { provider: { not: providerType } },
              data: { isDefaultProvider: false },
            });
          }
          return tx.aiProvider.upsert({
            where: { provider: providerType },
            create: {
              provider: providerType,
              encryptedApiKey,
              keyMask,
              isConnected: Boolean(encryptedApiKey),
              defaultModelId: fallbackDefaultModel,
              fallbackFreeModelId: fallbackSecondary,
              cachedFreeModelsJson: cachedModels as any,
              catalogFetchedAt: new Date(),
              isDefaultProvider: makeDefault,
              lastTestedAt: null,
            },
            update: {
              // A new key has not been tested yet.
              ...(keyChanged ? { encryptedApiKey, keyMask, isConnected: true, lastTestedAt: null } : {}),
              defaultModelId: fallbackDefaultModel,
              fallbackFreeModelId: fallbackSecondary,
              cachedFreeModelsJson: cachedModels as any,
              catalogFetchedAt: new Date(),
              ...(makeDefault ? { isDefaultProvider: true } : isDefaultProvider === false ? { isDefaultProvider: false } : {}),
            },
          });
        });

        return reply.send({
          provider: {
            id: updated.id,
            provider: updated.provider,
            isConnected: updated.isConnected,
            keyMask: updated.keyMask,
            defaultModelId: updated.defaultModelId,
            fallbackFreeModelId: updated.fallbackFreeModelId,
            isDefaultProvider: updated.isDefaultProvider,
            lastTestedAt: updated.lastTestedAt,
          },
        });
      } catch (err: any) {
        server.log.error(err, '[cmsAi] Failed to configure AI provider');
        return reply.status(500).send({ error: 'INTERNAL_SERVER_ERROR', message: err.message });
      }
    }
  );

  /**
   * POST /api/v1/admin/ai/providers/:provider/test
   * Live connection check. Tests the key in the body when given (without saving it),
   * otherwise the stored key. Calls a free metadata endpoint only: no tokens are consumed.
   */
  server.post(
    '/api/v1/admin/ai/providers/:provider/test',
    async (request: FastifyRequest<{ Params: { provider: string }; Body: { apiKey?: string } }>, reply: FastifyReply) => {
      const providerType = request.params.provider.toUpperCase();
      if (providerType !== 'OPENROUTER' && providerType !== 'GEMINI') {
        return reply.status(400).send({ error: 'INVALID_PROVIDER', message: 'Provider must be OPENROUTER or GEMINI' });
      }
      const existing = await prisma.aiProvider.findUnique({ where: { provider: providerType } });
      const bodyKey = typeof request.body?.apiKey === 'string' ? request.body.apiKey.trim() : '';
      let key = bodyKey;
      if (!key && existing?.encryptedApiKey) {
        try {
          key = decryptSecret(existing.encryptedApiKey);
        } catch {
          return reply.send({ ok: false, mode: 'LIVE', status: 0, latencyMs: 0, message: 'La clé enregistrée est illisible : enregistrez-la à nouveau.' });
        }
      }
      if (!key) {
        return reply.status(400).send({ error: 'NO_API_KEY', message: 'Aucune clé à tester : saisissez une clé ou enregistrez-en une.' });
      }

      const markTested = async () => {
        if (!bodyKey && existing) {
          await prisma.aiProvider.update({ where: { id: existing.id }, data: { lastTestedAt: new Date() } });
        }
      };

      if (process.env.MOCK_AI_RESPONSES === 'true' || /mock|test/i.test(key)) {
        await markTested();
        return reply.send({
          ok: true,
          mode: 'SIMULATED',
          status: 200,
          latencyMs: 0,
          message: 'Clé de test : les réponses IA sont simulées, aucun appel externe.',
        });
      }

      const started = Date.now();
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      try {
        const res =
          providerType === 'OPENROUTER'
            ? await fetch('https://openrouter.ai/api/v1/auth/key', {
                headers: { Authorization: `Bearer ${key}` },
                signal: controller.signal,
              })
            : await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models?pageSize=1&key=${encodeURIComponent(key)}`,
                { signal: controller.signal }
              );
        const latencyMs = Date.now() - started;
        if (res.ok) {
          await markTested();
          return reply.send({ ok: true, mode: 'LIVE', status: res.status, latencyMs, message: 'Connexion réussie.' });
        }
        if (res.status === 429) {
          await markTested();
          return reply.send({
            ok: true,
            mode: 'LIVE',
            status: 429,
            latencyMs,
            message: 'Clé valide, mais le quota gratuit est atteint pour le moment.',
          });
        }
        const message =
          res.status === 400 || res.status === 401 || res.status === 403
            ? 'Clé refusée par le fournisseur : vérifiez-la.'
            : `Le fournisseur a répondu ${res.status}.`;
        return reply.send({ ok: false, mode: 'LIVE', status: res.status, latencyMs, message });
      } catch (err: any) {
        const aborted = err?.name === 'AbortError';
        return reply.send({
          ok: false,
          mode: 'LIVE',
          status: 0,
          latencyMs: Date.now() - started,
          message: aborted ? 'Pas de réponse du fournisseur en 10 s.' : 'Fournisseur injoignable depuis le serveur.',
        });
      } finally {
        clearTimeout(timer);
      }
    }
  );

  /**
   * DELETE /api/v1/admin/ai/providers/:provider/key
   * Removes the stored key. The provider row is kept (AI task history references it).
   */
  server.delete(
    '/api/v1/admin/ai/providers/:provider/key',
    async (request: FastifyRequest<{ Params: { provider: string } }>, reply: FastifyReply) => {
      const providerType = request.params.provider.toUpperCase();
      if (providerType !== 'OPENROUTER' && providerType !== 'GEMINI') {
        return reply.status(400).send({ error: 'INVALID_PROVIDER', message: 'Provider must be OPENROUTER or GEMINI' });
      }
      const existing = await prisma.aiProvider.findUnique({ where: { provider: providerType } });
      if (!existing?.encryptedApiKey) {
        return reply.status(404).send({ error: 'NO_API_KEY', message: 'Aucune clé enregistrée pour ce fournisseur.' });
      }
      await prisma.aiProvider.update({
        where: { id: existing.id },
        data: { encryptedApiKey: null, keyMask: null, isConnected: false, lastTestedAt: null },
      });
      return reply.send({ success: true });
    }
  );

  /**
   * 3. GET /api/v1/admin/ai/models
   * Returns exclusively verified zero-cost models for the specified provider
   */
  server.get(
    '/api/v1/admin/ai/models',
    async (
      request: FastifyRequest<{
        Querystring: { provider?: string };
      }>,
      reply: FastifyReply
    ) => {
      try {
        const providerQuery = (request.query.provider || 'OPENROUTER').toUpperCase() as 'OPENROUTER' | 'GEMINI';

        if (providerQuery === 'OPENROUTER') {
          const { models, live } = await openRouterModels();
          return reply.send({ provider: 'OPENROUTER', models, total: models.length, live });
        }

        if (providerQuery === 'GEMINI') {
          return reply.send({
            provider: 'GEMINI',
            models: DEFAULT_GEMINI_FREE_MODELS,
            total: DEFAULT_GEMINI_FREE_MODELS.length,
          });
        }

        return reply.status(400).send({ error: 'INVALID_PROVIDER', message: 'Provider must be OPENROUTER or GEMINI' });
      } catch (err: any) {
        server.log.error(err, '[cmsAi] Failed to fetch AI models');
        return reply.status(500).send({ error: 'INTERNAL_SERVER_ERROR', message: err.message });
      }
    }
  );

  /**
   * 4. POST /api/v1/admin/ai/tasks
   * Executes zero-cost AI generation task and generates pending human-review suggestion
   */
  server.post(
    '/api/v1/admin/ai/tasks',
    async (
      request: FastifyRequest<{
        Body: {
          articleId?: string;
          provider?: 'OPENROUTER' | 'GEMINI';
          modelId: string;
          operationType: string;
          targetField: string;
          context?: EditorialPromptContext;
        };
      }>,
      reply: FastifyReply
    ) => {
      const startTime = Date.now();
      let taskId: string | null = null;
      try {
        const { articleId, provider: requestedProvider, modelId, operationType, targetField, context = {} } = request.body || {};

        if (!modelId || !operationType || !targetField) {
          return reply.status(400).send({
            error: 'MISSING_FIELDS',
            message: 'modelId, operationType, and targetField are required.',
          });
        }

        const providerType = requestedProvider || (modelId.includes('/') ? 'OPENROUTER' : 'GEMINI');

        // LAYER 2: Live Zero-Cost Enforcement Gate
        const isFree = validateZeroCostModel(providerType, modelId);
        if (!isFree) {
          return reply.status(403).send({
            error: 'PAID_MODEL_FORBIDDEN',
            message: `Model "${modelId}" is not a verified zero-cost model. 4-Layer Zero-Cost Guard prevented outbound request.`,
          });
        }

        // Retrieve provider from database
        const providerConfig = await prisma.aiProvider.findUnique({
          where: { provider: providerType },
        });

        if (!providerConfig?.encryptedApiKey) {
          return reply.status(409).send({
            error: 'PROVIDER_NOT_CONFIGURED',
            message: `Aucune clé ${providerType === 'OPENROUTER' ? 'OpenRouter' : 'Gemini'} : ajoutez-la dans Paramètres > Intelligence artificielle.`,
          });
        }

        // Build prompts with Anti-Slop rubric
        const { system, user } = buildEditorialPrompt(operationType, targetField, context);
        // Audit fixes must be precise and copy passages exactly: low temperature.
        const auditFix = operationType === 'SEO_AUDIT_FIX';

        // Create initial pending task
        const task = await prisma.aiTask.create({
          data: {
            articleId: articleId || null,
            providerId: providerConfig.id,
            providerType,
            modelId,
            verifiedZeroCost: true,
            operationType,
            inputContextJson: { operationType, targetField, context } as any,
            status: 'PENDING',
          },
        });

        taskId = task.id;
        let completionResult: { text: string; promptTokens: number; completionTokens: number; latencyMs: number };
        let usedModel = modelId;

        // Determine if we are running with real keys or mock test fallback
        const rawKey = providerConfig.encryptedApiKey ? decryptSecret(providerConfig.encryptedApiKey) : '';
        const isMockEnv =
          process.env.NODE_ENV === 'test' ||
          rawKey.includes('mock') ||
          rawKey.includes('test') ||
          process.env.MOCK_AI_RESPONSES === 'true';

        if (isMockEnv) {
          completionResult = generateMockAiCompletion(operationType, targetField, context);
        } else {
          // Up to 3 free models: requested, provider default, fallback, then the live catalogue.
          let candidates: string[] = [modelId, providerConfig.defaultModelId || '', providerConfig.fallbackFreeModelId || ''];
          if (providerType === 'OPENROUTER') {
            const { models, live } = await openRouterModels();
            const ids = models.map((m) => m.id);
            if (live) candidates = [...candidates.filter((c) => ids.includes(c)), ...ids];
          }
          candidates = [...new Set(candidates.filter((c) => c && validateZeroCostModel(providerType, c)))].slice(0, 3);
          const failures: string[] = [];
          let result: typeof completionResult | null = null;
          for (const candidate of candidates) {
            // Stay inside the proxy budget: do not start another model late.
            // One shared budget below the proxy timeout (200 s): each model gets what is left, 2 min max.
            const remaining = 170000 - (Date.now() - startTime);
            if (remaining < 20000) break;
            try {
              result =
                providerType === 'OPENROUTER'
                  ? await executeOpenRouterCompletion({
                      apiKey: rawKey,
                      modelId: candidate,
                      systemPrompt: system,
                      userPrompt: user,
                      temperature: auditFix ? 0.2 : 0.7,
                      maxTokens: auditFix ? 4096 : 2048,
                      timeoutMs: Math.min(120000, remaining)
                    })
                  : await executeGeminiCompletion({ apiKey: rawKey, modelId: candidate, systemPrompt: system, userPrompt: user, temperature: auditFix ? 0.2 : 0.7 });
              if (!result.text.trim()) throw new Error('empty completion');
              usedModel = candidate;
              break;
            } catch (execErr: any) {
              const msg = String(execErr?.message || execErr);
              failures.push(`${candidate}: ${msg.slice(0, 160)}`);
              server.log.warn(`[cmsAi] ${candidate} failed, trying next free model: ${msg.slice(0, 200)}`);
              // Bad key: no point trying other models.
              if (/\(401\)|\(403\)/.test(msg)) break;
            }
          }
          if (!result) {
            const rateLimited = failures.every((f) => f.includes('429'));
            const badKey = failures.some((f) => /\(401\)|\(403\)/.test(f));
            await prisma.aiTask.update({
              where: { id: task.id },
              data: { status: rateLimited ? 'RATE_LIMITED' : 'FAILED', errorMessage: failures.join(' | ').slice(0, 2000) }
            });
            return reply.status(rateLimited ? 429 : 502).send({
              error: rateLimited ? 'FREE_QUOTA_EXHAUSTED' : 'AI_PROVIDER_FAILED',
              message: badKey
                ? 'Clé refusée par le fournisseur : vérifiez-la dans Paramètres > Intelligence artificielle.'
                : rateLimited
                  ? 'Quota gratuit atteint sur les modèles disponibles : réessayez dans quelques minutes.'
                  : `Aucun modèle gratuit n’a répondu (${candidates.length} essayé(s)). Réessayez plus tard ou choisissez un autre modèle.`,
              attempts: failures
            });
          }
          completionResult = result;
        }

        // Update task to COMPLETED
        const completedTask = await prisma.aiTask.update({
          where: { id: task.id },
          data: {
            status: 'COMPLETED',
            modelId: usedModel,
            outputText: completionResult.text,
            promptTokens: completionResult.promptTokens,
            completionTokens: completionResult.completionTokens,
            latencyMs: completionResult.latencyMs || Date.now() - startTime,
          },
        });

        // Create Human-in-the-Loop pending suggestion
        // Notice: NEVER overwrite article content automatically!
        let targetArticleId = articleId;
        if (!targetArticleId) {
          const latestArt = await prisma.article.findFirst({
            where: { deletedAt: null },
            orderBy: { updatedAt: 'desc' },
          });
          if (latestArt) {
            targetArticleId = latestArt.id;
          }
        }

        let suggestion = null;
        if (targetArticleId) {
          suggestion = await prisma.aiSuggestion.create({
            data: {
              taskId: completedTask.id,
              articleId: targetArticleId,
              targetField,
              proposedValue: completionResult.text,
              rationale: `Généré via ${usedModel} (${operationType}) avec vérification stricte 0.00 USD.`,
              status: 'PENDING',
            },
          });
        }

        return reply.send({
          task: completedTask,
          suggestion,
          generatedText: completionResult.text,
          modelUsed: usedModel,
        });
      } catch (err: any) {
        server.log.error(err, '[cmsAi] Task execution error');
        if (taskId) {
          await prisma.aiTask
            .update({ where: { id: taskId }, data: { status: 'FAILED', errorMessage: String(err?.message || err).slice(0, 2000) } })
            .catch(() => undefined);
        }
        return reply.status(500).send({
          error: 'AI_EXECUTION_FAILED',
          message: err.message || 'AI generation failed',
        });
      }
    }
  );

  /**
   * 5. GET /api/v1/admin/articles/:id/ai-suggestions
   * Retrieves pending or reviewed AI suggestions for a specific article
   */
  server.get(
    '/api/v1/admin/articles/:id/ai-suggestions',
    async (
      request: FastifyRequest<{
        Params: { id: string };
        Querystring: { status?: string };
      }>,
      reply: FastifyReply
    ) => {
      try {
        const { id } = request.params;
        const { status } = request.query;

        const where: any = {};
        if (id && id !== 'all') {
          where.articleId = id;
        }
        if (status && ['PENDING', 'ACCEPTED', 'REJECTED'].includes(status.toUpperCase())) {
          where.status = status.toUpperCase();
        }

        const suggestions = await prisma.aiSuggestion.findMany({
          where,
          include: {
            task: {
              select: {
                id: true,
                operationType: true,
                modelId: true,
                verifiedZeroCost: true,
                createdAt: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        });

        return reply.send({ suggestions });
      } catch (err: any) {
        server.log.error(err, '[cmsAi] Failed to get suggestions');
        return reply.status(500).send({ error: 'INTERNAL_SERVER_ERROR', message: err.message });
      }
    }
  );

  /**
   * 6. POST /api/v1/admin/ai-suggestions/:id/accept (or /apply)
   * Human Approval Gate: Approves suggestion and applies it safely to article
   */
  const handleAcceptSuggestion = async (
    request: FastifyRequest<{
      Params: { id: string };
      Body: { applyToArticle?: boolean } | undefined;
    }>,
    reply: FastifyReply
  ) => {
    try {
      const { id } = request.params;
      // The editor applies accepted values itself (then autosaves with version control),
      // so it asks the server to only record the approval.
      const applyToArticle = (request.body as { applyToArticle?: boolean } | undefined)?.applyToArticle !== false;

      const suggestion = await prisma.aiSuggestion.findUnique({
        where: { id },
        include: { article: true },
      });

      if (!suggestion) {
        return reply.status(404).send({ error: 'SUGGESTION_NOT_FOUND', message: 'Suggestion not found' });
      }

      // Update suggestion status to ACCEPTED
      const updatedSuggestion = await prisma.aiSuggestion.update({
        where: { id },
        data: {
          status: 'ACCEPTED',
          reviewedAt: new Date(),
        },
      });

      // Update target field in article if applicable
      let updatedArticle = suggestion.article;
      if (applyToArticle && suggestion.articleId && suggestion.targetField) {
        const field = suggestion.targetField;
        // Only real Article columns (seoTitle, not the former non-existent metaTitle/targetKeyword).
        const validFields = ['title', 'metaTitle', 'seoTitle', 'metaDescription', 'excerpt', 'contentHtml'];

        if (validFields.includes(field)) {
          const updateData: any = {};
          if (field === 'title') updateData.title = suggestion.proposedValue;
          if (field === 'metaTitle' || field === 'seoTitle') updateData.seoTitle = suggestion.proposedValue.slice(0, 150);
          if (field === 'metaDescription') updateData.metaDescription = suggestion.proposedValue.slice(0, 350);
          if (field === 'excerpt') updateData.excerpt = suggestion.proposedValue;
          if (field === 'contentHtml') {
            updateData.contentHtml = suggestion.proposedValue;
            updateData.contentJson = { type: 'doc', content: [{ type: 'paragraph', text: suggestion.proposedValue }] };
          }

          updatedArticle = await prisma.article.update({
            where: { id: suggestion.articleId },
            data: updateData,
          });
        }
      }

      return reply.send({
        success: true,
        suggestion: updatedSuggestion,
        article: updatedArticle,
      });
    } catch (err: any) {
      server.log.error(err, '[cmsAi] Failed to accept suggestion');
      return reply.status(500).send({ error: 'INTERNAL_SERVER_ERROR', message: err.message });
    }
  };

  server.post('/api/v1/admin/ai-suggestions/:id/accept', handleAcceptSuggestion);
  server.post('/api/v1/admin/ai-suggestions/:id/apply', handleAcceptSuggestion);

  /**
   * 7. POST /api/v1/admin/ai-suggestions/:id/reject
   * Human Rejection Gate: Marks suggestion REJECTED without altering article
   */
  server.post(
    '/api/v1/admin/ai-suggestions/:id/reject',
    async (
      request: FastifyRequest<{
        Params: { id: string };
      }>,
      reply: FastifyReply
    ) => {
      try {
        const { id } = request.params;

        const suggestion = await prisma.aiSuggestion.findUnique({
          where: { id },
        });

        if (!suggestion) {
          return reply.status(404).send({ error: 'SUGGESTION_NOT_FOUND', message: 'Suggestion not found' });
        }

        const updated = await prisma.aiSuggestion.update({
          where: { id },
          data: {
            status: 'REJECTED',
            reviewedAt: new Date(),
          },
        });

        return reply.send({
          success: true,
          suggestion: updated,
        });
      } catch (err: any) {
        server.log.error(err, '[cmsAi] Failed to reject suggestion');
        return reply.status(500).send({ error: 'INTERNAL_SERVER_ERROR', message: err.message });
      }
    }
  );
}
