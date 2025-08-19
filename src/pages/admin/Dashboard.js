import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  UserCheck, 
  UserPlus, 
  TrendingUp, 
  TrendingDown,
  Calendar,
  Mail,
  Activity,
  Shield,
  BarChart3,
  Database,
  Settings,
  Server,
  HardDrive,
  Building2,
  DollarSign,
  Trash2,
} from 'lucide-react';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPurging, setIsPurging] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await adminAPI.getDashboard();
      if (response.success) {
        setDashboardData(response.data);
      }
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePurgeHostelData = async () => {
    const confirmText = window.prompt(
      'This will permanently delete ALL data under your assigned hostel (students, payments, expenses, inventory, rooms, custodians). Type DELETE to confirm.'
    );
    if (confirmText !== 'DELETE') {
      toast.error('Purge cancelled or incorrect confirmation');
      return;
    }
    setIsPurging(true);
    try {
      const res = await adminAPI.purgeHostelData('DELETE');
      if (res?.success) {
        toast.success('All hostel data deleted');
        await fetchDashboardData();
      } else {
        toast.error(res?.message || 'Failed to delete hostel data');
      }
    } catch (error) {
      const msg = error?.response?.data?.message || 'Failed to delete hostel data';
      toast.error(msg);
    } finally {
      setIsPurging(false);
    }
  };

  // Check if admin is assigned to a hostel
  const [myHostel, setMyHostel] = useState(null);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  useEffect(() => {
    checkHostelAssignment();
  }, []);

  const checkHostelAssignment = async () => {
    try {
      const response = await adminAPI.getMyHostel();
      if (response.success) {
        setMyHostel(response.data);
        setIsSuperAdmin(false);
      }
    } catch (error) {
      // If admin is not assigned to a hostel, they might be a super admin
      if (error.response?.status === 404) {
        setIsSuperAdmin(true);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const stats = [
    {
      name: 'Total Users',
      value: dashboardData?.users?.total || 0,
      icon: Users,
      color: 'bg-blue-500',
      change: '+12%',
      changeType: 'positive'
    },
    {
      name: 'Active Users',
      value: dashboardData?.users?.active || 0,
      icon: UserCheck,
      color: 'bg-green-500',
      change: '+8%',
      changeType: 'positive'
    },
    {
      name: myHostel?.hostel?.name ? `${myHostel.hostel.name} Students` : 'Total Students',
      value: myHostel?.stats?.total_students || dashboardData?.hostel?.total_students || 0,
      icon: UserPlus,
      color: 'bg-purple-500',
      change: '+24%',
      changeType: 'positive'
    },
    {
      name: myHostel?.hostel ? 'Students with Balance' : 'System Status',
      value: myHostel?.hostel ? (myHostel.stats?.students_with_balance || 0) : 'Online',
      icon: myHostel?.hostel ? TrendingUp : Shield,
      color: myHostel?.hostel ? 'bg-orange-500' : 'bg-emerald-500',
      change: myHostel?.hostel ? `${myHostel.stats?.students_with_balance || 0} outstanding` : '100%',
      changeType: 'positive'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {myHostel?.hostel?.name ? `${myHostel.hostel.name} - Admin Dashboard` : 'Admin Dashboard'}
            </h1>
            <p className="text-gray-600 mt-1">
              {(() => {
                const hour = new Date().getHours();
                const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
                const emoji = hour < 12 ? '☀️' : hour < 18 ? '🌤️' : '🌙';
                return myHostel?.hostel ? (
                  <>
                    {emoji} {greeting}! Welcome to <strong>{myHostel.hostel.name}</strong> located in <strong>{myHostel.hostel.location}</strong>.
                  </>
                ) : (
                  `${emoji} ${greeting}! Here's what's happening with your system.`
                );
              })()}
            </p>
            {myHostel?.hostel && (
              <div className="mt-3 flex items-center space-x-4 text-sm text-gray-500">
                <span className="flex items-center">
                  <Building2 className="h-4 w-4 mr-1" />
                  Capacity: {myHostel?.hostel?.capacity || 0} students
                </span>
                <span className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  Subscription: {myHostel?.hostel?.subscription_period || 'N/A'}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  myHostel?.hostel?.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {myHostel?.hostel?.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            )}
          </div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center text-sm text-gray-500">
              <Activity className="h-4 w-4 mr-1" />
              Last updated: {new Date().toLocaleTimeString()}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200"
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
              <div className="mt-4 flex items-center">
                <span className={`text-sm font-medium ${
                  stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stat.change}
                </span>
                <span className="text-sm text-gray-500 ml-2">from last month</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Recent Users */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Recent Users</h2>
          <p className="text-sm text-gray-600">Latest user registrations in your system</p>
        </div>
        <div className="p-6">
          {dashboardData?.users?.recent && dashboardData.users.recent.length > 0 ? (
            <div className="space-y-4">
              {dashboardData.users.recent.map((user, index) => (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                >
                  <div className="flex items-center space-x-4">
                    <div className="h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-semibold text-primary-700">
                        {user.username.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{user.username}</p>
                      <p className="text-sm text-gray-500">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(user.created_at).toLocaleDateString()}
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      user.is_active 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {user.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No recent users found</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button 
              onClick={() => navigate('/admin/users')}
              className="w-full flex items-center justify-between p-3 text-left bg-primary-50 hover:bg-primary-100 rounded-lg transition-colors duration-200 cursor-pointer"
            >
              <div className="flex items-center">
                <UserPlus className="h-5 w-5 text-primary-600 mr-3" />
                <span className="font-medium text-primary-900">Add New User</span>
              </div>
              <span className="text-primary-600">→</span>
            </button>
            <button 
              onClick={() => navigate('/admin/users')}
              className="w-full flex items-center justify-between p-3 text-left bg-green-50 hover:bg-green-100 rounded-lg transition-colors duration-200 cursor-pointer"
            >
              <div className="flex items-center">
                <Mail className="h-5 w-5 text-green-600 mr-3" />
                <span className="font-medium text-green-900">Manage Users</span>
              </div>
              <span className="text-green-600">→</span>
            </button>
            <button 
              onClick={() => navigate('/admin/analytics')}
              className="w-full flex items-center justify-between p-3 text-left bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors duration-200 cursor-pointer"
            >
              <div className="flex items-center">
                <BarChart3 className="h-5 w-5 text-purple-600 mr-3" />
                <span className="text-purple-900">View Analytics</span>
              </div>
              <span className="text-purple-600">→</span>
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">System Health</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Database Status</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Connected
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Email Service</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Active
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">API Status</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Healthy
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Last Backup</span>
              <span className="text-sm text-gray-900">2 hours ago</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Enhanced Admin Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Hostel Monitoring Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200 cursor-pointer"
          onClick={() => navigate('/admin/hostels')}
        >
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-lg bg-indigo-500">
              <Building2 className="h-8 w-8 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Hostel Monitoring</h3>
              <p className="text-sm text-gray-600">Monitor all hostels & rooms</p>
            </div>
          </div>
        </motion.div>

        {/* Financial Overview Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.55 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200 cursor-pointer"
          onClick={() => navigate('/admin/financial-overview')}
        >
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-lg bg-green-500">
              <DollarSign className="h-8 w-8 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Financial Overview</h3>
              <p className="text-sm text-gray-600">Financial reports & metrics</p>
            </div>
          </div>
        </motion.div>

        {/* Room Management Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200 cursor-pointer"
          onClick={() => navigate('/admin/room-management')}
        >
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-lg bg-purple-500">
              <Building2 className="h-8 w-8 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Room Management</h3>
              <p className="text-sm text-gray-600">Manage rooms & pricing</p>
            </div>
          </div>
        </motion.div>



        {/* Analytics Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.65 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200 cursor-pointer"
          onClick={() => navigate('/admin/analytics')}
        >
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-lg bg-blue-500">
              <BarChart3 className="h-8 w-8 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Analytics</h3>
              <p className="text-sm text-gray-600">System trends & insights</p>
            </div>
          </div>
        </motion.div>


      </div>

      {/* Hostel Information (for assigned admins) */}
      {myHostel?.hostel && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.8 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <Building2 className="h-6 w-6 text-indigo-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Your Assigned Hostel</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-indigo-50 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <Building2 className="h-8 w-8 text-indigo-500" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Hostel Name</p>
                  <p className="text-lg font-bold text-indigo-600">
                    {myHostel?.hostel?.name || 'N/A'}
                  </p>
                  <p className="text-sm text-indigo-500">{myHostel?.hostel?.location || 'N/A'}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <Users className="h-8 w-8 text-green-500" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Students</p>
                  <p className="text-2xl font-bold text-green-600">
                    {myHostel?.stats?.total_students || 0}
                  </p>
                  <p className="text-sm text-green-500">
                    {myHostel?.stats?.active_students || 0} active
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-sm font-medium text-gray-500">Total Rooms</p>
              <p className="text-2xl font-bold text-gray-900">{myHostel?.stats?.total_rooms || 0}</p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-sm font-medium text-blue-500">Available</p>
              <p className="text-2xl font-bold text-blue-600">{myHostel?.stats?.available_rooms || 0}</p>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <p className="text-sm font-medium text-yellow-500">Occupied</p>
              <p className="text-2xl font-bold text-yellow-600">{myHostel?.stats?.occupied_rooms || 0}</p>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="mt-8 flex items-center justify-between border-t border-gray-200 pt-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Danger Zone</h3>
              <p className="text-sm text-gray-600">Permanently delete all data for this hostel. This cannot be undone.</p>
            </div>
            <button
              onClick={handlePurgeHostelData}
              disabled={isPurging}
              className={`inline-flex items-center px-4 py-2 rounded-lg text-white ${isPurging ? 'bg-red-400' : 'bg-red-600 hover:bg-red-700'} transition-colors`}
            >
              <Trash2 className="h-4 w-4 mr-2" /> {isPurging ? 'Deleting…' : 'Delete all hostel data'}
            </button>
          </div>
        </motion.div>
      )}

              {/* Super Admin Notice */}
        {isSuperAdmin && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.8 }}
            className="bg-blue-50 border border-blue-200 rounded-xl p-6"
          >
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Building2 className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-blue-900">Super Administrator</h3>
              <p className="text-blue-700 mt-1">
                You have system-wide access. Use the Hostel Assignment feature to assign hostels to admin users.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Financial Overview */}
      {dashboardData?.financial && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.9 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Financial Overview</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-red-50 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <TrendingDown className="h-8 w-8 text-red-500" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Outstanding</p>
                  <p className="text-2xl font-bold text-red-600">
                    ${dashboardData.financial.total_outstanding?.toFixed(2) || '0.00'}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <TrendingUp className="h-8 w-8 text-green-500" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Collected</p>
                  <p className="text-2xl font-bold text-green-600">
                    ${dashboardData.financial.total_collected?.toFixed(2) || '0.00'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default AdminDashboard;

