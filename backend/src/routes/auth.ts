// Auth routes: Login, Register, Profile, Verify
import { Hono } from 'hono';
import { Env, UserSession } from '../types';
import { hashPassword, verifyPassword, signJWT } from '../utils/crypto';
import { logAuditEvent } from '../utils/audit';
import { authMiddleware, AuthContext, getJwtSecret } from '../middleware/auth';

const auth = new Hono<{ Bindings: Env; Variables: { user: UserSession } }>();

// POST /api/auth/register (Supports Farmer or Expert registration)
auth.post('/register', async (c) => {
  try {
    const body = await c.req.json();
    const { name, email, password, role, phone, profile } = body;

    if (!name || !email || !password || !role) {
      return c.json({ success: false, error: 'Name, email, password, and role are required' }, 400);
    }

    if (!['farmer', 'expert'].includes(role)) {
      return c.json({ success: false, error: 'Public registration is only allowed for farmer or expert' }, 400);
    }

    // Check if user already exists
    const existing = await c.env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email.toLowerCase()).first();
    if (existing) {
      return c.json({ success: false, error: 'User with this email already exists' }, 409);
    }

    const userId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const passwordHash = await hashPassword(password);

    // Insert user
    await c.env.DB.prepare(`
      INSERT INTO users (id, name, email, password_hash, role, phone, is_active)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `).bind(userId, name, email.toLowerCase(), passwordHash, role, phone || null).run();

    // Insert corresponding profile
    if (role === 'farmer') {
      await c.env.DB.prepare(`
        INSERT INTO farmer_profiles (user_id, village, taluk, district, state, farm_size_acres, primary_crop)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(
        userId,
        profile?.village || 'Coimbatore Village',
        profile?.taluk || 'Coimbatore South',
        profile?.district || 'Coimbatore',
        profile?.state || 'Tamil Nadu',
        profile?.farm_size_acres ? parseFloat(profile.farm_size_acres) : 2.0,
        profile?.primary_crop || 'Banana'
      ).run();
    } else if (role === 'expert') {
      await c.env.DB.prepare(`
        INSERT INTO expert_profiles (user_id, specialization, institution, qualification, years_experience)
        VALUES (?, ?, ?, ?, ?)
      `).bind(
        userId,
        profile?.specialization || 'Agronomy & Crop Health',
        profile?.institution || 'Agricultural Institute',
        profile?.qualification || 'M.Sc. Agriculture',
        profile?.years_experience ? parseInt(profile.years_experience, 10) : 3
      ).run();
    }

    const sessionUser: UserSession = { id: userId, email: email.toLowerCase(), name, role };
    const token = await signJWT(sessionUser, getJwtSecret(c.env));

    await logAuditEvent(c.env, sessionUser, 'REGISTER', 'users', userId, `New ${role} registered: ${email}`);

    return c.json({
      success: true,
      message: 'Registration successful',
      token,
      user: sessionUser
    }, 201);
  } catch (err: any) {
    console.error('Registration error:', err);
    return c.json({ success: false, error: err.message || 'Registration failed' }, 500);
  }
});

// POST /api/auth/login
auth.post('/login', async (c) => {
  try {
    const { email, password } = await c.req.json();
    if (!email || !password) {
      return c.json({ success: false, error: 'Email and password are required' }, 400);
    }

    const user: any = await c.env.DB.prepare(`
      SELECT id, name, email, password_hash, role, phone, is_active
      FROM users WHERE email = ?
    `).bind(email.toLowerCase()).first();

    if (!user) {
      return c.json({ success: false, error: 'Invalid credentials' }, 401);
    }

    if (!user.is_active) {
      return c.json({ success: false, error: 'Account has been deactivated. Contact administrator.' }, 403);
    }

    const isValid = await verifyPassword(password, user.password_hash);
    if (!isValid) {
      return c.json({ success: false, error: 'Invalid credentials' }, 401);
    }

    const sessionUser: UserSession = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    };

    const token = await signJWT(sessionUser, getJwtSecret(c.env));

    await logAuditEvent(c.env, sessionUser, 'LOGIN', 'users', user.id, `User logged in from web client`);

    return c.json({
      success: true,
      token,
      user: sessionUser
    });
  } catch (err: any) {
    console.error('Login error:', err);
    return c.json({ success: false, error: err.message || 'Login failed' }, 500);
  }
});

// GET /api/auth/me (Protected current user & profile)
auth.get('/me', authMiddleware, async (c: AuthContext) => {
  const user = c.get('user');
  let profile = null;

  if (user.role === 'farmer') {
    profile = await c.env.DB.prepare('SELECT * FROM farmer_profiles WHERE user_id = ?').bind(user.id).first();
  } else if (user.role === 'expert') {
    profile = await c.env.DB.prepare('SELECT * FROM expert_profiles WHERE user_id = ?').bind(user.id).first();
  }

  const userRecord: any = await c.env.DB.prepare('SELECT id, name, email, role, phone, created_at FROM users WHERE id = ?').bind(user.id).first();

  return c.json({
    success: true,
    user: userRecord,
    profile
  });
});

export default auth;

