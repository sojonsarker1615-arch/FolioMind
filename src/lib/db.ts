import { PrismaClient } from "@prisma/client";

/**
 * Global singleton pattern for PrismaClient.
 *
 * In Next.js development, hot-module replacement (HMR) re-executes server modules on each change.
 * Attaching the PrismaClient instance to `globalThis` prevents creating multiple connections
 * to the PostgreSQL database, avoiding pool exhaustion.
 *
 * In production, a single instance is created per container / serverless instance.
 */

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["error", "warn"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}

export default db;
