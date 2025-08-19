import api from './api';

const superAdminAPI = {
  // System Overview
  getSystemOverview: () => api.get('/super-admin/system-overview').then(res => res.data),
  
  // Hostel Management
  getHostels: () => api.get('/super-admin/hostels').then(res => res.data),
  getHostel: (hostelId) => api.get(`/super-admin/hostels/${hostelId}`).then(res => res.data?.data || res.data),
  getHostelDetails: (hostelId) => api.get(`/super-admin/hostels/${hostelId}/details`).then(res => res.data?.data || res.data),
  createHostel: (hostelData) => api.post('/super-admin/hostels', hostelData).then(res => res.data),
  updateHostel: (hostelId, hostelData) => api.put(`/super-admin/hostels/${hostelId}`, hostelData).then(res => res.data),
  deleteHostel: (hostelId) => api.delete(`/super-admin/hostels/${hostelId}`).then(res => res.data),
  toggleHostelLogin: (hostelId, allow) => api.patch(`/super-admin/hostels/${hostelId}/login-access`, { allow_login: allow }).then(res => res.data),
  
  // Subscription Management
  getSubscriptions: () => api.get('/super-admin/subscriptions').then(res => res.data),
  updateSubscription: (hostelId, subscriptionData) => api.put(`/super-admin/subscriptions/${hostelId}`, subscriptionData).then(res => res.data),
  
  // Admin Management
  getUnassignedAdmins: () => api.get('/super-admin/unassigned-admins').then(res => res.data),
  assignAdminToHostel: (adminId, hostelId) => api.post('/super-admin/assign-admin', { admin_id: adminId, hostel_id: hostelId }).then(res => res.data),
  
  // Global Monitoring
  getGlobalStats: () => api.get('/super-admin/global-stats').then(res => res.data),
  getSystemHealth: () => api.get('/super-admin/system-health').then(res => res.data),
  
  // System Administration
  createBackup: () => api.post('/super-admin/backup').then(res => res.data),
  getSystemLogs: () => api.get('/super-admin/logs').then(res => res.data),
  updateSystemSettings: (settings) => api.put('/super-admin/settings', settings).then(res => res.data),
  
  // User Management (Super Admin can manage all users)
  getAllUsers: () => api.get('/super-admin/users').then(res => res.data),
  createUser: (userData) => api.post('/super-admin/users', userData).then(res => res.data),
  updateUser: (userId, userData) => api.put(`/super-admin/users/${userId}`, userData).then(res => res.data),
  deleteUser: (userId) => api.delete(`/super-admin/users/${userId}`).then(res => res.data),
  deactivateUser: (userId) => api.patch(`/super-admin/users/${userId}/deactivate`).then(res => res.data),
  toggleUserAuthorization: (userId) => api.patch(`/super-admin/users/${userId}/toggle-authorization`).then(res => res.data),
  resetUserPassword: (userId) => api.post(`/super-admin/users/${userId}/reset-password`).then(res => res.data),
  
  // Financial Overview
  getGlobalFinancialOverview: () => api.get('/super-admin/financial-overview').then(res => res.data),
  getHostelFinancialSummaries: () => api.get('/super-admin/hostel-financial-summaries').then(res => res.data),
  
  // Performance Metrics
  getGlobalPerformanceMetrics: () => api.get('/super-admin/performance-metrics').then(res => res.data),
  
  // Occupancy Trends
  getGlobalOccupancyTrends: () => api.get('/super-admin/occupancy-trends').then(res => res.data),
};

export default superAdminAPI;
