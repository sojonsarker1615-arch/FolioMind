/**
 * FolioMind — Centralized Sliding-Window Rate Limiting Service
 *
 * Implements sliding-window request throttling to protect compute, database,
 * and AI API quotas against rapid bursts, loop spamming, and denial-of-service attempts.
 */

import { NextRequest, NextResponse } from "next/server";

interface RateLimitEntry {
  timestamps: number[];
}

// In-memory sliding window store with automatic expiration
const memoryStore = new Map<string, RateLimitEntry>();

// Periodic cleanup every 5 minutes to prevent memory growth
let lastCleanup = Date.now();
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;

function cleanupExpiredEntries(windowMs: number) {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;
  lastCleanup = now;

  for (const [key, entry] of memoryStore.entries()) {
    entry.timestamps = entry.timestamps.filter((t) => now - t < windowMs);
    if (entry.timestamps.length === 0) {
      memoryStore.delete(key);
    }
  }
}

export interface RateLimitOptions {
  /** Maximum number of allowed requests in the time window */
  maxRequests: number;
  /** Sliding window duration in milliseconds (default: 60,000ms = 1 minute) */
  windowMs?: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetMs: number;
  retryAfterSec: number;
}

export const RATE_LIMIT_CONFIGS = {
  /** AI Chat & RAG completions: 20 queries per minute */
  CHAT: { maxRequests: 20, windowMs: 60_000 },
  /** File uploads: 15 batch/single uploads per minute */
  UPLOAD: { maxRequests: 15, windowMs: 60_000 },
  /** Document text extraction & vector indexing: 10 processes per minute */
  PROCESS: { maxRequests: 10, windowMs: 60_000 },
  /** Vector similarity searches: 30 searches per minute */
  SEARCH: { maxRequests: 30, windowMs: 60_000 },
  /** Stripe checkout session & billing portal: 10 requests per minute */
  BILLING: { maxRequests: 10, windowMs: 60_000 },
} as const;

/**
 * Extracts client IP safely from request headers.
 */
export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const firstIp = forwarded.split(",")[0].trim();
    if (firstIp) return firstIp;
  }

  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  return "127.0.0.1";
}

/**
 * Evaluates rate limit using a sliding-window counter.
 */
export function checkRateLimit(
  key: string,
  options: RateLimitOptions
): RateLimitResult {
  const windowMs = options.windowMs || 60_000;
  const maxRequests = options.maxRequests;
  const now = Date.now();

  cleanupExpiredEntries(windowMs);

  let entry = memoryStore.get(key);
  if (!entry) {
    entry = { timestamps: [] };
    memoryStore.set(key, entry);
  }

  // Filter timestamps within current sliding window
  entry.timestamps = entry.timestamps.filter((t) => now - t < windowMs);

  const currentCount = entry.timestamps.length;
  const allowed = currentCount < maxRequests;

  if (allowed) {
    entry.timestamps.push(now);
  }

  const remaining = Math.max(0, maxRequests - entry.timestamps.length);
  const oldestTimestamp = entry.timestamps[0] || now;
  const resetMs = Math.max(0, windowMs - (now - oldestTimestamp));
  const retryAfterSec = Math.ceil(resetMs / 1000) || 1;

  return {
    allowed,
    limit: maxRequests,
    remaining,
    resetMs,
    retryAfterSec,
  };
}

/**
 * Generates standard HTTP 429 Too Many Requests response with RFC rate limit headers.
 */
export function rateLimitResponse(
  result: RateLimitResult,
  customMessage?: string
): NextResponse {
  const message =
    customMessage ||
    `Rate limit exceeded. Too many requests. Please retry in ${result.retryAfterSec} second${result.retryAfterSec > 1 ? "s" : ""}.`;

  return NextResponse.json(
    {
      success: false,
      error: message,
      rateLimited: true,
      retryAfter: result.retryAfterSec,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(result.retryAfterSec),
        "X-RateLimit-Limit": String(result.limit),
        "X-RateLimit-Remaining": String(result.remaining),
        "X-RateLimit-Reset": String(Math.ceil((Date.now() + result.resetMs) / 1000)),
      },
    }
  );
}

export const createRateLimitResponse = rateLimitResponse;

/**
 * Reset memory store (used in test fixtures).
 */
export function _resetRateLimitStore(): void {
  memoryStore.clear();
}
