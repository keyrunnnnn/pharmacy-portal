/**
 * Lightweight in-memory sliding-window rate limiter.
 * Suitable for single-instance Node servers and basic serverless burst mitigation.
 * For multi-region production deployments, pair with Upstash Redis or edge WAF.
 */

interface Bucket {
  timestamps: number[];
}

const buckets = new Map<string, Bucket>();
let lastCleanup = Date.now();

export function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "local";
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();

  // Periodic pruning to prevent unbounded memory growth
  if (now - lastCleanup > 60_000) {
    lastCleanup = now;
    for (const [k, b] of buckets.entries()) {
      const alive = b.timestamps.filter((t) => now - t < windowMs);
      if (alive.length === 0) buckets.delete(k);
      else b.timestamps = alive;
    }
  }

  const bucket = buckets.get(key) || { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < windowMs);

  if (bucket.timestamps.length >= maxRequests) {
    const oldest = bucket.timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    buckets.set(key, bucket);
    return { allowed: false, retryAfterSec };
  }

  bucket.timestamps.push(now);
  buckets.set(key, bucket);
  return { allowed: true, retryAfterSec: 0 };
}
