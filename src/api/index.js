import api from './axiosInstance';

export const authApi = {
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data.data),
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data.data),
  me: () => api.get('/auth/me').then((r) => r.data.data),
};

export const userApi = {
  uploadMyAvatar: (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return api
      .post('/users/me/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data.data);
  },
};

export const policyApi = {
  getAll: () => api.get('/policies').then((r) => r.data.data),
  getPaged: (params) => api.get('/policies/paged', { params }).then((r) => r.data.data),
  getById: (id) => api.get(`/policies/${id}`).then((r) => r.data.data),
  getMy: () => api.get('/policies/my').then((r) => r.data.data),
  getExpiring: (days = 30) => api.get('/policies/expiring', { params: { days } }).then((r) => r.data.data),
  create: (payload) => api.post('/policies', payload).then((r) => r.data.data),
  update: (id, payload) => api.put(`/policies/${id}`, payload).then((r) => r.data.data),
  uploadPhoto: (id, file, angle) => {
    const fd = new FormData();
    fd.append('file', file);
    if (angle) fd.append('angle', angle);
    return api
      .post(`/policies/${id}/photos`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data.data);
  },
  removePhoto: (id, url) =>
    api.delete(`/policies/${id}/photos`, { params: { url } }).then((r) => r.data.data),
};

export const aiApi = {
  analyzeDamage: (claimId) => api.post(`/ai/claims/${claimId}/damage-analysis`, null, { timeout: 45000 }).then((r) => r.data.data),
  auditFraud: (claimId) => api.post(`/ai/claims/${claimId}/fraud-audit`, null, { timeout: 45000 }).then((r) => r.data.data),
  auditQuotes: (claimId) => api.post(`/ai/claims/${claimId}/quote-audit`, null, { timeout: 45000 }).then((r) => r.data.data),
};

export const claimApi = {
  list: (params) => api.get('/claims', { params }).then((r) => r.data.data),
  listPaged: (params) => api.get('/claims/paged', { params }).then((r) => r.data.data),
  getDetail: (id) => api.get(`/claims/${id}`).then((r) => r.data.data),
  create: (payload) => api.post('/claims', payload).then((r) => r.data.data),
  uploadDocument: (claimId, file, category) => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('category', category);
    return api
      .post(`/claims/${claimId}/documents`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data.data);
  },
  assignAssessor: (claimId, payload) => api.patch(`/claims/${claimId}/assign-assessor`, payload).then((r) => r.data.data),
  submitAssessment: (claimId, payload) => api.post(`/claims/${claimId}/assessment`, payload).then((r) => r.data.data),
  updateStatus: (claimId, payload) => api.patch(`/claims/${claimId}/status`, payload).then((r) => r.data.data),
};

export const assessorApi = {
  getAll: () => api.get('/assessors').then((r) => r.data.data),
  getMe: () => api.get('/assessors/me').then((r) => r.data.data),
  updateMyStatus: (payload) => api.patch('/assessors/me/status', payload).then((r) => r.data.data),
};

export const garageApi = {
  getAll: (params) => api.get('/garages', { params }).then((r) => r.data.data),
  getDetail: (id) => api.get(`/garages/${id}`).then((r) => r.data.data),
  create: (payload) => api.post('/garages', payload).then((r) => r.data.data),
  update: (id, payload) => api.put(`/garages/${id}`, payload).then((r) => r.data.data),
  updateApproval: (id, approved) => api.patch(`/garages/${id}/approval`, { approved }).then((r) => r.data.data),
};

export const estimateApi = {
  requestEstimates: (claimId, garageIds) =>
    api.post(`/claims/${claimId}/estimates/request`, { garageIds }).then((r) => r.data.data),
  getMyEstimates: () => api.get('/garages/my/estimates').then((r) => r.data.data),
  submitEstimate: (claimId, payload) => api.post(`/claims/${claimId}/estimates`, payload).then((r) => r.data.data),
  compare: (claimId) => api.get(`/claims/${claimId}/estimates/compare`).then((r) => r.data.data),
  select: (claimId, estimateId, payload) =>
    api.patch(`/claims/${claimId}/estimates/${estimateId}/select`, payload).then((r) => r.data.data),
  submitFinalBill: (claimId, payload) => api.post(`/claims/${claimId}/final-bill`, payload).then((r) => r.data.data),
};

export const approvalApi = {
  getRules: () => api.get('/approval-rules').then((r) => r.data.data),
  createRule: (payload) => api.post('/approval-rules', payload).then((r) => r.data.data),
  updateRule: (id, payload) => api.put(`/approval-rules/${id}`, payload).then((r) => r.data.data),
  deleteRule: (id) => api.delete(`/approval-rules/${id}`).then((r) => r.data.data),
  getPending: () => api.get('/approvals/pending').then((r) => r.data.data),
  decide: (claimId, approvalId, payload) =>
    api.post(`/claims/${claimId}/approvals/${approvalId}/decide`, payload).then((r) => r.data.data),
};

