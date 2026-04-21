/**
 * Get current authenticated user
 * Uses manual authentication system
 */

import { getCurrentUser as getManualCurrentUser, User } from '@/lib/auth';

export type { User };

export async function getCurrentUser(): Promise<User | null> {
  return await getManualCurrentUser();
}
