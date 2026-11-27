export interface PureRedirectRule {
  id: string;
  sourcePath: string;
  targetPath: string;
  statusCode: number;
  isActive: boolean;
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
 * Pure memory simulator for redirect chain flattening algorithm.
 */
export function simulateChainFlattening(
  existingRules: PureRedirectRule[],
  newSource: string,
  newTarget: string
): { rules: PureRedirectRule[]; finalSource: string; finalTarget: string } {
  const sourcePath = normalizeRedirectPath(newSource);
  let targetPath = normalizeRedirectPath(newTarget);

  if (sourcePath === targetPath) {
    return { rules: [...existingRules], finalSource: sourcePath, finalTarget: targetPath };
  }

  let rules = [...existingRules];

  // Follow outgoing chain up to 5 hops
  let hops = 0;
  let currentTarget = targetPath;
  while (hops < 5) {
    const existingTargetRule = rules.find((r) => r.sourcePath === currentTarget && r.isActive);
    if (!existingTargetRule) break;
    if (existingTargetRule.targetPath === sourcePath || existingTargetRule.targetPath === currentTarget) {
      // Break cycle
      rules = rules.filter((r) => r.id !== existingTargetRule.id);
      break;
    }
    currentTarget = normalizeRedirectPath(existingTargetRule.targetPath);
    hops++;
  }
  targetPath = currentTarget;

  // Eliminate direct loops: no rule where sourcePath === targetPath
  rules = rules.filter((r) => r.sourcePath !== targetPath);

  // Flatten incoming targeting sourcePath
  rules = rules.map((r) => {
    if (r.targetPath === sourcePath) {
      return { ...r, targetPath };
    }
    return r;
  });

  // Upsert the new rule
  const existingIdx = rules.findIndex((r) => r.sourcePath === sourcePath);
  const newRule: PureRedirectRule = {
    id: existingIdx >= 0 ? rules[existingIdx].id : `rule-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    sourcePath,
    targetPath,
    statusCode: 301,
    isActive: true
  };

  if (existingIdx >= 0) {
    rules[existingIdx] = newRule;
  } else {
    rules.push(newRule);
  }

  // Multi-pass transitive closure to flatten any intermediate hops (A -> B, B -> C -> A -> C)
  let changed = true;
  let passes = 0;
  while (changed && passes < 10) {
    changed = false;
    passes++;
    for (const r of rules) {
      const next = rules.find((other) => other.sourcePath === r.targetPath && other.id !== r.id && other.isActive);
      if (next && next.targetPath !== r.targetPath && next.targetPath !== r.sourcePath) {
        r.targetPath = next.targetPath;
        changed = true;
      }
    }
  }

  return { rules, finalSource: sourcePath, finalTarget: targetPath };
}
