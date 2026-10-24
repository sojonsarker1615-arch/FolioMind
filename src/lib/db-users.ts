import { db } from "@/lib/db";
import { AuthenticatedUser, requireAuth, getAuthenticatedUser } from "@/lib/auth";
import type { User as DbUser } from "@prisma/client";

/**
 * Retrieves or creates a PostgreSQL user record from a verified Clerk identity.
 *
 * Pattern: On-Demand Lazy Synchronization
 * While webhooks are recommended for asynchronous event handling in production,
 * this function guarantees that any verified Clerk user has a corresponding
 * relational user record in PostgreSQL upon their first authenticated database request,
 * without requiring external webhook listener infrastructure during local development.
 *
 * Security: Always pass a cryptographically verified `AuthenticatedUser` retrieved
 * via `getAuthenticatedUser()` or `requireAuth()`. NEVER pass client-supplied IDs.
 */
export async function getOrCreateUser(authUser: AuthenticatedUser): Promise<DbUser> {
  if (!authUser.userId) {
    throw new Error("Invalid session: Clerk user ID is missing.");
  }

  try {
    // 1. Check if user already exists by unique Clerk ID
    const existingUser = await db.user.findUnique({
      where: { clerkId: authUser.userId },
    });

    if (existingUser) {
      // Lazy update: keep name, email, or image in sync if updated in Clerk
      const hasChanges =
        (authUser.email && existingUser.email !== authUser.email) ||
        (authUser.name && existingUser.name !== authUser.name) ||
        (authUser.imageUrl && existingUser.imageUrl !== authUser.imageUrl);

      if (hasChanges) {
        return await db.user.update({
          where: { id: existingUser.id },
          data: {
            email: authUser.email ?? existingUser.email,
            name: authUser.name ?? existingUser.name,
            imageUrl: authUser.imageUrl ?? existingUser.imageUrl,
          },
        });
      }

      return existingUser;
    }

    // 2. User does not exist, create new relational user
    return await db.user.create({
      data: {
        clerkId: authUser.userId,
        email: authUser.email,
        name: authUser.name,
        imageUrl: authUser.imageUrl,
      },
    });
  } catch (error) {
    // Sanitize error logging to avoid exposing database connection credentials
    console.error("[Database] Failed to find or create user for Clerk ID:", authUser.userId);
    throw new Error("Database operation failed: Unable to synchronize user profile.");
  }
}

/**
 * Server-side helper that combines Clerk authentication check and PostgreSQL
 * user record retrieval.
 *
 * Throws 401 Unauthorized if no active Clerk session exists.
 * Returns the strongly-typed PostgreSQL User model.
 */
export async function getCurrentDbUser(): Promise<DbUser> {
  const authUser = await requireAuth();
  return getOrCreateUser(authUser);
}

/**
 * Looks up a PostgreSQL user by their Clerk user ID (e.g. "user_2...").
 */
export async function getUserByClerkId(clerkId: string): Promise<DbUser | null> {
  try {
    return await db.user.findUnique({
      where: { clerkId },
    });
  } catch (error) {
    console.error("[Database] Failed to lookup user by Clerk ID:", clerkId);
    throw new Error("Database lookup failed.");
  }
}

/**
 * Looks up a PostgreSQL user by their internal database CUID.
 */
export async function getUserById(id: string): Promise<DbUser | null> {
  try {
    return await db.user.findUnique({
      where: { id },
    });
  } catch (error) {
    console.error("[Database] Failed to lookup user by internal ID:", id);
    throw new Error("Database lookup failed.");
  }
}
