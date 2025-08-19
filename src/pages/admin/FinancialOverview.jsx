import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  DollarSign, 
  CreditCard, 
  TrendingUp, 
  TrendingDown, 
  Building2,
  BarChart3,
  Download
} from 'lucide-react';
import { adminAPI } from '../../services/api';
import { toast } from 'react-hot-toast';

// Helper functions moved outside component for reuse
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount || 0);
};

const formatPercentage = (value) => {
  return `${(value || 0).toFixed(2)}%`;
};

const convertToCSV = (data) => {
  if (!data || !Array.isArray(data)) return '';
  
  const headers = Object.keys(data[0]);
  const csvRows = [headers.join(',')];
  
  data.forEach(row => {
    const values = headers.map(header => {
      const value = row[header];
      return typeof value === 'string' ? `"${value}"` : value;
    });
    csvRows.push(values.join(','));
  });
  
  return csvRows.join('\n');
};

const FinancialOverview = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [period, setPeriod] = useState('month');
  const [hostelId, setHostelId] = useState('');
  const [loading, setLoading] = useState(true);
  const [financialData, setFinancialData] = useState(null);
  const [performanceData, setPerformanceData] = useState(null);
  const [hostelSummaries, setHostelSummaries] = useState(null);
  const [occupancyData, setOccupancyData] = useState(null);
  const [hostels, setHostels] = useState([]);

  const fetchHostels = useCallback(async () => {
    try {
      const response = await adminAPI.getHostels();
      setHostels(response.data || []);
    } catch (error) {
      console.error('Error fetching hostels:', error);
    }
  }, []);

  const fetchFinancialData = useCallback(async () => {
    setLoading(true);
    try {
      const params = { period, ...(hostelId && { hostel_id: hostelId }) };
      
      const [financial, performance, summaries, occupancy] = await Promise.all([
        adminAPI.getFinancialOverview(params),
        adminAPI.getPerformanceMetrics(params),
        adminAPI.getHostelFinancialSummaries(params),
        adminAPI.getOccupancyTrends(params)
      ]);

      setFinancialData(financial.data);
      setPerformanceData(performance.data);
      setHostelSummaries(summaries.data);
      setOccupancyData(occupancy.data);
    } catch (error) {
      console.error('Error fetching financial data:', error);
      toast.error('Failed to fetch financial data');
    } finally {
      setLoading(false);
    }
  }, [period, hostelId]);

  useEffect(() => {
    fetchHostels();
    fetchFinancialData();
  }, [fetchHostels, fetchFinancialData]);

  const exportData = useCallback((data, filename) => {
    const csvContent = convertToCSV(data);
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  }, []);

  const tabs = [
    { id: 'overview', name: 'Financial Overview', icon: DollarSign },
    { id: 'performance', name: 'Performance Metrics', icon: BarChart3 },
    { id: 'hostels', name: 'Hostel Summaries', icon: Building2 },
    { id: 'occupancy', name: 'Occupancy Trends', icon: TrendingUp }
  ];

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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Financial Overview & Reporting</h1>
          <p className="text-gray-600">Comprehensive financial analysis and performance metrics</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Time Period</label>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="week">Last Week</option>
                <option value="month">Last Month</option>
                <option value="quarter">Last Quarter</option>
                <option value="year">Last Year</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Hostel (Optional)</label>
              <select
                value={hostelId}
                onChange={(e) => setHostelId(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">All Hostels</option>
                {hostels.map(hostel => (
                  <option key={hostel.id} value={hostel.id}>
                    {hostel.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={fetchFinancialData}
              className="mt-6 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
            >
              Refresh Data
            </button>
          </div>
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
              <FinancialOverviewTab 
                data={financialData} 
                onExport={() => exportData(financialData?.payment_breakdown || [], 'financial-overview.csv')}
              />
            )}
            
            {activeTab === 'performance' && (
              <PerformanceMetricsTab 
                data={performanceData} 
                onExport={() => exportData(performanceData?.metrics || [], 'performance-metrics.csv')}
              />
            )}
            
            {activeTab === 'hostels' && (
              <HostelSummariesTab 
                data={hostelSummaries} 
                onExport={() => exportData(hostelSummaries?.summaries || [], 'hostel-summaries.csv')}
              />
            )}
            
            {activeTab === 'occupancy' && (
              <OccupancyTrendsTab 
                data={occupancyData} 
                onExport={() => exportData(occupancyData?.monthly_trends || [], 'occupancy-trends.csv')}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Financial Overview Tab Component
const FinancialOverviewTab = ({ data, onExport }) => {
  if (!data) return <div>No data available</div>;

  const { summary, payment_breakdown } = data;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold text-gray-900">Financial Summary</h3>
        <button
          onClick={onExport}
          className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
        >
          <Download className="h-4 w-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-lg border border-gray-200 p-6"
        >
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Collected</p>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(summary.total_collected)}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-lg border border-gray-200 p-6"
        >
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <CreditCard className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Booking Fees</p>
              <p className="text-2xl font-bold text-blue-600">
                {formatCurrency(summary.total_booking_fees)}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-lg border border-gray-200 p-6"
        >
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <TrendingDown className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Expenses</p>
              <p className="text-2xl font-bold text-red-600">
                {formatCurrency(summary.total_expenses)}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-lg border border-gray-200 p-6"
        >
          <div className="flex items-center">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-indigo-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Net Income</p>
              <p className={`text-2xl font-bold ${summary.net_income >= 0 ? 'text-indigo-600' : 'text-red-600'}`}>
                {formatCurrency(summary.net_income)}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Payment Breakdown */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Payment Method Breakdown</h4>
        <div className="space-y-3">
          {payment_breakdown.map((method, index) => (
            <div key={method.payment_method} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 rounded-full bg-indigo-500"></div>
                <span className="font-medium capitalize">{method.payment_method}</span>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-900">{formatCurrency(method.total_amount)}</p>
                <p className="text-sm text-gray-500">{method.payment_count} payments</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Performance Metrics Tab Component
const PerformanceMetricsTab = ({ data, onExport }) => {
  if (!data) return <div>No data available</div>;

  const { metrics, total_custodians } = data;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">Custodian Performance Metrics</h3>
          <p className="text-gray-600">Total Custodians: {total_custodians}</p>
        </div>
        <button
          onClick={onExport}
          className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
        >
          <Download className="h-4 w-4" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200 rounded-lg">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Custodian</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hostel</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Students</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payments</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount Collected</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Success Rate</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {metrics.map((custodian, index) => (
              <tr key={custodian.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{custodian.username}</div>
                    <div className="text-sm text-gray-500">{custodian.email}</div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {custodian.hostel_name || 'N/A'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {custodian.students_managed}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {custodian.payments_processed}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                  {formatCurrency(custodian.total_amount_collected)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    custodian.success_rate >= 90 ? 'bg-green-100 text-green-800' :
                    custodian.success_rate >= 75 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {formatPercentage(custodian.success_rate)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Hostel Summaries Tab Component
const HostelSummariesTab = ({ data, onExport }) => {
  if (!data) return <div>No data available</div>;

  const { summaries, total_hostels } = data;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">Hostel Financial Summaries</h3>
          <p className="text-gray-600">Total Hostels: {total_hostels}</p>
        </div>
        <button
          onClick={onExport}
          className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
        >
          <Download className="h-4 w-4" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {summaries.map((hostel, index) => (
          <motion.div
            key={hostel.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-lg border border-gray-200 p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-900">{hostel.hostel_name}</h4>
              <span className="text-sm text-gray-500">{hostel.location}</span>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Capacity:</span>
                <span className="font-medium">{hostel.capacity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Active Students:</span>
                <span className="font-medium">{hostel.active_students}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Occupancy Rate:</span>
                <span className="font-medium text-blue-600">{formatPercentage(hostel.occupancy_rate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Income:</span>
                <span className="font-medium text-green-600">{formatCurrency(hostel.total_income)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Expenses:</span>
                <span className="font-medium text-red-600">{formatCurrency(hostel.total_expenses)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Net Income:</span>
                <span className={`font-medium ${hostel.net_income >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(hostel.net_income)}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// Occupancy Trends Tab Component
const OccupancyTrendsTab = ({ data, onExport }) => {
  if (!data) return <div>No data available</div>;

  const { monthly_trends, current_occupancy } = data;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold text-gray-900">Occupancy Rates & Trends</h3>
        <button
          onClick={onExport}
          className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
        >
          <Download className="h-4 w-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Current Occupancy Status */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Current Occupancy Status</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {current_occupancy.map((hostel, index) => (
            <div key={hostel.id} className="p-4 bg-gray-50 rounded-lg">
              <h5 className="font-medium text-gray-900 mb-2">{hostel.hostel_name}</h5>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Capacity:</span>
                  <span className="font-medium">{hostel.capacity}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Occupied:</span>
                  <span className="font-medium text-blue-600">{hostel.occupied_rooms}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Available:</span>
                  <span className="font-medium text-green-600">{hostel.available_rooms}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Rate:</span>
                  <span className="font-medium text-indigo-600">{formatPercentage(hostel.occupancy_rate)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Trends */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Monthly Trends</h4>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Month</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">New Students</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Active Students</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Inactive Students</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {monthly_trends.map((trend, index) => (
                <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="px-4 py-3 text-sm text-gray-900">
                    {new Date(trend.month).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long' 
                    })}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">{trend.new_students}</td>
                  <td className="px-4 py-3 text-sm text-green-600 font-medium">{trend.active_students}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{trend.inactive_students}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FinancialOverview;
