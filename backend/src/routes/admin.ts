// Admin routes: User management, Audit logs, System status
import { Hono } from 'hono';
import { Env, UserSession } from '../types';
import { authMiddleware, requireRole, AuthContext } from '../middleware/auth';
import { logAuditEvent } from '../utils/audit';

const admin = new Hono<{ Bindings: Env; Variables: { user: UserSession } }>();
admin.use('*', authMiddleware);
admin.use('*', requireRole(['admin']));

// GET /api/admin/users - List users with profiles
admin.get('/users', async (c: AuthContext) => {
  try {
    const { results } = await c.env.DB.prepare(`
      SELECT u.id, u.name, u.email, u.role, u.phone, u.is_active, u.created_at,
             fp.village, fp.district as farm_district, fp.farm_size_acres, fp.primary_crop,
             ep.specialization, ep.institution
      FROM users u
      LEFT JOIN farmer_profiles fp ON u.id = fp.user_id
      LEFT JOIN expert_profiles ep ON u.id = ep.user_id
      ORDER BY u.created_at DESC
    `).all();

    return c.json({ success: true, users: results });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// PATCH /api/admin/users/:id/toggle-status - Activate/Deactivate user
admin.patch('/users/:id/toggle-status', async (c: AuthContext) => {
  try {
    const adminUser = c.get('user');
    const targetUserId = c.req.param('id');
    const { is_active } = await c.req.json();

    await c.env.DB.prepare('UPDATE users SET is_active = ? WHERE id = ?').bind(is_active ? 1 : 0, targetUserId).run();

    await logAuditEvent(
      c.env,
      adminUser,
      is_active ? 'ACTIVATE_USER' : 'DEACTIVATE_USER',
      'users',
      targetUserId || null,
      `User ${targetUserId} status changed to ${is_active ? 'active' : 'inactive'}`
    );

    return c.json({ success: true, message: `User status updated` });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// GET /api/admin/audit-logs - View system audit events
admin.get('/audit-logs', async (c: AuthContext) => {
  try {
    const { page = '1', limit = '100' } = c.req.query();
    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    const { results } = await c.env.DB.prepare(`
      SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT ? OFFSET ?
    `).bind(parseInt(limit, 10), offset).all();

    return c.json({ success: true, auditLogs: results });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

export default admin;

