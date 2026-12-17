// Main Worker entry point for AgriCare Cloud API
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { Env, UserSession } from './types';

// Route modules
import auth from './routes/auth';
import reports from './routes/reports';
import uploads from './routes/uploads';
import advisories from './routes/advisories';
import reference from './routes/reference';
import notifications from './routes/notifications';
import stats from './routes/stats';
import admin from './routes/admin';

const app = new Hono<{ Bindings: Env; Variables: { user: UserSession } }>();

// Enable CORS for Cloudflare Pages and local development
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposeHeaders: ['Content-Length', 'X-AgriCare-SHA256'],
  maxAge: 86400,
}));

// Health check / Service info
app.get('/health', (c) => {
  return c.json({
    status: 'healthy',
    service: 'AgriCare Cloud API',
    region: 'Coimbatore, Tamil Nadu',
    cloud: 'Cloudflare Workers (Edge Serverless)',
    database: 'Cloudflare D1 (Serverless SQLite)',
    storage: 'Cloudflare R2 (Zero-Egress Object Storage)',
    timestamp: new Date().toISOString()
  });
});

// Mount modular sub-routes under /api
app.route('/api/auth', auth);
app.route('/api/reports', reports);
app.route('/api/uploads', uploads);
app.route('/api/advisories', advisories);
app.route('/api/reference', reference);
app.route('/api/notifications', notifications);
app.route('/api/stats', stats);
app.route('/api/admin', admin);

// 404 handler
app.notFound((c) => {
  return c.json({ success: false, error: 'Route not found in AgriCare Cloud API' }, 404);
});

// Global Error Handler
app.onError((err, c) => {
  console.error('Unhandled Worker Exception:', err);
  return c.json({
    success: false,
    error: err.message || 'Internal Server Error'
  }, 500);
});

export default app;

