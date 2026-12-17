// Auth and RBAC middleware for Cloudflare Workers / Hono
import { Context, Next } from 'hono';
import { Env, UserRole, UserSession } from '../types';
import { verifyJWT } from '../utils/crypto';

export type AuthContext = Context<{
  Bindings: Env;
  Variables: {
    user: UserSession;
  };
}>;

export function getJwtSecret(env: Env): string {
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be configured as a secret with at least 32 characters');
  }
  return env.JWT_SECRET;
}

export async function authMiddleware(c: AuthContext, next: Next) {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ success: false, error: 'Authorization header missing or invalid' }, 401);
  }

  const token = authHeader.substring(7).trim();
  const user = await verifyJWT(token, getJwtSecret(c.env));

  if (!user) {
    return c.json({ success: false, error: 'Session expired or token invalid' }, 401);
  }

  c.set('user', user);
  await next();
}

export function requireRole(allowedRoles: UserRole[]) {
  return async (c: AuthContext, next: Next) => {
    const user = c.get('user');
    if (!user || !allowedRoles.includes(user.role)) {
      return c.json({
        success: false,
        error: `Access denied. Requires one of: [${allowedRoles.join(', ')}]`
      }, 403);
    }
    await next();
  };
}

