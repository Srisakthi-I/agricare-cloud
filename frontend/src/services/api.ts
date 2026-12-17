// Centralized API client with automatic JWT token attachment and error handling
const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ success: boolean; data?: T; error?: string; [key: string]: any }> {
  const token = localStorage.getItem('agricare_token');

  const headers: HeadersInit = {
    ...options.headers,
  };

  // If not FormData, default to application/json
  if (!(options.body instanceof FormData)) {
    (headers as Record<string, string>)['Content-Type'] = 'application/json';
  }

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  try {
    const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;
    const res = await fetch(url, { ...options, headers });
    const data = await res.json();

    if (!res.ok) {
      return {
        success: false,
        error: data.error || `HTTP ${res.status}: Request failed`,
        status: res.status
      };
    }

    return data;
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Network request failed'
    };
  }
}

export const api = {
  // Auth
  login: (credentials: any) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (payload: any) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => apiRequest('/auth/me'),

  // Reports
  createReport: (data: any) => apiRequest('/reports', { method: 'POST', body: JSON.stringify(data) }),
  getReports: (params: Record<string, string> = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/reports${query ? `?${query}` : ''}`);
  },
  getReportById: (id: string) => apiRequest(`/reports/${id}`),
  assignReport: (id: string, expertId?: string) =>
    apiRequest(`/reports/${id}/assign`, { method: 'PATCH', body: JSON.stringify({ expert_id: expertId }) }),
  updateReportStatus: (id: string, payload: { status: string; remarks?: string; rejection_reason?: string }) =>
    apiRequest(`/reports/${id}/status`, { method: 'PATCH', body: JSON.stringify(payload) }),

  // File Uploads & R2 Integrity
  uploadCropImage: (reportId: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiRequest(`/uploads/${reportId}`, { method: 'POST', body: formData });
  },
  verifyAttachmentIntegrity: (attachmentId: string) => apiRequest(`/uploads/verify/${attachmentId}`),
  getFileUrl: (attachmentId: string) => `${API_BASE}/uploads/file/${attachmentId}`,

  // Advisories
  createAdvisory: (payload: any) => apiRequest('/advisories', { method: 'POST', body: JSON.stringify(payload) }),
  getReportAdvisories: (reportId: string) => apiRequest(`/advisories/report/${reportId}`),

  // Reference
  getCropCategories: () => apiRequest('/reference/crops'),
  getDiseases: (params: Record<string, string> = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/reference/diseases${query ? `?${query}` : ''}`);
  },

  // Notifications
  getNotifications: () => apiRequest('/notifications'),
  markNotificationRead: (id: string) => apiRequest(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () => apiRequest('/notifications/read-all', { method: 'PATCH' }),

  // Stats / Dashboard
  getDashboardStats: () => apiRequest('/stats/dashboard'),

  // Admin
  getUsers: () => apiRequest('/admin/users'),
  toggleUserStatus: (userId: string, isActive: boolean) =>
    apiRequest(`/admin/users/${userId}/toggle-status`, { method: 'PATCH', body: JSON.stringify({ is_active: isActive }) }),
  getAuditLogs: (page = 1, limit = 50) => apiRequest(`/admin/audit-logs?page=${page}&limit=${limit}`),
};

