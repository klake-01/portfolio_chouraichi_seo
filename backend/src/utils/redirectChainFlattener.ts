import type { PrismaClient } from '@prisma/client';

export interface RedirectLookupResult {
  targetPath: string;
  statusCode: number;
}

export function normalizeRedirectPath(rawPath: string): string {
  if (!rawPath) return '/';
  let p = rawPath.trim().toLowerCase();
  
  if (p.startsWith('http://') || p.startsWith('https://')) {
    try {
      const u = new URL(p);
      p = u.pathname;
    } catch {
      // fallback
    }
  }

  p = p.replace(/\/+/g, '/');
  if (!p.startsWith('/')) p = '/' + p;
  
  if (!p.includes('.') && !p.endsWith('/')) {
    p = p + '/';
  }

  return p;
}

/**
 * Flattens redirect chains and eliminates redirect loops in PostgreSQL.
 */
export async function flattenAndUpsertRedirect(
  prismaTx: any,
  rawSource: string,
  rawTarget: string,
  articleId?: string | null
): Promise<{ sourcePath: string; targetPath: string; statusCode: number }> {
  const sourcePath = normalizeRedirectPath(rawSource);
  let targetPath = normalizeRedirectPath(rawTarget);

  if (sourcePath === targetPath) {
    return { sourcePath, targetPath, statusCode: 301 };
  }

  // 1. Follow outgoing chain from targetPath (max 5 hops to prevent loops)
  let hops = 0;
  let currentTarget = targetPath;
  while (hops < 5) {
    const existingTargetRule = await prismaTx.urlRedirect.findUnique({
      where: { sourcePath: currentTarget }
    });
    if (!existingTargetRule || !existingTargetRule.isActive) {
      break;
    }
    if (existingTargetRule.targetPath === sourcePath || existingTargetRule.targetPath === currentTarget) {
      // Cycle detected: delete the cyclical source rule so target remains final
      await prismaTx.urlRedirect.delete({
        where: { id: existingTargetRule.id }
      });
      break;
    }
    currentTarget = normalizeRedirectPath(existingTargetRule.targetPath);
    hops++;
  }
  targetPath = currentTarget;

  if (sourcePath === targetPath) {
    return { sourcePath, targetPath, statusCode: 301 };
  }

  // 2. Eliminate pre-existing rule whose sourcePath === targetPath (prevent immediate A -> B -> A)
  await prismaTx.urlRedirect.deleteMany({
    where: { sourcePath: targetPath }
  });

  // 3. Flatten existing incoming redirects: anything pointing to sourcePath now points to targetPath
  await prismaTx.urlRedirect.updateMany({
    where: { targetPath: sourcePath },
    data: { targetPath }
  });

  // 4. Upsert sourcePath -> targetPath
  await prismaTx.urlRedirect.upsert({
    where: { sourcePath },
    update: {
      targetPath,
      statusCode: 301,
      articleId: articleId || null,
      isActive: true
    },
    create: {
      sourcePath,
      targetPath,
      statusCode: 301,
      articleId: articleId || null,
      isActive: true
    }
  });

  // 5. Multi-pass transitive closure on any active rules in DB that target an intermediate sourcePath
  // Fetch active redirects and flatten any chains (e.g. A -> B and B -> C => A -> C)
  const activeRules = await prismaTx.urlRedirect.findMany({
    where: { isActive: true },
    select: { id: true, sourcePath: true, targetPath: true }
  });

  for (const rule of activeRules) {
    const intermediateTarget = activeRules.find(
      (other: any) => other.sourcePath === rule.targetPath && other.id !== rule.id
    );
    if (intermediateTarget && intermediateTarget.targetPath !== rule.targetPath && intermediateTarget.targetPath !== rule.sourcePath) {
      await prismaTx.urlRedirect.update({
        where: { id: rule.id },
        data: { targetPath: intermediateTarget.targetPath }
      });
    }
  }

  return { sourcePath, targetPath, statusCode: 301 };
}

/**
 * Fast lookup for redirect matching a request path.
 */
export async function lookupRedirect(
  prisma: PrismaClient,
  rawPath: string
): Promise<RedirectLookupResult | null> {
  const normalized = normalizeRedirectPath(rawPath);
  const redirect = await prisma.urlRedirect.findFirst({
    where: {
      sourcePath: normalized,
      isActive: true
    }
  });

  if (!redirect) return null;

  // Increment hit count asynchronously in background
  prisma.urlRedirect.update({
    where: { id: redirect.id },
    data: {
      hitCount: { increment: 1 },
      lastHitAt: new Date()
    }
  }).catch(() => {});

  return {
    targetPath: redirect.targetPath,
    statusCode: redirect.statusCode
  };
}
