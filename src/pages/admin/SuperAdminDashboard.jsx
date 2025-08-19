import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  Crown,
  Building2,
  Users,
  DollarSign,
  Shield,
  Activity,
  Plus,
  Settings,
  BarChart3,
  Calendar,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Edit,
  Trash2,
  Eye,
  Download,
  RefreshCw,
  Server,
  Database,
  Globe,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { adminAPI } from '../../services/api';
import { toast } from 'react-hot-toast';

const SuperAdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [hostels, setHostels] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [systemStats, setSystemStats] = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);
  const [showHostelModal, setShowHostelModal] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [selectedHostel, setSelectedHostel] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    capacity: '',
    description: '',
    contact_info: '',
    subscription_period: 'monthly',
    subscription_start: '',
    subscription_end: '',
    admin_id: ''
  });

  const tabs = [
    { id: 'overview', name: 'System Overview', icon: Crown },
    { id: 'hostels', name: 'Hostel Management', icon: Building2 },
    { id: 'subscriptions', name: 'Subscription Management', icon: Calendar },
    { id: 'monitoring', name: 'Global Monitoring', icon: Globe },
    { id: 'administration', name: 'System Administration', icon: Settings }
  ];

  // Fetch all data
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [hostelsRes, adminsRes, statsRes, subscriptionsRes] = await Promise.all([
        adminAPI.getHostels(),
        adminAPI.getUnassignedAdmins(),
        adminAPI.getSystemOverview(),
        adminAPI.getSubscriptions()
      ]);

      setHostels(hostelsRes.data || []);
      setAdmins(adminsRes.data || []);
      setSystemStats(statsRes.data);
      setSubscriptions(subscriptionsRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-2">
            <Crown className="h-8 w-8 text-yellow-500" />
            <h1 className="text-3xl font-bold text-gray-900">Super Admin Dashboard</h1>
          </div>
          <p className="text-gray-600">Complete system administration and monitoring</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                    activeTab === tab.id
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="h-5 w-5" />
                  <span>{tab.name}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'overview' && (
              <div>System Overview Content</div>
            )}
            
            {activeTab === 'hostels' && (
              <div>Hostel Management Content</div>
            )}
            
            {activeTab === 'subscriptions' && (
              <div>Subscription Management Content</div>
            )}
            
            {activeTab === 'monitoring' && (
              <div>Global Monitoring Content</div>
            )}
            
            {activeTab === 'administration' && (
              <div>System Administration Content</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
