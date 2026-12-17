// Agricultural Advisory Routes: issuance, review, and expert recommendations
import { Hono } from 'hono';
import { Env, UserSession } from '../types';
import { authMiddleware, requireRole, AuthContext } from '../middleware/auth';
import { logAuditEvent } from '../utils/audit';

const advisories = new Hono<{ Bindings: Env; Variables: { user: UserSession } }>();
advisories.use('*', authMiddleware);

// POST /api/advisories - Expert submits an advisory for a report
advisories.post('/', requireRole(['expert', 'admin']), async (c: AuthContext) => {
  try {
    const user = c.get('user');
    const body = await c.req.json();
    const {
      report_id,
      probable_disease_pest,
      observed_symptoms,
      assessment_notes,
      recommended_practices,
      preventive_measures,
      safety_precautions,
      follow_up_date
    } = body;

    if (!report_id || !probable_disease_pest || !assessment_notes || !recommended_practices) {
      return c.json({
        success: false,
        error: 'Report ID, disease diagnosis, assessment notes, and recommended practices are required.'
      }, 400);
    }

    const report: any = await c.env.DB.prepare(`
      SELECT id, reference_no, farmer_id, status FROM disease_reports WHERE id = ?
    `).bind(report_id).first();

    if (!report) {
      return c.json({ success: false, error: 'Disease report not found' }, 404);
    }

    const advisoryId = `adv_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    // 1. Insert Advisory Record into D1
    await c.env.DB.prepare(`
      INSERT INTO advisory_records (
        id, report_id, expert_id, probable_disease_pest, observed_symptoms,
        assessment_notes, recommended_practices, preventive_measures,
        safety_precautions, follow_up_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      advisoryId,
      report_id,
      user.id,
      probable_disease_pest,
      observed_symptoms || 'Expert verified symptoms from submitted data and field imagery.',
      assessment_notes,
      recommended_practices,
      preventive_measures || 'Regular monitoring and field sanitation.',
      safety_precautions || 'Always wear protective gear when applying biological or chemical treatments.',
      follow_up_date || null
    ).run();

    // 2. Update report status to 'Advisory Provided'
    await c.env.DB.prepare(`
      UPDATE disease_reports
      SET status = 'Advisory Provided', assigned_expert_id = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(user.id, report_id).run();

    // 3. Add to status history
    await c.env.DB.prepare(`
      INSERT INTO report_status_history (id, report_id, changed_by_user_id, previous_status, new_status, remarks)
      VALUES (?, ?, ?, ?, 'Advisory Provided', ?)
    `).bind(
      `hist_${Date.now()}`,
      report_id,
      user.id,
      report.status,
      `Advisory issued by ${user.name}: Diagnosed as ${probable_disease_pest}`
    ).run();

    // 4. Create in-app notification for the Farmer
    await c.env.DB.prepare(`
      INSERT INTO notifications (id, user_id, title, message, link_url)
      VALUES (?, ?, ?, ?, ?)
    `).bind(
      `notif_${Date.now()}`,
      report.farmer_id,
      `Advisory Issued for ${report.reference_no}`,
      `Expert ${user.name} has provided an advisory: "${probable_disease_pest}". Click to view instructions.`,
      `/reports/${report.id}`
    ).run();

    await logAuditEvent(c.env, user, 'CREATE_ADVISORY', 'advisory_records', advisoryId, `Issued for ${report.reference_no}`);

    return c.json({
      success: true,
      message: 'Agricultural advisory submitted successfully',
      advisoryId
    }, 201);
  } catch (err: any) {
    console.error('Error creating advisory:', err);
    return c.json({ success: false, error: err.message || 'Failed to submit advisory' }, 500);
  }
});

// GET /api/advisories/report/:reportId - Get all advisories for a report
advisories.get('/report/:reportId', async (c: AuthContext) => {
  try {
    const reportId = c.req.param('reportId');
    const { results } = await c.env.DB.prepare(`
      SELECT a.*, u.name as expert_name, ep.specialization, ep.institution, ep.qualification
      FROM advisory_records a
      JOIN users u ON a.expert_id = u.id
      LEFT JOIN expert_profiles ep ON ep.user_id = u.id
      WHERE a.report_id = ?
      ORDER BY a.created_at DESC
    `).bind(reportId).all();

    return c.json({ success: true, advisories: results });
  } catch (err: any) {
    console.error('Error fetching advisories:', err);
    return c.json({ success: false, error: err.message || 'Failed to fetch advisories' }, 500);
  }
});

export default advisories;

