// Reference catalogue routes: Crops and Diseases catalogue
import { Hono } from 'hono';
import { Env } from '../types';

const reference = new Hono<{ Bindings: Env }>();

// GET /api/reference/crops - List all crop categories
reference.get('/crops', async (c) => {
  try {
    const { results } = await c.env.DB.prepare('SELECT * FROM crop_categories ORDER BY name ASC').all();
    return c.json({ success: true, categories: results });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

// GET /api/reference/diseases - Search & list diseases
reference.get('/diseases', async (c) => {
  try {
    const { category, search } = c.req.query();
    let query = `
      SELECT d.*, c.name as crop_category_name
      FROM disease_reference d
      JOIN crop_categories c ON d.crop_category_id = c.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (category) {
      query += ` AND (d.crop_category_id = ? OR c.name LIKE ?)`;
      params.push(category, `%${category}%`);
    }

    if (search) {
      query += ` AND (d.common_name LIKE ? OR d.scientific_name LIKE ? OR d.symptoms LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += ` ORDER BY d.common_name ASC`;
    const { results } = await c.env.DB.prepare(query).bind(...params).all();

    return c.json({ success: true, diseases: results });
  } catch (err: any) {
    return c.json({ success: false, error: err.message }, 500);
  }
});

export default reference;

