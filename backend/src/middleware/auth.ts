import { Context, Next } from 'hono';
import { auth } from '../lib/auth.js';

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  organizationId?: string;
}

export async function authMiddleware(c: Context, next: Next) {
  try {
    // Better Auth uses cookies for session management
    // Pass all headers (including cookies) to getSession
    const session = await auth.api.getSession({
      headers: c.req.raw.headers,
    });

    if (!session || !session.user) {
      return c.json({ error: 'Unauthorized - No valid session' }, 401);
    }

    // Attach user to context
    c.set('user', {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
    });

    await next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return c.json({ error: 'Unauthorized' }, 401);
  }
}

export function getAuthUser(c: Context): AuthUser {
  const user = c.get('user');
  if (!user) {
    throw new Error('User not authenticated');
  }
  return user;
}
