import { LIMITS } from "./limits";

export class SlidingWindowLimiter {
  private hits = new Map<string, number[]>();

  constructor(
    private readonly limit: number = LIMITS.maxPostsPerIp,
    private readonly windowMs: number = LIMITS.windowMs,
    private readonly now: () => number = () => Date.now(),
  ) {}

  check(key: string): { ok: boolean; remaining: number } {
    const time = this.now();
    const recent = (this.hits.get(key) ?? []).filter((stamp) => time - stamp < this.windowMs);
    if (recent.length >= this.limit) {
      this.hits.set(key, recent);
      return { ok: false, remaining: 0 };
    }
    recent.push(time);
    this.hits.set(key, recent);
    return { ok: true, remaining: this.limit - recent.length };
  }
}

export function clientIp(request: Request): string {
  return request.headers.get("cf-connecting-ip")?.trim() || "unknown";
}
