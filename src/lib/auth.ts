import { auth, currentUser } from "@clerk/nextjs/server";

export interface AuthenticatedUser {
  userId: string;
  email: string | null;
  name: string | null;
  imageUrl: string | null;
}

/**
 * Server-side helper to retrieve the current authenticated user context from Clerk.
 * Returns null if the request is not authenticated.
 *
 * Security Rule: Never rely on client-supplied user identifiers. Always derive user
 * identity from the cryptographically verified session token on the server.
 */
export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  try {
    const session = await auth();

    if (!session || !session.userId) {
      return null;
    }

    const user = await currentUser();

    const primaryEmail =
      user?.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)?.emailAddress ||
      user?.emailAddresses[0]?.emailAddress ||
      null;

    const fullName =
      user?.firstName && user?.lastName
        ? `${user.firstName} ${user.lastName}`
        : user?.firstName || user?.username || null;

    return {
      userId: session.userId,
      email: primaryEmail,
      name: fullName,
      imageUrl: user?.imageUrl || null,
    };
  } catch (error) {
    // If Clerk is not configured with keys or session verification fails
    return null;
  }
}

/**
 * Server-side authorization guard for Server Actions and API Route handlers.
 * Throws an Error with 401 Unauthorized status if the request is not authenticated.
 *
 * Mandatory Architecture Rule (Phase 2 & beyond):
 * Every document, conversation, message, and account-specific operation MUST be scoped
 * to `userId` retrieved from this function and verified against the resource's ownership.
 */
export async function requireAuth(): Promise<AuthenticatedUser> {
  const user = await getAuthenticatedUser();

  if (!user) {
    throw new Error("Unauthorized: Active session required to perform this action.");
  }

  return user;
}

/**
 * Validates that a resource belongs to the currently authenticated user.
 * Phase 2 enforces identity verification; Phase 3 will bind this to PostgreSQL rows.
 *
 * @param resourceOwnerId The userId associated with the target resource in the database
 * @param authenticatedUserId The verified userId from Clerk session
 */
export function assertResourceOwnership(
  resourceOwnerId: string,
  authenticatedUserId: string
): boolean {
  if (!resourceOwnerId || !authenticatedUserId) {
    throw new Error("Forbidden: Missing identity verification parameters.");
  }

  if (resourceOwnerId !== authenticatedUserId) {
    throw new Error("Forbidden: You do not have permission to access or modify this resource.");
  }

  return true;
}