export const suspiciousApi = {
  getFlagged: () => api.get('/claims/suspicious').then((r) => r.data.data),
  flag: (claimId, payload) => api.post(`/claims/${claimId}/suspicious/flag`, payload).then((r) => r.data.data),
  resolve: (claimId, payload) => api.post(`/claims/${claimId}/suspicious/resolve`, payload).then((r) => r.data.data),
};

export const paymentApi = {
  record: (claimId, payload) => api.post(`/claims/${claimId}/payment`, payload).then((r) => r.data.data),
};

export const notificationApi = {
  list: () => api.get('/notifications').then((r) => r.data.data),
  unreadCount: () => api.get('/notifications/unread-count').then((r) => r.data.data.count),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
};

export const reportApi = {
  summary: (params) => api.get('/reports/summary', { params }).then((r) => r.data.data),
  exportCsv: (params) => api.get('/reports/export', { params, responseType: 'blob' }).then((r) => r.data),
};

export const masterDataApi = {
  getVehicleTypes: (activeOnly = false) =>
    api.get('/master-data/vehicle-types', { params: { activeOnly } }).then((r) => r.data.data),
  getVehicleTypeById: (id) => api.get(`/master-data/vehicle-types/${id}`).then((r) => r.data.data),
  createVehicleType: (payload) => api.post('/master-data/vehicle-types', payload).then((r) => r.data.data),
  updateVehicleType: (id, payload) => api.put(`/master-data/vehicle-types/${id}`, payload).then((r) => r.data.data),
  getCoverTypes: (activeOnly = false) =>
    api.get('/master-data/cover-types', { params: { activeOnly } }).then((r) => r.data.data),
  getCoverTypeById: (id) => api.get(`/master-data/cover-types/${id}`).then((r) => r.data.data),
  createCoverType: (payload) => api.post('/master-data/cover-types', payload).then((r) => r.data.data),
  updateCoverType: (id, payload) => api.put(`/master-data/cover-types/${id}`, payload).then((r) => r.data.data),
};

export const adminApi = {
  listUsers: (role) => api.get('/admin/users', { params: role ? { role } : {} }).then((r) => r.data.data),
  listStaff: (role) => api.get('/admin/users/staff', { params: role ? { role } : {} }).then((r) => r.data.data),
  getStaffDetail: (id) => api.get(`/admin/users/staff/${id}`).then((r) => r.data.data),
  updateStaff: (id, payload) => api.put(`/admin/users/staff/${id}`, payload).then((r) => r.data.data),
  listPolicyholders: () => api.get('/admin/users/policyholders').then((r) => r.data.data),
  getPolicyholderDetail: (id) => api.get(`/admin/users/policyholders/${id}`).then((r) => r.data.data),
  createUser: (payload) => api.post('/admin/users', payload).then((r) => r.data.data),
  uploadUserAvatar: (id, file) => {
    const fd = new FormData();
    fd.append('file', file);
    return api
      .post(`/admin/users/${id}/avatar`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data.data);
  },
  updateUserStatus: (id, active) => api.patch(`/admin/users/${id}/status`, { active }).then((r) => r.data.data),
  getAuditLogs: () => api.get('/audit-logs').then((r) => r.data.data),
  getAuditLogsPaged: (params) => api.get('/audit-logs/paged', { params }).then((r) => r.data.data),
  getTemplates: () => api.get('/admin/notification-templates').then((r) => r.data.data),
  getTemplateById: (id) => api.get(`/admin/notification-templates/${id}`).then((r) => r.data.data),
  updateTemplate: (id, payload) => api.put(`/admin/notification-templates/${id}`, payload).then((r) => r.data.data),
  getNotificationLogs: (channel) =>
    api.get('/notification-logs', { params: channel ? { channel } : {} }).then((r) => r.data.data),
  getNotificationLogsPaged: (params) =>
    api.get('/notification-logs/paged', { params }).then((r) => r.data.data),
  getSettings: () => api.get('/admin/settings').then((r) => r.data.data),
  updateSettings: (settings) => api.put('/admin/settings', { settings }).then((r) => r.data.data),
};

export const settingsApi = {
  getBranding: () => api.get('/settings/branding').then((r) => r.data.data),
};

export const documentLayoutApi = {
  list: () => api.get('/document-layouts').then((r) => r.data.data),
  getByCode: (code) => api.get(`/document-layouts/${code}`).then((r) => r.data.data),
  update: (code, payload) => api.put(`/admin/document-layouts/${code}`, payload).then((r) => r.data.data),
  reset: (code) => api.post(`/admin/document-layouts/${code}/reset`).then((r) => r.data.data),
};
