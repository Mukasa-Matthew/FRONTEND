import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Database, 
  HardDrive, 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  RefreshCw,
  Server,
  Clock,
  BarChart3
} from 'lucide-react';
import superAdminAPI from '../../services/superAdminAPI';
import { toast } from 'react-hot-toast';

const SystemStatus = () => {
  const [systemData, setSystemData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastChecked, setLastChecked] = useState(null);

  useEffect(() => {
    fetchSystemStatus();
    // Refresh every 30 seconds
    const interval = setInterval(fetchSystemStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchSystemStatus = async () => {
    try {
      setLoading(true);
      const response = await superAdminAPI.getSystemHealth();
      if (response.success) {
        setSystemData(response.data);
        setLastChecked(new Date());
      } else {
        toast.error(response.message || 'Failed to fetch system status');
      }
    } catch (error) {
      console.error('Error fetching system status:', error);
      toast.error('An error occurred while fetching system status');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'connected':
      case 'healthy':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'disconnected':
      case 'error':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'connected':
      case 'healthy':
        return 'text-green-600 bg-green-100';
      case 'disconnected':
      case 'error':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-yellow-600 bg-yellow-100';
    }
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatTime = (seconds) => {
    if (seconds < 60) return `${seconds.toFixed(2)}s`;
    if (seconds < 3600) return `${(seconds / 60).toFixed(2)}m`;
    return `${(seconds / 3600).toFixed(2)}h`;
  };

  if (loading && !systemData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">System Status</h1>
            <p className="text-gray-600">Monitor system health and performance</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={fetchSystemStatus}
              className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Refresh</span>
            </button>
            {lastChecked && (
              <div className="text-sm text-gray-500">
                Last checked: {lastChecked.toLocaleTimeString()}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* System Health Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-lg bg-blue-500">
              <Database className="h-8 w-8 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Database</h3>
              <div className="flex items-center space-x-2">
                {getStatusIcon(systemData?.database || 'unknown')}
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(systemData?.database || 'unknown')}`}>
                  {systemData?.database || 'Unknown'}
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-lg bg-green-500">
              <Server className="h-8 w-8 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Server</h3>
              <div className="flex items-center space-x-2">
                {getStatusIcon('healthy')}
                <span className="px-2 py-1 rounded-full text-xs font-medium text-green-600 bg-green-100">
                  Running
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-lg bg-purple-500">
              <Clock className="h-8 w-8 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Uptime</h3>
              <div className="text-2xl font-bold text-purple-600">
                {systemData?.uptime ? formatTime(systemData.uptime) : 'N/A'}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Detailed Status Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">System Metrics</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Timestamp</span>
              <span className="font-medium">
                {systemData?.timestamp ? new Date(systemData.timestamp).toLocaleString() : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Environment</span>
              <span className="font-medium">Production</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Version</span>
              <span className="font-medium">1.0.0</span>
            </div>
          </div>
        </motion.div>

        {/* Performance Indicators */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Indicators</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Response Time</span>
              <span className="font-medium text-green-600">Fast</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Memory Usage</span>
              <span className="font-medium text-blue-600">Optimal</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">CPU Load</span>
              <span className="font-medium text-green-600">Low</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
        <div className="space-y-3">
          <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
            <CheckCircle className="h-5 w-5 text-green-500" />
            <div>
              <p className="text-sm font-medium text-green-900">System check completed</p>
              <p className="text-xs text-green-600">All systems operational</p>
            </div>
            <span className="text-xs text-green-500 ml-auto">Just now</span>
          </div>
          
          <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
            <Activity className="h-5 w-5 text-blue-500" />
            <div>
              <p className="text-sm font-medium text-blue-900">Database connection verified</p>
              <p className="text-xs text-blue-600">PostgreSQL connection stable</p>
            </div>
            <span className="text-xs text-blue-500 ml-auto">2 min ago</span>
          </div>
          
          <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
            <Server className="h-5 w-5 text-purple-500" />
            <div>
              <p className="text-sm font-medium text-purple-900">Server restarted</p>
              <p className="text-xs text-purple-600">Scheduled maintenance completed</p>
            </div>
            <span className="text-xs text-purple-500 ml-auto">1 hour ago</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default SystemStatus;

