import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Activity,
  UserPlus,
  Users,
  MapPin,
  DollarSign,
  CreditCard,
  Package,
  MessageSquare,
  Zap,
  Sparkles,
  Target,
  Award,
  ArrowUpRight,
  ArrowDownRight,
  Building2,
  TrendingUp,
  Home,
  Clock,
  CheckCircle,
  Info
} from 'lucide-react';
import { clientAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

const ClientDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [myHostel, setMyHostel] = useState(null);
  const [dashboardData, setDashboardData] = useState({
    totalStudents: 0,
    activeRooms: 0,
    totalRevenue: 0,
    pendingPayments: 0,
    recentActivity: [],
    systemStatus: {
      database: 'operational',
      email: 'operational',
      sms: 'operational',
      payments: 'operational'
    }
  });

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return { text: 'Good morning', emoji: '☀️' };
    if (hour < 18) return { text: 'Good afternoon', emoji: '🌤️' };
    return { text: 'Good evening', emoji: '🌙' };
  };

  useEffect(() => {
    fetchDashboardData();
    fetchMyHostel();
  }, []);

  const fetchMyHostel = async () => {
    try {
      const response = await clientAPI.getMyHostel();
      if (response.success) {
        setMyHostel(response.data);
      }
    } catch (error) {
      console.log('No hostel assigned to this custodian');
      toast.error('Failed to load hostel information');
    }
  };

  const fetchDashboardData = async () => {
    try {
      // Use the consolidated client dashboard endpoint
      const dashboardResponse = await clientAPI.getDashboard();
      
      if (dashboardResponse.success) {
        const data = dashboardResponse.data;
        setDashboardData(prev => ({
          ...prev,
          totalStudents: data.stats?.total_students || 0,
          activeRooms: data.stats?.active_rooms || 0,
          totalRevenue: data.stats?.total_revenue || 0,
          pendingPayments: data.stats?.pending_payments || 0,
          recentActivity: data.recent_activity?.map(item => ({
            action: item.action || 'Unknown action',
            time: item.time || 'Recently',
            icon: CheckCircle,
            color: 'text-green-600'
          })) || [{ action: 'Dashboard loaded', time: 'Just now', icon: CheckCircle, color: 'text-green-600' }]
        }));
      } else {
        console.error('Failed to load dashboard data:', dashboardResponse.message);
        toast.error('Failed to load dashboard data');
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  // Quick action handlers
  const handleQuickAction = (actionName) => {
    try {
      switch(actionName) {
        case 'View Profile':
          toast.success('Navigating to Profile...');
          navigate('/client/profile');
          break;
        case 'Register Student':
          toast.success('Navigating to Student Registration...');
          navigate('/client/students/register');
          break;
        case 'Manage Students':
          toast.success('Navigating to Student Management...');
          navigate('/client/students');
          break;
        case 'Room Assignment':
          toast.success('Navigating to Room Assignment...');
          navigate('/client/rooms');
          break;
        case 'Payment Management':
          toast.success('Navigating to Payment Management...');
          navigate('/client/payments');
          break;
        case 'Communication':
          toast.success('Navigating to Communication...');
          navigate('/client/communication');
          break;
        case 'Expenses':
          toast.success('Navigating to Expenses...');
          navigate('/client/expenses');
          break;
        case 'Inventory':
          toast.success('Navigating to Inventory...');
          navigate('/client/inventory');
          break;
        default:
          console.log('Action not implemented:', actionName);
          toast.error('This feature is not yet implemented');
      }
    } catch (error) {
      console.error('Navigation error:', error);
      toast.error('Failed to navigate. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const quickActions = [
    {
      name: 'View Profile',
      description: 'Update your personal information',
      icon: User,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      action: () => handleQuickAction('View Profile')
    },
    {
      name: 'Register Student',
      description: 'Add new students to hostel',
      icon: UserPlus,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
      action: () => handleQuickAction('Register Student')
    },
    {
      name: 'Manage Students',
      description: 'View and manage student records',
      icon: Users,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100',
      action: () => handleQuickAction('Manage Students')
    },
    {
      name: 'Room Assignment',
      description: 'Assign students to rooms',
      icon: MapPin,
      color: 'text-teal-600',
      bgColor: 'bg-teal-100',
      action: () => handleQuickAction('Room Assignment')
    },
    {
      name: 'Payment Management',
      description: 'Handle student payments',
      icon: CreditCard,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-100',
      action: () => handleQuickAction('Payment Management')
    },
    {
      name: 'Communication',
      description: 'Send messages to students',
      icon: MessageSquare,
      color: 'text-violet-600',
      bgColor: 'bg-violet-100',
      action: () => handleQuickAction('Communication')
    },
    {
      name: 'Expenses',
      description: 'Track hostel expenses',
      icon: Package,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
      action: () => handleQuickAction('Expenses')
    },
    {
      name: 'Inventory',
      description: 'Manage hostel inventory',
      icon: Home,
      color: 'text-pink-600',
      bgColor: 'bg-pink-100',
      action: () => handleQuickAction('Inventory')
    }
  ];

  const stats = [
    {
      name: 'Total Students',
      value: dashboardData.totalStudents.toString(),
      change: dashboardData.totalStudents > 0 ? `+${dashboardData.totalStudents}` : '0',
      changeType: dashboardData.totalStudents > 0 ? 'positive' : 'neutral',
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      name: 'Active Rooms',
      value: dashboardData.activeRooms.toString(),
      change: dashboardData.activeRooms > 0 ? `+${dashboardData.activeRooms}` : '0',
      changeType: dashboardData.activeRooms > 0 ? 'positive' : 'neutral',
      icon: MapPin,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-100'
    },
    {
      name: 'Total Revenue',
      value: `$${dashboardData.totalRevenue.toLocaleString()}`,
      change: dashboardData.totalRevenue > 0 ? `+$${dashboardData.totalRevenue.toLocaleString()}` : '$0',
      changeType: dashboardData.totalRevenue > 0 ? 'positive' : 'neutral',
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      name: 'Pending Payments',
      value: dashboardData.pendingPayments.toString(),
      change: dashboardData.pendingPayments > 0 ? `+${dashboardData.pendingPayments}` : '0',
      changeType: dashboardData.pendingPayments > 0 ? 'negative' : 'neutral',
      icon: CreditCard,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    }
  ];

  const greeting = getGreeting();

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative overflow-hidden"
      >
        <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-blue-600 rounded-3xl p-8 text-white relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-2xl"></div>
          
          <div className="relative z-10">
            <div className="flex items-center space-x-4 mb-4">
              <div className="h-16 w-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <Sparkles className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold mb-2">
                  {greeting.emoji} {greeting.text}, {user?.username}!
                </h1>
                <p className="text-lg text-white/90">
                  Welcome to your hostel management dashboard
                </p>
              </div>
            </div>
            
            {myHostel && (
              <div className="flex items-center space-x-3">
                <Building2 className="h-5 w-5 text-white/80" />
                <span className="text-white/90 font-medium">
                  Managing: <span className="font-bold">{myHostel.name}</span>
                </span>
                <div className="h-2 w-2 bg-white/60 rounded-full animate-pulse"></div>
                <span className="text-white/70 text-sm">Active</span>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {stats.map((stat, index) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 + index * 0.1 }}
            className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 group p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`h-12 w-12 rounded-2xl ${stat.bgColor} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
              <div className={`flex items-center space-x-1 text-sm font-medium ${
                stat.changeType === 'positive' ? 'text-green-600' : 
                stat.changeType === 'negative' ? 'text-red-600' : 'text-gray-600'
              }`}>
                {stat.changeType === 'positive' ? (
                  <ArrowUpRight className="h-4 w-4" />
                ) : stat.changeType === 'negative' ? (
                  <ArrowDownRight className="h-4 w-4" />
                ) : (
                  <Info className="h-4 w-4" />
                )}
                <span>{stat.change}</span>
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</h3>
            <p className="text-sm text-gray-600">{stat.name}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="space-y-6"
      >
        <div className="flex items-center space-x-3">
          <Target className="h-6 w-6 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-900">Quick Actions</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map((action, index) => (
            <motion.div
              key={action.name}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.5 + index * 0.05 }}
              whileHover={{ scale: 1.05, y: -5 }}
              whileTap={{ scale: 0.95 }}
              className="bg-white rounded-2xl shadow-md cursor-pointer group hover:shadow-xl transition-all duration-300 p-6 border border-gray-100 hover:border-gray-200"
              onClick={action.action}
            >
              <div className="text-center">
                <div className={`mx-auto h-16 w-16 rounded-2xl ${action.bgColor} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 group-hover:shadow-lg`}>
                  <action.icon className={`h-8 w-8 ${action.color}`} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors duration-200">{action.name}</h3>
                <p className="text-sm text-gray-600 group-hover:text-gray-700 transition-colors duration-200">{action.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Recent Activity & System Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-8"
      >
        {/* Recent Activity */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <div className="flex items-center space-x-3 mb-6">
            <Activity className="h-6 w-6 text-blue-600" />
            <h3 className="text-xl font-semibold text-gray-900">Recent Activity</h3>
          </div>
          <div>
            <div className="space-y-4">
              {dashboardData.recentActivity.length > 0 ? (
                dashboardData.recentActivity.map((item, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                    <div className={`h-8 w-8 rounded-lg bg-gray-100 flex items-center justify-center ${item.color}`}>
                      <item.icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{item.action}</p>
                      <p className="text-xs text-gray-500">{item.time}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Clock className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                  <p>No recent activity</p>
                  <p className="text-sm">Start managing your hostel to see activity here</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* System Status */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <div className="flex items-center space-x-3 mb-6">
            <Zap className="h-6 w-6 text-blue-600" />
            <h3 className="text-xl font-semibold text-gray-900">System Status</h3>
          </div>
          <div>
            <div className="space-y-4">
              {Object.entries(dashboardData.systemStatus).map(([service, status]) => (
                <div key={service} className="flex items-center justify-between p-3 rounded-xl bg-gray-50">
                  <span className="text-sm font-medium text-gray-700 capitalize">{service}</span>
                  <div className="flex items-center space-x-2">
                    <div className={`h-2 w-2 rounded-full ${
                      status === 'operational' ? 'bg-green-500' : 'bg-red-500'
                    }`}></div>
                    <span className={`text-sm font-medium ${
                      status === 'operational' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {status === 'operational' ? 'Operational' : 'Issue Detected'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-6 p-4 bg-green-50 rounded-2xl border border-green-200">
              <div className="flex items-center space-x-2">
                <Award className="h-5 w-5 text-green-600" />
                <span className="text-sm font-semibold text-green-800">All systems operational</span>
              </div>
              <p className="text-xs text-green-600 mt-1">Your hostel management system is running smoothly</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Performance Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.8 }}
        className="bg-white rounded-2xl shadow-md p-6"
      >
        <div className="flex items-center space-x-3 mb-6">
          <TrendingUp className="h-6 w-6 text-blue-600" />
          <h3 className="text-xl font-semibold text-gray-900">Performance Overview</h3>
        </div>
        <div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-blue-50 rounded-2xl">
              <div className="h-16 w-16 mx-auto bg-blue-500 rounded-2xl flex items-center justify-center mb-4">
                <Users className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-2xl font-bold text-gray-900 mb-2">{dashboardData.totalStudents}</h4>
              <p className="text-sm text-gray-600">Total Students</p>
              <div className="flex items-center justify-center mt-2 text-green-600">
                <TrendingUp className="h-4 w-4 mr-1" />
                <span className="text-xs font-medium">
                  {dashboardData.totalStudents > 0 ? 'Active' : 'No students yet'}
                </span>
              </div>
            </div>
            
            <div className="text-center p-6 bg-green-50 rounded-2xl">
              <div className="h-16 w-16 mx-auto bg-green-500 rounded-2xl flex items-center justify-center mb-4">
                <DollarSign className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-2xl font-bold text-gray-900 mb-2">${dashboardData.totalRevenue.toLocaleString()}</h4>
              <p className="text-sm text-gray-600">Total Revenue</p>
              <div className="flex items-center justify-center mt-2 text-green-600">
                <TrendingUp className="h-4 w-4 mr-1" />
                <span className="text-xs font-medium">
                  {dashboardData.totalRevenue > 0 ? 'Revenue generated' : 'No revenue yet'}
                </span>
              </div>
            </div>
            
            <div className="text-center p-6 bg-yellow-50 rounded-2xl">
              <div className="h-16 w-16 mx-auto bg-yellow-500 rounded-2xl flex items-center justify-center mb-4">
                <Package className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-2xl font-bold text-gray-900 mb-2">{dashboardData.activeRooms}</h4>
              <p className="text-sm text-gray-600">Active Rooms</p>
              <div className="flex items-center justify-center mt-2 text-green-600">
                <TrendingUp className="h-4 w-4 mr-1" />
                <span className="text-xs font-medium">
                  {dashboardData.activeRooms > 0 ? 'Rooms active' : 'No rooms active'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ClientDashboard;