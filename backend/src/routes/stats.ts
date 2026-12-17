// Analytics routes: Database-driven dynamic statistics (Recharts format)
import { Hono } from 'hono';
import { Env, UserSession } from '../types';
import { authMiddleware, AuthContext } from '../middleware/auth';

const stats = new Hono<{ Bindings: Env; Variables: { user: UserSession } }>();
stats.use('*', authMiddleware);

// GET /api/stats/dashboard - Metrics dynamically queried from D1
stats.get('/dashboard', async (c: AuthContext) => {
  try {
    const user = c.get('user');

    if (user.role === 'farmer') {
      const totalReports: any = await c.env.DB.prepare('SELECT COUNT(*) as c FROM disease_reports WHERE farmer_id = ?').bind(user.id).first();
      const pendingReports: any = await c.env.DB.prepare("SELECT COUNT(*) as c FROM disease_reports WHERE farmer_id = ? AND status IN ('Submitted', 'Under Review')").bind(user.id).first();
      const advisoryProvided: any = await c.env.DB.prepare("SELECT COUNT(*) as c FROM disease_reports WHERE farmer_id = ? AND status = 'Advisory Provided'").bind(user.id).first();
      const resolvedReports: any = await c.env.DB.prepare("SELECT COUNT(*) as c FROM disease_reports WHERE farmer_id = ? AND status = 'Resolved'").bind(user.id).first();

      return c.json({
        success: true,
        stats: {
          total: totalReports?.c || 0,
          pending: pendingReports?.c || 0,
          advisoryProvided: advisoryProvided?.c || 0,
          resolved: resolvedReports?.c || 0
        }
      });
    }

    if (user.role === 'expert') {
      const assigned: any = await c.env.DB.prepare('SELECT COUNT(*) as c FROM disease_reports WHERE assigned_expert_id = ?').bind(user.id).first();
      const pendingReview: any = await c.env.DB.prepare("SELECT COUNT(*) as c FROM disease_reports WHERE (assigned_expert_id = ? OR assigned_expert_id IS NULL) AND status IN ('Submitted', 'Under Review')").bind(user.id).first();
      const highSeverity: any = await c.env.DB.prepare("SELECT COUNT(*) as c FROM disease_reports WHERE severity IN ('High', 'Critical') AND status != 'Resolved'").first();
      const advisoriesGiven: any = await c.env.DB.prepare('SELECT COUNT(*) as c FROM advisory_records WHERE expert_id = ?').bind(user.id).first();

      return c.json({
        success: true,
        stats: {
          assigned: assigned?.c || 0,
          pendingReview: pendingReview?.c || 0,
          highSeverity: highSeverity?.c || 0,
          advisoriesGiven: advisoriesGiven?.c || 0
        }
      });
    }

    // Admin metrics: system-wide
    const totalFarmers: any = await c.env.DB.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'farmer'").first();
    const totalExperts: any = await c.env.DB.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'expert'").first();
    const totalReports: any = await c.env.DB.prepare('SELECT COUNT(*) as c FROM disease_reports').first();
    const resolvedReports: any = await c.env.DB.prepare("SELECT COUNT(*) as c FROM disease_reports WHERE status = 'Resolved'").first();
    const pendingReports: any = await c.env.DB.prepare("SELECT COUNT(*) as c FROM disease_reports WHERE status IN ('Submitted', 'Under Review')").first();

    // Reports by Crop (for Pie/Bar Chart)
    const { results: reportsByCrop } = await c.env.DB.prepare(`
      SELECT crop_name as name, COUNT(*) as count
      FROM disease_reports
      GROUP BY crop_name
      ORDER BY count DESC
    `).all();

    // Reports by Severity (for Bar Chart)
    const { results: reportsBySeverity } = await c.env.DB.prepare(`
      SELECT severity as name, COUNT(*) as count
      FROM disease_reports
      GROUP BY severity
    `).all();

    // Reports by District
    const { results: reportsByDistrict } = await c.env.DB.prepare(`
      SELECT district as name, COUNT(*) as count
      FROM disease_reports
      GROUP BY district
    `).all();

    return c.json({
      success: true,
      stats: {
        totalFarmers: totalFarmers?.c || 0,
        totalExperts: totalExperts?.c || 0,
        totalReports: totalReports?.c || 0,
        resolvedReports: resolvedReports?.c || 0,
        pendingReports: pendingReports?.c || 0,
        reportsByCrop,
        reportsBySeverity,
        reportsByDistrict
      }
    });
  } catch (err: any) {
    console.error('Stats error:', err);
    return c.json({ success: false, error: err.message }, 500);
  }
});

export default stats;

