export type RateLimitResult = { allowed: true } | { allowed: false; retryAfterSeconds: number };

export type RateLimiter = {
  check: (key: string, now?: number) => RateLimitResult;
};

type Window = { count: number; resetAt: number };

const MAX_TRACKED_KEYS = 10_000;

// Janela fixa em memória. Em ambiente serverless cada instância tem a própria
// memória, então o limite é por instância — ver README (limitações) para a
// camada recomendada em produção (regra de rate limit do firewall da Vercel).
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }): RateLimiter {
  const windows = new Map<string, Window>();

  function prune(now: number) {
    for (const [key, window] of windows) {
      if (window.resetAt <= now) windows.delete(key);
    }
  }

  return {
    check(key, now = Date.now()) {
      if (windows.size > MAX_TRACKED_KEYS) prune(now);

      const current = windows.get(key);
      if (!current || current.resetAt <= now) {
        windows.set(key, { count: 1, resetAt: now + windowMs });
        return { allowed: true };
      }

      if (current.count >= limit) {
        return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)) };
      }

      current.count += 1;
      return { allowed: true };
    },
  };
}
