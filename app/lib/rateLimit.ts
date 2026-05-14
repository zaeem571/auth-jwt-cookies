import { RateLimiterMemory } from "rate-limiter-flexible";

// 20 attempts per 15 minutes per IP
const limiter = new RateLimiterMemory({
  points: 20,
  duration: 60 * 5,
});

export async function checkRateLimit(ip: string) {
  try {
    await limiter.consume(ip);
    return { limited: false };
  } catch {
    return { limited: true };
  }
}
