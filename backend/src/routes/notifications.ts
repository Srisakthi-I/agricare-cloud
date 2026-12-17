// Notifications routes: fetch, mark as read, unread count
import { Hono } from 'hono';
import { Env, UserSession } from '../types';
import { authMiddleware, AuthContext } from '../middleware/auth';

const notifications = new Hono<{ Bindings: Env; Variables: { user: UserSession } }>();
notifications.use('*', authMiddleware);

// GET /api/notifications - User's notifications
notifications.get('/', async (c: AuthContext) => {
  try {
    const user = c.get('user');
    const { results } = await c.env.DB.prepare(`
      SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30
    `).bind(user.id).all();

    const unreadCount: any = await c.env.DB.prepare(`
      SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0
    `).bind(user.id).first();

    return c.json({
      success: true,
      notifications: results,
      unreadCount: unreadCount?.count || 0
    });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// PATCH /api/notifications/:id/read - Mark notification as read
notifications.patch('/:id/read', async (c: AuthContext) => {
  try {
    const user = c.get('user');
    const id = c.req.param('id');
    await c.env.DB.prepare(`
      UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?
    `).bind(id, user.id).run();

    return c.json({ success: true, message: 'Marked as read' });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// PATCH /api/notifications/read-all - Mark all as read
notifications.patch('/read-all', async (c: AuthContext) => {
  try {
    const user = c.get('user');
    await c.env.DB.prepare(`
      UPDATE notifications SET is_read = 1 WHERE user_id = ?
    `).bind(user.id).run();

    return c.json({ success: true, message: 'All notifications marked as read' });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

export default notifications;

