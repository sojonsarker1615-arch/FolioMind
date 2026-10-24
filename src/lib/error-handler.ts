/**
 * FolioMind — Centralized Error Sanitization & Security Boundary
 *
 * Prevents information disclosure vulnerabilities by redacting API keys,
 * database connection URLs, internal SQL tables, and stack traces before
 * sending responses to client browsers.
 */

import { NextResponse } from "next/server";

const SENSITIVE_PATTERNS = [
  /postgresql:\/\/[^@]+@[^\s"']+/gi, // Database connection strings
  /https:\/\/[^@]+@[^\s"']+/gi,       // URLs with credentials
  /key=[a-zA-Z0-9_\-]+/gi,            // Query param API keys
  /sk_test_[a-zA-Z0-9]+/gi,           // Stripe secret keys
  /pk_test_[a-zA-Z0-9]+/gi,           // Stripe publishable keys
  /whsec_[a-zA-Z0-9]+/gi,             // Stripe webhook secrets
  /AIza[0-9A-Za-z\-_]{20,}/g,         // Google Gemini API keys
  /AKIA[0-9A-Z]{16}/g,                // AWS Access Key IDs
];

/**
 * Redacts any detected API keys, connection strings, or credentials from a string.
 */
export function redactSecrets(text: string): string {
  if (!text || typeof text !== "string") return "";

  let result = text;
  for (const pattern of SENSITIVE_PATTERNS) {
    result = result.replace(pattern, "[REDACTED]");
  }
  return result;
}

/**
 * Sanitizes an error message for safe transmission to client.
 * Returns the message if safe, or a generic fallback if the error reveals infrastructure details.
 */
export function sanitizeClientErrorMessage(
  error: any,
  fallback = "An unexpected error occurred. Please try again later."
): string {
  if (!error) return fallback;

  const rawMessage = typeof error === "string" ? error : error?.message || "";
  const cleaned = redactSecrets(rawMessage);

  // If the error message mentions internal database/infrastructure internals, mask it
  const isInternalLeak =
    cleaned.includes("prisma") ||
    cleaned.includes("PrismaClient") ||
    cleaned.includes("neon.tech") ||
    cleaned.includes("ECONNREFUSED") ||
    cleaned.includes("ETIMEDOUT") ||
    cleaned.includes("relation \"") ||
    cleaned.includes("column \"") ||
    cleaned.includes("syntax error at") ||
    cleaned.includes("Invalid `") ||
    cleaned.includes("aws-sdk") ||
    cleaned.includes("S3Client");

  if (isInternalLeak) {
    return fallback;
  }

  return cleaned || fallback;
}

export interface SafeErrorOptions {
  status?: number;
  endpoint?: string;
  method?: string;
  fallbackMessage?: string;
}

/**
 * Creates a standardized safe JSON error response.
 * Accepts either (error, status, fallback) or (error, options).
 */
export function safeErrorResponse(
  error: any,
  statusOrOptions: number | SafeErrorOptions = 500,
  fallback = "An unexpected server error occurred."
): NextResponse {
  let status = 500;
  let fallbackMessage = fallback;
  let logPrefix = "[Server Error]";

  if (typeof statusOrOptions === "number") {
    status = statusOrOptions;
  } else if (statusOrOptions && typeof statusOrOptions === "object") {
    status = statusOrOptions.status || 500;
    if (statusOrOptions.fallbackMessage) {
      fallbackMessage = statusOrOptions.fallbackMessage;
    }
    if (statusOrOptions.endpoint) {
      logPrefix = `[API ${statusOrOptions.endpoint}${statusOrOptions.method ? ` ${statusOrOptions.method}` : ""}]`;
    }
  }

  const safeMessage = sanitizeClientErrorMessage(error, fallbackMessage);

  // Log full sanitized detail on server console for observability
  console.error(`${logPrefix} Error ${status}:`, redactSecrets(String(error?.stack || error?.message || error)));

  return NextResponse.json(
    {
      success: false,
      error: safeMessage,
    },
    { status }
  );
}
