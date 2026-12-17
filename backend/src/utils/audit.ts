// Audit logging helper for D1
import { Env, UserSession } from '../types';

export async function logAuditEvent(
  env: Env,
  user: UserSession | null,
  action: string,
  entityType: string,
  entityId: string | null,
  details: string,
  ip = '127.0.0.1'
) {
  try {
    const id = `aud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    await env.DB.prepare(`
      INSERT INTO audit_logs (id, actor_id, actor_email, actor_role, action, entity_type, entity_id, details, ip_address)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      id,
      user?.id || null,
      user?.email || null,
      user?.role || null,
      action,
      entityType,
      entityId,
      details,
      ip
    ).run();
  } catch (err) {
    console.error('Failed to write audit log:', err);
  }
}

