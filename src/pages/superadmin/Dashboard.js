import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  Crown, 
  Building2, 
  Users, 
  DollarSign, 
  BarChart3, 
  Settings, 
  Server, 
  HardDrive,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Calendar,
  Eye,
  Edit,
  Trash2,
  Plus,
  Search,
  Filter,
  Download,
  Shield,
  X,
  UserMinus,
  UserPlus
} from 'lucide-react';
import superAdminAPI from '../../services/superAdminAPI';
import { toast } from 'react-hot-toast';
import SystemStatus from './SystemStatus';
import SystemSettings from './SystemSettings';

const SuperAdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [systemData, setSystemData] = useState(null);
  const [hostels, setHostels] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [unassignedAdmins, setUnassignedAdmins] = useState([]);
  const [users, setUsers] = useState([]);

  const tabs = [
    { id: 'overview', name: 'System Overview', icon: BarChart3 },
    { id: 'hostels', name: 'Hostel Management', icon: Building2 },
    { id: 'users', name: 'User Management', icon: Users },
    { id: 'subscriptions', name: 'Subscriptions', icon: Calendar },
    { id: 'monitoring', name: 'Global Monitoring', icon: Eye },
    { id: 'system-status', name: 'System Status', icon: Server },
    { id: 'system-settings', name: 'System Settings', icon: Settings },
    { id: 'administration', name: 'System Admin', icon: Crown }
  ];

  const fetchSystemData = useCallback(async () => {
    try {
      setLoading(true);
      const [overview, hostelsData, subsData, adminsData, usersData] = await Promise.all([
        superAdminAPI.getSystemOverview(),
        superAdminAPI.getHostels(),
        superAdminAPI.getSubscriptions(),
        superAdminAPI.getUnassignedAdmins(),
        superAdminAPI.getAllUsers()
      ]);
      
      setSystemData(overview.data || overview);
      setHostels(hostelsData.data || hostelsData);
      setSubscriptions(subsData.data || subsData);
      setUnassignedAdmins(adminsData.data || adminsData);
      setUsers(usersData.data || usersData);
    } catch (error) {
      console.error('Error fetching system data:', error);
      toast.error('Failed to load system data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSystemData();
  }, [fetchSystemData]);

  const handleSubscriptionUpdate = async (hostelId, data) => {
    try {
      await superAdminAPI.updateSubscription(hostelId, data);
      toast.success('Subscription updated successfully');
      fetchSystemData();
    } catch (error) {
      toast.error('Failed to update subscription');
    }
  };

  const handleHostelStatusToggle = async (hostelId, isActive) => {
    try {
      await superAdminAPI.updateSubscription(hostelId, { is_active: !isActive });
      toast.success(`Hostel ${isActive ? 'disabled' : 'enabled'} successfully`);
      fetchSystemData();
    } catch (error) {
      toast.error('Failed to update hostel status');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Super Admin Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg bg-yellow-500">
                <Crown className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Super Admin Dashboard</h1>
            </div>
            <div className="text-sm text-gray-500">
              Complete System Administration
            </div>
                <button
      onClick={() => {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }}
      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
    >
      Logout
    </button>
          </div>
        </div>
      </div>

      {/* Welcome Message */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-4">Welcome, Super Administrator! 👑</h2>
            <p className="text-xl opacity-90">
              You have complete control over the entire hostel management system. 
              Monitor, manage, and maintain all aspects of the platform from this central dashboard.
            </p>
            <div className="mt-6 flex justify-center space-x-4">
              <div className="bg-white bg-opacity-20 rounded-lg px-4 py-2">
                <span className="text-sm font-medium">Total Hostels: {systemData?.total_hostels || 0}</span>
              </div>
              <div className="bg-white bg-opacity-20 rounded-lg px-4 py-2">
                <span className="text-sm font-medium">Total Users: {systemData?.total_users || 0}</span>
              </div>
              <div className="bg-white bg-opacity-20 rounded-lg px-4 py-2">
                <span className="text-sm font-medium">System Status: Operational</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-purple-500 text-purple-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <Icon className="h-4 w-4" />
                    <span>{tab.name}</span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <SystemOverviewTab systemData={systemData} />
        )}
        
        {activeTab === 'hostels' && (
          <HostelManagementTab 
            hostels={hostels} 
            onStatusToggle={handleHostelStatusToggle}
            onRefresh={fetchSystemData}
          />
        )}
        
        {activeTab === 'subscriptions' && (
          <SubscriptionManagementTab 
            subscriptions={subscriptions}
            onUpdate={handleSubscriptionUpdate}
            onRefresh={fetchSystemData}
          />
        )}
        
        {activeTab === 'users' && (
          <UserManagementTab 
            users={users}
            onRefresh={fetchSystemData}
          />
        )}
        
        {activeTab === 'monitoring' && (
          <GlobalMonitoringTab systemData={systemData} />
        )}
        
        {activeTab === 'system-status' && (
          <SystemStatus />
        )}
        
        {activeTab === 'system-settings' && (
          <SystemSettings />
        )}
        
        {activeTab === 'administration' && (
          <SystemAdministrationTab systemData={systemData} setActiveTab={setActiveTab} />
        )}
      </div>
    </div>
  );
};

// System Overview Tab
const SystemOverviewTab = ({ systemData }) => {
  if (!systemData) return null;

  const stats = [
    { name: 'Total Hostels', value: systemData.total_hostels, icon: Building2, color: 'bg-blue-500' },
    { name: 'Total Students', value: systemData.total_students, icon: Users, color: 'bg-green-500' },
    { name: 'Total Users', value: systemData.total_users, icon: Users, color: 'bg-purple-500' },
    { name: 'Total Admins', value: systemData.total_admins, icon: Crown, color: 'bg-yellow-500' },
    { name: 'Total Custodians', value: systemData.total_custodians, icon: Users, color: 'bg-indigo-500' },
    { name: 'Active Hostels', value: systemData.active_hostels || 0, icon: CheckCircle, color: 'bg-green-500' },
    { name: 'System Uptime', value: '99.9%', icon: Server, color: 'bg-emerald-500' },
    { name: 'Database Size', value: systemData.db_size || 'N/A', icon: HardDrive, color: 'bg-orange-500' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
            >
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Financial Overview */}
      {systemData.financial_overview && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Financial Overview</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <p className="text-sm text-gray-600">Total Income</p>
              <p className="text-2xl font-bold text-green-600">
                ${systemData.financial_overview.total_income || 0}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600">Total Expenses</p>
              <p className="text-2xl font-bold text-red-600">
                ${systemData.financial_overview.total_expenses || 0}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600">Net Income</p>
              <p className={`text-2xl font-bold ${
                (systemData.financial_overview.net_income || 0) >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                ${systemData.financial_overview.net_income || 0}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* System Health Status */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">System Health Status</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="w-3 h-3 bg-green-500 rounded-full mx-auto mb-2"></div>
            <p className="text-sm font-medium text-green-800">API Status</p>
            <p className="text-xs text-green-600">Operational</p>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="w-3 h-3 bg-blue-500 rounded-full mx-auto mb-2"></div>
            <p className="text-sm font-medium text-blue-800">Database</p>
            <p className="text-xs text-blue-600">Connected</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="w-3 h-3 bg-purple-500 rounded-full mx-auto mb-2"></div>
            <p className="text-sm font-medium text-purple-800">Email Service</p>
            <p className="text-xs text-purple-600">Active</p>
          </div>
          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <div className="w-3 h-3 bg-orange-500 rounded-full mx-auto mb-2"></div>
            <p className="text-sm font-medium text-orange-800">Backup</p>
            <p className="text-xs text-orange-600">Last: 2h ago</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// Hostel Management Tab
const HostelManagementTab = ({ hostels, onStatusToggle, onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedHostel, setSelectedHostel] = useState(null);
  const [hostelDetails, setHostelDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: '',
    location: '',
    capacity: '',
    subscription_period: 'monthly',
    subscription_start: new Date().toISOString().split('T')[0],
    subscription_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    // Admin details
    admin_name: '',
    admin_email: '',
    admin_phone: ''
  });
  const [isCreating, setIsCreating] = useState(false);

  const filteredHostels = (Array.isArray(hostels) ? hostels : []).filter(hostel => {
    const matchesSearch = hostel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         hostel.location?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || hostel.is_active === (filterStatus === 'active');
    return matchesSearch && matchesStatus;
  });

  const handleCreateHostel = async (e) => {
    e.preventDefault();
    
    if (!createForm.name || !createForm.location || !createForm.capacity || 
        !createForm.admin_name || !createForm.admin_email || !createForm.admin_phone) {
      toast.error('Please fill in all required fields including admin details');
      return;
    }

    try {
      setIsCreating(true);
      await superAdminAPI.createHostel({
        ...createForm,
        capacity: parseInt(createForm.capacity),
        is_active: true
      });
      
      toast.success('Hostel and admin account created successfully! Admin will receive credentials via email.');
      setShowCreateModal(false);
      setCreateForm({
        name: '',
        location: '',
        capacity: '',
        subscription_period: 'monthly',
        subscription_start: new Date().toISOString().split('T')[0],
        subscription_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        admin_name: '',
        admin_email: '',
        admin_phone: ''
      });
      onRefresh();
    } catch (error) {
      toast.error('Failed to create hostel and admin account');
    } finally {
      setIsCreating(false);
    }
  };

  const handleViewHostelDetails = async (hostel) => {
    setSelectedHostel(hostel);
    setShowDetailsModal(true);
    setLoadingDetails(true);
    
    try {
      const details = await superAdminAPI.getHostelDetails(hostel.id);
      const normalized = details?.data || details; // handle { success, data } wrapper
      console.log('Hostel details response:', normalized);
      setHostelDetails(normalized);
    } catch (error) {
      console.error('Error fetching hostel details:', error);
      console.error('Error response:', error.response?.data);
      toast.error('Failed to load hostel details');
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleDeleteHostel = async (hostelId) => {
    if (!window.confirm('Are you sure you want to delete this hostel? This action cannot be undone and will permanently delete ALL associated users, students, payments, and expenses.')) {
      return;
    }

    try {
      await superAdminAPI.deleteHostel(hostelId);
      toast.success('Hostel deleted successfully');
      setShowDetailsModal(false);
      setSelectedHostel(null);
      setHostelDetails(null);
      onRefresh();
    } catch (error) {
      console.error('Error deleting hostel:', error);
      toast.error('Failed to delete hostel');
    }
  };

  const handleToggleLoginAccess = async (hostelId, allow) => {
    try {
      await superAdminAPI.toggleHostelLogin(hostelId, allow);
      toast.success(`Login access ${allow ? 'enabled' : 'disabled'} for hostel`);
      onRefresh();
    } catch (error) {
      console.error('Error toggling login access:', error);
      toast.error('Failed to toggle login access');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search hostels..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <button
          onClick={onRefresh}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          Refresh
        </button>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Create Hostel</span>
        </button>
      </div>

      {/* Hostels Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredHostels.map((hostel) => (
          <motion.div
            key={hostel.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => handleViewHostelDetails(hostel)}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{hostel.name}</h3>
                <p className="text-sm text-gray-600">{hostel.location}</p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                hostel.is_active 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {hostel.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
            
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Capacity:</span>
                <span className="font-medium">{hostel.capacity || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subscription:</span>
                <span className="font-medium">{hostel.subscription_period || 'N/A'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Expires:</span>
                <span className="font-medium">
                  {hostel.subscription_end ? new Date(hostel.subscription_end).toLocaleDateString() : 'N/A'}
                </span>
              </div>
              {hostel.admin_count > 0 && (
                <div className="border-t pt-2 mt-2">
                  <div className="text-xs text-gray-500 mb-1">Admin Contact:</div>
                  <div className="text-xs">
                    <div className="font-medium text-gray-700">{hostel.admin_usernames || 'N/A'}</div>
                    <div className="text-gray-600">{hostel.admin_emails || 'N/A'}</div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">Click to view details</span>
              <div className="flex space-x-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onStatusToggle(hostel.id, hostel.is_active);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                    hostel.is_active
                      ? 'bg-red-100 text-red-700 hover:bg-red-200'
                      : 'bg-green-100 text-green-700 hover:bg-green-200'
                  }`}
                >
                  {hostel.is_active ? 'Disable' : 'Enable'}
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Create Hostel Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Create New Hostel & Admin Account</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateHostel} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Hostel Name *
                </label>
                <input
                  type="text"
                  value={createForm.name}
                  onChange={(e) => setCreateForm({...createForm, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter hostel name"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location *
                </label>
                <input
                  type="text"
                  value={createForm.location}
                  onChange={(e) => setCreateForm({...createForm, location: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter location"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Capacity *
                </label>
                <input
                  type="number"
                  value={createForm.capacity}
                  onChange={(e) => setCreateForm({...createForm, capacity: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter capacity"
                  min="1"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subscription Period
                </label>
                <select
                  value={createForm.subscription_period}
                  onChange={(e) => setCreateForm({...createForm, subscription_period: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subscription Start Date
                </label>
                <input
                  type="date"
                  value={createForm.subscription_start}
                  onChange={(e) => setCreateForm({...createForm, subscription_start: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1">
                  Subscription End Date
                </label>
                <input
                  type="date"
                  value={createForm.subscription_end}
                  onChange={(e) => setCreateForm({...createForm, subscription_end: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              
              {/* Admin Details Section */}
              <div className="border-t border-gray-200 pt-6">
                <h4 className="text-lg font-medium text-gray-900 mb-4">Admin Account Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Admin Full Name *
                    </label>
                    <input
                      type="text"
                      value={createForm.admin_name}
                      onChange={(e) => setCreateForm({...createForm, admin_name: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Enter admin's full name"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Admin Email *
                    </label>
                    <input
                      type="email"
                      value={createForm.admin_email}
                      onChange={(e) => setCreateForm({...createForm, admin_email: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Enter admin's email"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Admin Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={createForm.admin_phone}
                      onChange={(e) => setCreateForm({...createForm, admin_phone: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Enter admin's phone number"
                      required
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <p className="text-sm text-blue-800">
                        <strong>Note:</strong> An admin account will be automatically created with these details. 
                        The admin will receive login credentials via email and can access their assigned hostel dashboard.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  {isCreating ? 'Creating...' : 'Create Hostel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Hostel Details Modal */}
      {showDetailsModal && selectedHostel && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">{selectedHostel.name}</h3>
                <p className="text-gray-600">{selectedHostel.location}</p>
              </div>
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  setSelectedHostel(null);
                  setHostelDetails(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {loadingDetails ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading hostel details...</p>
              </div>
            ) : hostelDetails ? (
              <div className="space-y-6">
                {/* Hostel Overview */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-blue-900 mb-2">Basic Info</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-blue-700">Capacity:</span>
                        <span className="font-medium">{hostelDetails.hostel?.capacity || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-blue-700">Status:</span>
                        <span className={`font-medium ${hostelDetails.hostel?.is_active ? 'text-green-600' : 'text-red-600'}`}>
                          {hostelDetails.hostel?.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-blue-700">Subscription:</span>
                        <span className="font-medium">{hostelDetails.hostel?.subscription_period || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-green-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-green-900 mb-2">Users</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-green-700">Admins:</span>
                        <span className="font-medium">{hostelDetails.users?.filter(u => u.role === 'admin').length || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-green-700">Custodians:</span>
                        <span className="font-medium">{hostelDetails.users?.filter(u => u.role === 'client').length || 0}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-purple-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-purple-900 mb-2">Students</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-purple-700">Total:</span>
                        <span className="font-medium">{hostelDetails.students?.length || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-purple-700">Active:</span>
                        <span className="font-medium">{hostelDetails.students?.filter(s => s.status === 'active' || !s.status).length || 0}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Admin Contact Information */}
                {hostelDetails.adminUsers && hostelDetails.adminUsers.length > 0 && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <h4 className="font-semibold text-yellow-900 mb-4">Admin Contact Information</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {hostelDetails.adminUsers.map((admin, index) => (
                        <div key={admin.id} className="bg-white p-3 rounded-lg border border-yellow-200">
                          <div className="flex items-center space-x-2 mb-2">
                            <Shield className="h-4 w-4 text-yellow-600" />
                            <span className="font-medium text-gray-900">Admin {index + 1}</span>
                          </div>
                          <div className="space-y-1 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Username:</span>
                              <span className="font-medium">{admin.username}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Email:</span>
                              <span className="font-medium text-blue-600">{admin.email}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Status:</span>
                              <span className={`font-medium ${admin.is_active ? 'text-green-600' : 'text-red-600'}`}>
                                {admin.is_active ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Created:</span>
                              <span className="font-medium">
                                {new Date(admin.created_at).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Financial Summary */}
                {hostelDetails.payments && hostelDetails.payments.length > 0 && (
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-4">Financial Summary</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center">
                        <p className="text-sm text-gray-600">Total Collected</p>
                        <p className="text-2xl font-bold text-green-600">
                          ${hostelDetails.payments.reduce((sum, p) => sum + (p.amount || 0), 0).toFixed(2)}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-gray-600">Total Payments</p>
                        <p className="text-2xl font-bold text-blue-600">
                          {hostelDetails.payments.length}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-gray-600">Recent Activity</p>
                        <p className="text-lg font-medium text-gray-900">
                          {hostelDetails.payments.length > 0 ? 
                            new Date(hostelDetails.payments[0].created_at).toLocaleDateString() : 'N/A'
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => handleToggleLoginAccess(selectedHostel.id, !selectedHostel.is_active)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      selectedHostel.is_active
                        ? 'bg-red-100 text-red-700 hover:bg-red-200'
                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                    }`}
                  >
                    {selectedHostel.is_active ? 'Disable Login Access' : 'Enable Login Access'}
                  </button>
                  
                  <button
                    onClick={() => handleDeleteHostel(selectedHostel.id)}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Delete Hostel
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-600">Failed to load hostel details</p>
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
};

// Subscription Management Tab
const SubscriptionManagementTab = ({ subscriptions, onUpdate, onRefresh }) => {
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});

  const handleEdit = (subscription) => {
    setEditingId(subscription.hostel_id);
    setEditData({
      subscription_period: subscription.subscription_period,
      subscription_start: subscription.subscription_start,
      subscription_end: subscription.subscription_end,
      is_active: subscription.is_active
    });
  };

  const handleSave = async () => {
    await onUpdate(editingId, editData);
    setEditingId(null);
    setEditData({});
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditData({});
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">Subscription Management</h3>
        <button
          onClick={onRefresh}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          Refresh
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Hostel
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Period
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Start Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  End Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {(Array.isArray(subscriptions) ? subscriptions : []).map((subscription) => (
                <tr key={subscription.hostel_id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{subscription.hostel_name}</div>
                      <div className="text-sm text-gray-500">{subscription.location}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {editingId === subscription.hostel_id ? (
                      <select
                        value={editData.subscription_period}
                        onChange={(e) => setEditData({...editData, subscription_period: e.target.value})}
                        className="border border-gray-300 rounded px-2 py-1 text-sm"
                      >
                        <option value="monthly">Monthly</option>
                        <option value="quarterly">Quarterly</option>
                        <option value="yearly">Yearly</option>
                      </select>
                    ) : (
                      <span className="text-sm text-gray-900 capitalize">{subscription.subscription_period}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {editingId === subscription.hostel_id ? (
                      <input
                        type="date"
                        value={editData.subscription_start}
                        onChange={(e) => setEditData({...editData, subscription_start: e.target.value})}
                        className="border border-gray-300 rounded px-2 py-1 text-sm"
                      />
                    ) : (
                      <span className="text-sm text-gray-900">
                        {new Date(subscription.subscription_start).toLocaleDateString()}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {editingId === subscription.hostel_id ? (
                      <input
                        type="date"
                        value={editData.subscription_end}
                        onChange={(e) => setEditData({...editData, subscription_end: e.target.value})}
                        className="border border-gray-300 rounded px-2 py-1 text-sm"
                      />
                    ) : (
                      <span className="text-sm text-gray-900">
                        {new Date(subscription.subscription_end).toLocaleDateString()}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {editingId === subscription.hostel_id ? (
                      <select
                        value={editData.is_active}
                        onChange={(e) => setEditData({...editData, is_active: e.target.value === 'true'})}
                        className="border border-gray-300 rounded px-2 py-1 text-sm"
                      >
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                      </select>
                    ) : (
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        subscription.is_active 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {subscription.is_active ? 'Active' : 'Inactive'}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {editingId === subscription.hostel_id ? (
                      <div className="flex space-x-2">
                        <button
                          onClick={handleSave}
                          className="text-green-600 hover:text-green-900"
                        >
                          Save
                        </button>
                        <button
                          onClick={handleCancel}
                          className="text-gray-600 hover:text-gray-900"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleEdit(subscription)}
                        className="text-purple-600 hover:text-purple-900"
                      >
                        Edit
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
};

// User Management Tab
const UserManagementTab = ({ users, onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({
    username: '',
    email: '',
    phone: '',
    password: '',
    role: 'admin'
  });
  const [isCreating, setIsCreating] = useState(false);

  const filteredUsers = (Array.isArray(users) ? users : []).filter(user => {
    const matchesSearch = user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const handleCreateUser = async (e) => {
    e.preventDefault();
    
    if (!createForm.username || !createForm.email || !createForm.password) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setIsCreating(true);
      await superAdminAPI.createUser(createForm);
      
      toast.success('User created successfully');
      setShowCreateModal(false);
      setCreateForm({
        username: '',
        email: '',
        phone: '',
        password: '',
        role: 'admin'
      });
      onRefresh();
    } catch (error) {
      toast.error('Failed to create user');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        await superAdminAPI.deleteUser(userId);
        toast.success('User deleted successfully');
        onRefresh();
      } catch (error) {
        toast.error('Failed to delete user');
      }
    }
  };

  const handleDeactivateUser = async (userId) => {
    if (window.confirm('Are you sure you want to deactivate this user? They will not be able to log in, but their audit trail will be preserved.')) {
      try {
        await superAdminAPI.deactivateUser(userId);
        toast.success('User deactivated successfully');
        onRefresh();
      } catch (error) {
        toast.error('Failed to deactivate user');
      }
    }
  };

  const handleUpdateUser = async (userId, updateData) => {
    try {
      await superAdminAPI.updateUser(userId, updateData);
      toast.success('User updated successfully');
      onRefresh();
    } catch (error) {
      toast.error('Failed to update user');
    }
  };

  const handleToggleAuthorization = async (userId) => {
    try {
      await superAdminAPI.toggleUserAuthorization(userId);
      toast.success('User authorization toggled successfully');
      onRefresh();
    } catch (error) {
      toast.error('Failed to toggle user authorization');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        >
          <option value="all">All Roles</option>
          <option value="admin">Admin</option>
          <option value="client">Client</option>
          <option value="superadmin">Super Admin</option>
        </select>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Create User</span>
        </button>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Hostel
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Managed
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{user.username}</div>
                      <div className="text-sm text-gray-500">{user.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      user.role === 'superadmin' ? 'bg-yellow-100 text-yellow-800' :
                      user.role === 'admin' ? 'bg-blue-100 text-blue-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {user.hostel_name ? (
                        <div>
                          <div className="font-medium">{user.hostel_name}</div>
                          <div className="text-xs text-gray-500">{user.hostel_location}</div>
                        </div>
                      ) : (
                        <span className="text-gray-400">Not assigned</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {user.is_active ? 'Active' : 'Inactive'}
                      </span>
                      <button
                        onClick={() => handleToggleAuthorization(user.id)}
                        className={`p-1 rounded-full ${
                          user.is_active 
                            ? 'text-orange-600 hover:bg-orange-100' 
                            : 'text-green-600 hover:bg-green-100'
                        }`}
                        title={`${user.is_active ? 'Deactivate' : 'Activate'} user`}
                      >
                        {user.is_active ? <UserMinus className="h-3 w-3" /> : <UserPlus className="h-3 w-3" />}
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {user.role === 'admin' && (
                        <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs">
                          {user.managed_count || 0} custodians
                        </span>
                      )}
                      {user.role === 'client' && (
                        <span className="px-2 py-1 bg-green-50 text-green-700 rounded-full text-xs">
                          {user.managed_count || 0} students
                        </span>
                      )}
                      {user.role === 'superadmin' && (
                        <span className="px-2 py-1 bg-yellow-50 text-yellow-700 rounded-full text-xs">
                          System Admin
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-50"
                        title="Delete user permanently"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Create New User</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Username *
                </label>
                <input
                  type="text"
                  value={createForm.username}
                  onChange={(e) => setCreateForm({...createForm, username: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter username"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={createForm.email}
                  onChange={(e) => setCreateForm({...createForm, email: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter email"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number (Optional)
                </label>
                <input
                  type="tel"
                  value={createForm.phone}
                  onChange={(e) => setCreateForm({...createForm, phone: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter phone number (e.g., +256700000000)"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password *
                </label>
                <input
                  type="password"
                  value={createForm.password}
                  onChange={(e) => setCreateForm({...createForm, password: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter password"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Role
                </label>
                <select
                  value={createForm.role}
                  onChange={(e) => setCreateForm({...createForm, role: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="admin">Admin</option>
                  <option value="client">Client</option>
                </select>
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  {isCreating ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
};

// Global Monitoring Tab
const GlobalMonitoringTab = ({ systemData }) => {
  if (!systemData) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Health */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">System Health</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">API Status</span>
              <span className="flex items-center text-sm">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                Operational
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Database</span>
              <span className="flex items-center text-sm">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                Connected
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Uptime</span>
              <span className="text-sm font-medium">99.9%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Email Service</span>
              <span className="flex items-center text-sm">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                Active
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Backup Status</span>
              <span className="flex items-center text-sm">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                Last: 2h ago
              </span>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-sm text-gray-600">New student registered</span>
              <span className="text-xs text-gray-400">2 min ago</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Payment received</span>
              <span className="text-xs text-gray-400">5 min ago</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
              <span className="text-sm text-gray-600">New hostel added</span>
              <span className="text-xs text-gray-400">1 hour ago</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span className="text-sm text-gray-600">New admin created</span>
              <span className="text-xs text-gray-400">3 hours ago</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
              <span className="text-sm text-gray-600">System backup completed</span>
              <span className="text-xs text-gray-400">2 hours ago</span>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">2.3s</div>
            <p className="text-sm text-blue-800">Average Response Time</p>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">99.9%</div>
            <p className="text-sm text-green-800">System Reliability</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">1.2GB</div>
            <p className="text-sm text-purple-800">Memory Usage</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// System Administration Tab
const SystemAdministrationTab = ({ systemData, setActiveTab }) => {
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isMaintaining, setIsMaintaining] = useState(false);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [systemLogs, setSystemLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [showLogsModal, setShowLogsModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [systemSettings, setSystemSettings] = useState({
    maintenance_mode: false,
    backup_frequency: 'daily',
    log_retention_days: 30,
    max_session_duration: 3600,
    email_notifications: true,
    sms_notifications: false
  });

  // Load system settings on component mount
  useEffect(() => {
    loadSystemSettings();
  }, []);

  const loadSystemSettings = async () => {
    try {
      const response = await superAdminAPI.getSystemSettings();
      if (response.success) {
        setSystemSettings(response.data);
        setMaintenanceMode(response.data.maintenance_mode || false);
      }
    } catch (error) {
      console.error('Failed to load system settings:', error);
    }
  };

  const handleCreateBackup = async () => {
    try {
      setIsBackingUp(true);
      const response = await superAdminAPI.createBackup();
      if (response.success) {
        toast.success('Backup created successfully');
      } else {
        toast.error(response.message || 'Failed to create backup');
      }
    } catch (error) {
      console.error('Backup error:', error);
      toast.error('Failed to create backup');
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleSystemMaintenance = async () => {
    try {
      setIsMaintaining(true);
      const newMaintenanceMode = !maintenanceMode;
      const response = await superAdminAPI.updateSystemSettings({ 
        maintenance_mode: newMaintenanceMode 
      });
      
      if (response.success) {
        setMaintenanceMode(newMaintenanceMode);
        toast.success(`Maintenance mode ${newMaintenanceMode ? 'activated' : 'deactivated'}`);
      } else {
        toast.error(response.message || 'Failed to update maintenance mode');
      }
    } catch (error) {
      console.error('Maintenance mode error:', error);
      toast.error('Failed to update maintenance mode');
    } finally {
      setIsMaintaining(false);
    }
  };

  const handleViewLogs = async () => {
    try {
      setLoadingLogs(true);
      const response = await superAdminAPI.getSystemLogs();
      if (response.success) {
        setSystemLogs(response.data || []);
        setShowLogsModal(true);
      } else {
        toast.error(response.message || 'Failed to load system logs');
      }
    } catch (error) {
      console.error('Failed to load logs:', error);
      toast.error('Failed to load system logs');
    } finally {
      setLoadingLogs(false);
    }
  };

  const handleSystemSettings = () => {
    setShowSettingsModal(true);
  };

  const handleSecuritySettings = () => {
    setShowSecurityModal(true);
  };

  const handleUserManagement = () => {
    // Navigate to user management tab by changing the active tab
    setActiveTab('users');
  };

  const handleSaveSettings = async (newSettings) => {
    try {
      const response = await superAdminAPI.updateSystemSettings(newSettings);
      if (response.success) {
        setSystemSettings(newSettings);
        setMaintenanceMode(newSettings.maintenance_mode);
        toast.success('System settings updated successfully');
        setShowSettingsModal(false);
      } else {
        toast.error(response.message || 'Failed to update system settings');
      }
    } catch (error) {
      console.error('Failed to update settings:', error);
      toast.error('Failed to update system settings');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Backup & Maintenance */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-3 rounded-lg bg-blue-500">
              <HardDrive className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Backup & Recovery</h3>
              <p className="text-sm text-gray-600">Database backup & restore</p>
              <div className="mt-2 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                Auto: {systemSettings.backup_frequency}
              </div>
            </div>
          </div>
          <button 
            onClick={handleCreateBackup}
            disabled={isBackingUp}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {isBackingUp ? 'Creating Backup...' : 'Create Backup'}
          </button>
        </div>

        {/* System Settings */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-3 rounded-lg bg-purple-500">
              <Settings className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">System Settings</h3>
              <p className="text-sm text-gray-600">Global configuration</p>
              <div className="mt-2 px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                Session: {Math.round(systemSettings.max_session_duration / 60)} min
              </div>
            </div>
          </div>
          <button 
            onClick={handleSystemSettings}
            className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Configure
          </button>
        </div>

        {/* Monitoring */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-3 rounded-lg bg-green-500">
              <Server className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">System Monitoring</h3>
              <p className="text-sm text-gray-600">Performance & logs</p>
              <div className="mt-2 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Logs: {systemSettings.log_retention_days} days
              </div>
            </div>
          </div>
          <button 
            onClick={handleViewLogs}
            disabled={loadingLogs}
            className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            {loadingLogs ? 'Loading...' : 'View Logs'}
          </button>
        </div>

        {/* Maintenance Mode */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-3 rounded-lg bg-yellow-500">
              <AlertTriangle className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Maintenance Mode</h3>
              <p className="text-sm text-gray-600">System maintenance</p>
              <div className={`mt-2 px-2 py-1 rounded-full text-xs font-medium ${
                maintenanceMode 
                  ? 'bg-red-100 text-red-800' 
                  : 'bg-green-100 text-green-800'
              }`}>
                {maintenanceMode ? 'Active' : 'Inactive'}
              </div>
            </div>
          </div>
          <button 
            onClick={handleSystemMaintenance}
            disabled={isMaintaining}
            className={`w-full px-4 py-2 rounded-lg transition-colors disabled:opacity-50 ${
              maintenanceMode 
                ? 'bg-red-600 hover:bg-red-700 text-white' 
                : 'bg-yellow-600 hover:bg-yellow-700 text-white'
            }`}
          >
            {isMaintaining ? 'Updating...' : maintenanceMode ? 'Deactivate' : 'Activate'}
          </button>
        </div>

        {/* User Management */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-3 rounded-lg bg-indigo-500">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">User Management</h3>
              <p className="text-sm text-gray-600">Manage all users</p>
              <div className="mt-2 px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                Click to manage
              </div>
            </div>
          </div>
          <button 
            onClick={handleUserManagement}
            className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Manage Users
          </button>
        </div>

        {/* Security */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-3 rounded-lg bg-red-500">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Security</h3>
              <p className="text-sm text-gray-600">Access control</p>
              <div className="mt-2 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                {systemSettings.email_notifications ? 'Email' : ''} {systemSettings.sms_notifications ? 'SMS' : ''} Alerts
              </div>
            </div>
          </div>
          <button 
            onClick={handleSecuritySettings}
            className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Security Settings
          </button>
        </div>
      </div>

      {/* System Logs Modal */}
      {showLogsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-4xl max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-gray-900">System Logs</h3>
              <button 
                onClick={() => setShowLogsModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            {systemLogs.length > 0 ? (
              <div className="space-y-3">
                {systemLogs.map((log, index) => (
                  <div key={index} className="bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-900">{log.action || 'System Event'}</span>
                      <span className="text-xs text-gray-500">
                        {new Date(log.timestamp || log.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{log.description || log.message || 'No description'}</p>
                    <div className="flex items-center space-x-2 mt-2">
                      <span className="text-xs text-gray-500">User: {log.user || 'System'}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        log.level === 'error' ? 'bg-red-100 text-red-800' :
                        log.level === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {log.level || 'info'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No system logs found</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* System Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-gray-900">System Settings</h3>
              <button 
                onClick={() => setShowSettingsModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium text-gray-700">Maintenance Mode</label>
                  <p className="text-xs text-gray-500">Temporarily disable system access</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={systemSettings.maintenance_mode}
                    onChange={(e) => setSystemSettings(prev => ({ ...prev, maintenance_mode: e.target.checked }))}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Backup Frequency</label>
                <select
                  value={systemSettings.backup_frequency}
                  onChange={(e) => setSystemSettings(prev => ({ ...prev, backup_frequency: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Log Retention (days)</label>
                <input
                  type="number"
                  value={systemSettings.log_retention_days}
                  onChange={(e) => setSystemSettings(prev => ({ ...prev, log_retention_days: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  min="1"
                  max="365"
              />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Max Session Duration (seconds)</label>
                <input
                  type="number"
                  value={systemSettings.max_session_duration}
                  onChange={(e) => setSystemSettings(prev => ({ ...prev, max_session_duration: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  min="300"
                  max="86400"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium text-gray-700">Email Notifications</label>
                  <p className="text-xs text-gray-500">Send system alerts via email</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={systemSettings.email_notifications}
                    onChange={(e) => setSystemSettings(prev => ({ ...prev, email_notifications: e.target.checked }))}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label className="text-sm font-medium text-gray-700">SMS Notifications</label>
                  <p className="text-xs text-gray-500">Send critical alerts via SMS</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={systemSettings.sms_notifications}
                    onChange={(e) => setSystemSettings(prev => ({ ...prev, sms_notifications: e.target.checked }))}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowSettingsModal(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSaveSettings(systemSettings)}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Security Settings Modal */}
      {showSecurityModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-gray-900">Security Settings</h3>
              <button 
                onClick={() => setShowSecurityModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 mb-2">Access Control</h4>
                <p className="text-sm text-blue-700">
                  Manage user permissions, role assignments, and access levels across the system.
                </p>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-medium text-green-900 mb-2">Authentication</h4>
                <p className="text-sm text-green-700">
                  Configure password policies, session management, and multi-factor authentication.
                </p>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-medium text-yellow-900 mb-2">Audit Logging</h4>
                <p className="text-sm text-yellow-700">
                  Monitor and review all system activities, user actions, and security events.
                </p>
              </div>

              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h4 className="font-medium text-red-900 mb-2">Data Protection</h4>
                <p className="text-sm text-red-700">
                  Configure data encryption, backup policies, and disaster recovery procedures.
                </p>
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <button
                onClick={() => setShowSecurityModal(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default SuperAdminDashboard;
