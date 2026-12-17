// Disease Reports routes: submit, list, get by id, assign, status update
import { Hono } from 'hono';
import { Env, UserSession } from '../types';
import { authMiddleware, requireRole, AuthContext } from '../middleware/auth';
import { logAuditEvent } from '../utils/audit';

const reports = new Hono<{ Bindings: Env; Variables: { user: UserSession } }>();
reports.use('*', authMiddleware);

// Helper to generate reference number
function generateReferenceNo(): string {
  const year = new Date().getFullYear();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `REP-CBE-${year}-${randomSuffix}`;
}

// POST /api/reports - Farmer submits report
reports.post('/', requireRole(['farmer', 'admin']), async (c: AuthContext) => {
  try {
    const user = c.get('user');
    const body = await c.req.json();
    const {
      crop_name,
      crop_variety,
      village,
      district,
      state,
      gps_coordinates,
      symptoms_observed,
      affected_area_acres,
      severity,
      date_first_observed,
      weather_conditions,
      irrigation_type,
      fertilizer_used,
      additional_comments
    } = body;

    // Required field validation
    if (!crop_name || !village || !symptoms_observed || !severity || !date_first_observed) {
      return c.json({
        success: false,
        error: 'Crop name, village, symptoms, severity, and date first observed are required.'
      }, 400);
    }

    if (!['Low', 'Medium', 'High', 'Critical'].includes(severity)) {
      return c.json({ success: false, error: 'Severity must be Low, Medium, High, or Critical' }, 400);
    }

    const reportId = `rep_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const referenceNo = generateReferenceNo();

    // Insert into D1
    await c.env.DB.prepare(`
      INSERT INTO disease_reports (
        id, reference_no, farmer_id, crop_name, crop_variety,
        village, district, state, gps_coordinates, symptoms_observed,
        affected_area_acres, severity, date_first_observed, weather_conditions,
        irrigation_type, fertilizer_used, additional_comments, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Submitted')
    `).bind(
      reportId,
      referenceNo,
      user.id,
      crop_name,
      crop_variety || null,
      village,
      district || 'Coimbatore',
      state || 'Tamil Nadu',
      gps_coordinates || null,
      symptoms_observed,
      affected_area_acres ? parseFloat(affected_area_acres) : null,
      severity,
      date_first_observed,
      weather_conditions || null,
      irrigation_type || null,
      fertilizer_used || null,
      additional_comments || null
    ).run();

    // Initial status history
    await c.env.DB.prepare(`
      INSERT INTO report_status_history (id, report_id, changed_by_user_id, previous_status, new_status, remarks)
      VALUES (?, ?, ?, NULL, 'Submitted', 'Report submitted by farmer')
    `).bind(`hist_${Date.now()}`, reportId, user.id).run();

    // Audit log
    await logAuditEvent(c.env, user, 'CREATE_REPORT', 'disease_reports', reportId, `Created report ${referenceNo}`);

    return c.json({
      success: true,
      message: 'Report submitted successfully',
      reportId,
      referenceNo
    }, 201);
  } catch (err: any) {
    console.error('Error submitting report:', err);
    return c.json({ success: false, error: err.message || 'Report creation failed' }, 500);
  }
});

// GET /api/reports - List reports with role-based filtering
reports.get('/', async (c: AuthContext) => {
  try {
    const user = c.get('user');
    const { status, severity, crop, page = '1', limit = '50' } = c.req.query();

    let query = `
      SELECT r.*, u.name as farmer_name, u.phone as farmer_phone, exp.name as expert_name
      FROM disease_reports r
      LEFT JOIN users u ON r.farmer_id = u.id
      LEFT JOIN users exp ON r.assigned_expert_id = exp.id
      WHERE 1=1
    `;
    const params: any[] = [];

    // Role isolation: Farmers see only their own reports
    if (user.role === 'farmer') {
      query += ` AND r.farmer_id = ?`;
      params.push(user.id);
    } else if (user.role === 'expert') {
      // Experts see all reports assigned to them OR all unassigned reports needing review
      query += ` AND (r.assigned_expert_id = ? OR r.assigned_expert_id IS NULL)`;
      params.push(user.id);
    }

    if (status) {
      query += ` AND r.status = ?`;
      params.push(status);
    }
    if (severity) {
      query += ` AND r.severity = ?`;
      params.push(severity);
    }
    if (crop) {
      query += ` AND r.crop_name LIKE ?`;
      params.push(`%${crop}%`);
    }

    query += ` ORDER BY r.created_at DESC LIMIT ? OFFSET ?`;
    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    params.push(parseInt(limit, 10), offset);

    const { results } = await c.env.DB.prepare(query).bind(...params).all();

    return c.json({
      success: true,
      reports: results
    });
  } catch (err: any) {
    console.error('Error fetching reports:', err);
    return c.json({ success: false, error: err.message || 'Failed to fetch reports' }, 500);
  }
});

// GET /api/reports/:id - Detailed report view with attachments, advisory, and timeline
reports.get('/:id', async (c: AuthContext) => {
  try {
    const user = c.get('user');
    const id = c.req.param('id');

    const report: any = await c.env.DB.prepare(`
      SELECT r.*, u.name as farmer_name, u.phone as farmer_phone, u.email as farmer_email,
             exp.name as expert_name, exp.email as expert_email
      FROM disease_reports r
      LEFT JOIN users u ON r.farmer_id = u.id
      LEFT JOIN users exp ON r.assigned_expert_id = exp.id
      WHERE r.id = ? OR r.reference_no = ?
    `).bind(id, id).first();

    if (!report) {
      return c.json({ success: false, error: 'Report not found' }, 404);
    }

    // Role-based access enforcement: Farmer can only access their own report
    if (user.role === 'farmer' && report.farmer_id !== user.id) {
      return c.json({ success: false, error: 'Access denied to this report' }, 403);
    }

    // Fetch attachments
    const { results: attachments } = await c.env.DB.prepare(`
      SELECT * FROM report_attachments WHERE report_id = ? ORDER BY created_at ASC
    `).bind(report.id).all();

    // Fetch advisory records
    const { results: advisories } = await c.env.DB.prepare(`
      SELECT a.*, u.name as expert_name, ep.specialization, ep.institution
      FROM advisory_records a
      JOIN users u ON a.expert_id = u.id
      LEFT JOIN expert_profiles ep ON ep.user_id = u.id
      WHERE a.report_id = ? ORDER BY a.created_at DESC
    `).bind(report.id).all();

    // Fetch status history timeline
    const { results: history } = await c.env.DB.prepare(`
      SELECT h.*, u.name as changed_by_name, u.role as changed_by_role
      FROM report_status_history h
      JOIN users u ON h.changed_by_user_id = u.id
      WHERE h.report_id = ? ORDER BY h.created_at ASC
    `).bind(report.id).all();

    return c.json({
      success: true,
      report,
      attachments,
      advisories,
      history
    });
  } catch (err: any) {
    console.error('Error fetching report details:', err);
    return c.json({ success: false, error: err.message || 'Failed to fetch details' }, 500);
  }
});

// PATCH /api/reports/:id/assign - Assign report to an expert (Admin or self-assignment by Expert)
reports.patch('/:id/assign', requireRole(['expert', 'admin']), async (c: AuthContext) => {
  try {
    const user = c.get('user');
    const id = c.req.param('id');
    const body = await c.req.json();
    const expertId = user.role === 'admin' ? body.expert_id : user.id;

    if (!expertId) {
      return c.json({ success: false, error: 'Expert ID is required' }, 400);
    }

    const report: any = await c.env.DB.prepare('SELECT id, status, reference_no, farmer_id FROM disease_reports WHERE id = ?').bind(id).first();
    if (!report) {
      return c.json({ success: false, error: 'Report not found' }, 404);
    }

    const newStatus = report.status === 'Submitted' ? 'Under Review' : report.status;

    await c.env.DB.prepare(`
      UPDATE disease_reports
      SET assigned_expert_id = ?, status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(expertId, newStatus, id).run();

    // Insert history
    await c.env.DB.prepare(`
      INSERT INTO report_status_history (id, report_id, changed_by_user_id, previous_status, new_status, remarks)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(`hist_${Date.now()}`, id, user.id, report.status, newStatus, `Assigned to expert: ${expertId}`).run();

    // Notify farmer
    await c.env.DB.prepare(`
      INSERT INTO notifications (id, user_id, title, message, link_url)
      VALUES (?, ?, ?, ?, ?)
    `).bind(
      `notif_${Date.now()}`,
      report.farmer_id,
      `Report Under Review (${report.reference_no})`,
      'An agricultural expert has accepted and is reviewing your disease report.',
      `/reports/${report.id}`
    ).run();

    await logAuditEvent(c.env, user, 'ASSIGN_REPORT', 'disease_reports', id || null, `Assigned to ${expertId}`);

    return c.json({ success: true, message: 'Report assigned successfully' });
  } catch (err: any) {
    console.error('Error assigning report:', err);
    return c.json({ success: false, error: err.message || 'Failed to assign' }, 500);
  }
});

// PATCH /api/reports/:id/status - Update report status
reports.patch('/:id/status', requireRole(['expert', 'admin']), async (c: AuthContext) => {
  try {
    const user = c.get('user');
    const id = c.req.param('id');
    const { status, remarks, rejection_reason } = await c.req.json();

    const validStatuses = ['Submitted', 'Under Review', 'Additional Information Required', 'Advisory Provided', 'Resolved', 'Rejected'];
    if (!validStatuses.includes(status)) {
      return c.json({ success: false, error: 'Invalid status provided' }, 400);
    }

    const current: any = await c.env.DB.prepare('SELECT id, status, reference_no, farmer_id FROM disease_reports WHERE id = ?').bind(id).first();
    if (!current) {
      return c.json({ success: false, error: 'Report not found' }, 404);
    }

    await c.env.DB.prepare(`
      UPDATE disease_reports
      SET status = ?, rejection_reason = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(status, status === 'Rejected' ? (rejection_reason || 'Incomplete details') : null, id).run();

    // History record
    await c.env.DB.prepare(`
      INSERT INTO report_status_history (id, report_id, changed_by_user_id, previous_status, new_status, remarks)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(`hist_${Date.now()}`, id, user.id, current.status, status, remarks || null).run();

    // Notification to farmer
    await c.env.DB.prepare(`
      INSERT INTO notifications (id, user_id, title, message, link_url)
      VALUES (?, ?, ?, ?, ?)
    `).bind(
      `notif_${Date.now()}`,
      current.farmer_id,
      `Report Status Updated: ${status}`,
      `Your report ${current.reference_no} is now marked as "${status}".`,
      `/reports/${current.id}`
    ).run();

    await logAuditEvent(c.env, user, 'UPDATE_STATUS', 'disease_reports', id || null, `Changed status from ${current.status} to ${status}`);

    return c.json({ success: true, message: `Status updated to ${status}` });
  } catch (err: any) {
    console.error('Error updating status:', err);
    return c.json({ success: false, error: err.message || 'Failed to update status' }, 500);
  }
});

export default reports;

