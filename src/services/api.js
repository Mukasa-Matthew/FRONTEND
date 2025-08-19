import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Try to refresh token before redirecting
      try {
        const token = localStorage.getItem('token');
        if (token) {
          const response = await api.post('/auth/refresh');
          if (response.data.success) {
            localStorage.setItem('token', response.data.token);
            // Retry the original request
            error.config.headers.Authorization = `Bearer ${response.data.token}`;
            return api.request(error.config);
          }
        }
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
      }
      
      // If refresh fails, logout and redirect
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (emailOrUsername, password) => api.post('/auth/login', { emailOrUsername, password }).then(res => res.data),
  superAdminLogin: (username, password) => api.post('/auth/super-admin/login', { username, password }).then(res => res.data),
  refreshToken: () => api.post('/auth/refresh').then(res => res.data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }).then(res => res.data),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }).then(res => res.data),
  changePassword: (currentPassword, newPassword) => api.post('/auth/change-password', { currentPassword, newPassword }).then(res => res.data),
  getProfile: () => api.get('/auth/profile').then(res => res.data),
  updateProfile: (username, email) => api.put('/auth/profile', { username, email }).then(res => res.data),
};

// Admin API
export const adminAPI = {
  // Dashboard
  getDashboard: () => api.get('/admin/dashboard').then(res => res.data),
  
  // Analytics
  getAnalytics: (params) => api.get('/admin/analytics', { params }).then(res => res.data),
  
  // System Status
  getSystemStatus: () => api.get('/admin/system-status').then(res => res.data),
  
  // Audit Logs
  getAuditLogs: (params) => api.get('/admin/audit-logs', { params }).then(res => res.data),
  
  // System Settings
  getSystemSettings: () => api.get('/admin/system-settings').then(res => res.data),
  updateSystemSettings: (settings) => api.post('/admin/system-settings', settings).then(res => res.data),
  // Hostel data management
  purgeHostelData: (confirmText) => api.post('/admin/hostels/purge', { confirm: confirmText }).then(res => res.data),
  
  // Backup
  triggerBackup: (backupData) => api.post('/admin/backup', backupData).then(res => res.data),
  
  // User Management
  getUsers: (params) => api.get('/admin/users', { params }).then(res => res.data),
  getUser: (id) => api.get(`/admin/users/${id}`).then(res => res.data),
  createUser: (userData) => api.post('/admin/users', userData).then(res => res.data),
  updateUser: (id, userData) => api.put(`/admin/users/${id}`, userData).then(res => res.data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`).then(res => res.data),
  resetUserPassword: (id, passwordData) => api.post(`/admin/users/${id}/reset-password`, passwordData).then(res => res.data),
  
  // Hostel Monitoring
  getHostels: (params) => api.get('/admin/hostels', { params }).then(res => res.data),
  getHostel: (id) => api.get(`/admin/hostels/${id}`).then(res => res.data),
  createHostel: (hostelData) => api.post('/admin/hostels', hostelData).then(res => res.data),
  updateHostel: (id, hostelData) => api.put(`/admin/hostels/${id}`, hostelData).then(res => res.data),
  deleteHostel: (id) => api.delete(`/admin/hostels/${id}`).then(res => res.data),
  getHostelRooms: (id, params) => api.get(`/admin/hostels/${id}/rooms`, { params }).then(res => res.data),
  getHostelActivity: (id, params) => api.get(`/admin/hostels/${id}/activity`, { params }).then(res => res.data),
  getHostelsOverview: () => api.get('/admin/hostels/overview').then(res => res.data),
  
  // Hostel Assignment
  assignHostel: (assignmentData) => api.post('/admin/assign-hostel', assignmentData).then(res => res.data),
  getMyHostel: () => api.get('/admin/my-hostel').then(res => res.data),
  
  // Super Admin Methods
  getUnassignedAdmins: () => api.get('/admin/unassigned-admins').then(res => res.data),
  getSystemOverview: () => api.get('/admin/system-overview').then(res => res.data),
  getSubscriptions: () => api.get('/admin/subscriptions').then(res => res.data),
  updateSubscription: (hostelId, subscriptionData) => api.put(`/admin/subscriptions/${hostelId}`, subscriptionData).then(res => res.data),
  
  // Financial Overview
  getFinancialOverview: (params) => api.get('/admin/financial-overview', { params }).then(res => res.data),
  
  // Performance Reporting
  getPerformanceMetrics: (params) => api.get('/admin/performance-metrics', { params }).then(res => res.data),
  getHostelFinancialSummaries: (params) => api.get('/admin/hostel-financial-summaries', { params }).then(res => res.data),
  getOccupancyTrends: (params) => api.get('/admin/occupancy-trends', { params }).then(res => res.data),
  
  // Room Management
  getRooms: () => api.get('/rooms/list').then(res => res.data),
  getRoomTypes: () => api.get('/rooms/types').then(res => res.data),
  getCurrencies: () => api.get('/rooms/currencies').then(res => res.data),
  createRoom: (data) => api.post('/rooms/register', data).then(res => res.data),
  updateRoom: (id, data) => api.put(`/rooms/${id}`, data).then(res => res.data),
  deleteRoom: (id) => api.delete(`/rooms/${id}`).then(res => res.data),
};

// Client API
export const clientAPI = {
  getDashboard: () => api.get('/client/dashboard').then(res => res.data),
  getProfile: () => api.get('/client/profile').then(res => res.data),
  getMyHostel: () => api.get('/client/my-hostel').then(res => res.data),
};

// Hostel API
export const hostelAPI = {
  // Student management
  registerStudent: (studentData) => api.post('/hostel/students', studentData).then(res => res.data),
  getStudents: (params = {}) => api.get('/hostel/students', { params }).then(res => res.data),
  getStudent: (id) => api.get(`/hostel/students/${id}`).then(res => res.data),
  updateStudent: (id, studentData) => api.put(`/hostel/students/${id}`, studentData).then(res => res.data),
  deleteStudent: (id) => api.delete(`/hostel/students/${id}`).then(res => res.data),
  
  // Hostel dashboard
  getHostelDashboard: () => api.get('/hostel/dashboard').then(res => res.data),
};

// Payments API
export const paymentsAPI = {
  // Payment methods
  getPaymentMethods: () => api.get('/payments/methods').then(res => res.data),
  
  // Payment operations
  recordPayment: (paymentData) => api.post('/payments/record', paymentData).then(res => res.data),
  getStudentPayments: (studentId) => api.get(`/payments/student/${studentId}`).then(res => res.data),
  getReceipt: (receiptId) => api.get(`/payments/receipt/${receiptId}`).then(res => res.data),
  
  // Installments
  setupInstallments: (installmentData) => api.post('/payments/installments/setup', installmentData).then(res => res.data),
  
  // Dashboard
  getPaymentDashboard: () => api.get('/payments/dashboard').then(res => res.data),
};

// Communication API
export const communicationAPI = {
  // Test endpoint for debugging
  testEndpoint: (data) => api.post('/communication/test', data).then(res => res.data),
  // Get students for communication
  getStudents: () => api.get('/communication/students').then(res => res.data),
  
  // Bulk messaging
  sendBulkMessage: (messageData) => api.post('/communication/bulk-send', messageData).then(res => res.data),
  
  // Automated messaging
  sendAutomatedMessage: (automatedData) => api.post('/communication/automated', automatedData).then(res => res.data),
  
  // Get communication logs
  getLogs: (params) => api.get('/communication/logs', { params }).then(res => res.data),
};

// Expenses API
export const expensesAPI = {
  getCategories: () => api.get('/expenses/categories').then(res => res.data),
  createCategory: (categoryData) => api.post('/expenses/categories', categoryData).then(res => res.data),
  recordExpense: (expenseData) => api.post('/expenses', expenseData).then(res => res.data),
  getExpenses: (params) => api.get('/expenses', { params }).then(res => res.data),
  getDashboard: (params) => api.get('/expenses/dashboard').then(res => res.data),
  updateExpense: (id, updateData) => api.put(`/expenses/${id}`, updateData).then(res => res.data),
  deleteExpense: (id) => api.delete(`/expenses/${id}`).then(res => res.data),
};

// Inventory API
export const inventoryAPI = {
  getCategories: () => api.get('/inventory/categories').then(res => res.data),
  createCategory: (categoryData) => api.post('/inventory/categories', categoryData).then(res => res.data),
  addItem: (itemData) => api.post('/inventory/items', itemData).then(res => res.data),
  getItems: (params) => api.get('/inventory/items', { params }).then(res => res.data),
  getItem: (id) => api.get(`/inventory/items/${id}`).then(res => res.data),
  updateItem: (id, updateData) => api.put(`/inventory/items/${id}`, updateData).then(res => res.data),
  recordUsage: (usageData) => api.post('/inventory/usage', usageData).then(res => res.data),
  getDashboard: () => api.get('/inventory/dashboard').then(res => res.data),
  deleteItem: (id) => api.delete(`/inventory/items/${id}`).then(res => res.data),
};

// Reports API
export const reportsAPI = {
  // Student balances report
  getStudentBalances: (params) => api.get('/reports/student-balances', { params }).then(res => res.data),
  
  // Expense vs Income report
  getExpenseIncome: (params) => api.get('/reports/expense-income', { params }).then(res => res.data),
  
  // Room status report
  getRoomStatus: () => api.get('/reports/room-status').then(res => res.data),
};

export default api;
