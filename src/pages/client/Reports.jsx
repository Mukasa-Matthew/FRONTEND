import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  DollarSign, 
  Users, 
  Home, 
  Search, 
  Download,
  TrendingUp,
  TrendingDown,
  Circle,
  Calendar,
  Filter
} from 'lucide-react';
import { reportsAPI } from '../../services/api';
import { toast } from 'react-hot-toast';

const Reports = () => {
  const [activeTab, setActiveTab] = useState('student-balances');
  const [loading, setLoading] = useState(false);
  
  // Student balances state
  const [studentBalances, setStudentBalances] = useState([]);
  const [balancePagination, setBalancePagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
  const [balanceSearch, setBalanceSearch] = useState('');
  
  // Expense vs Income state
  const [expenseIncomeData, setExpenseIncomeData] = useState(null);
  const [expenseIncomePeriod, setExpenseIncomePeriod] = useState('month');
  
  // Room status state
  const [roomStatusData, setRoomStatusData] = useState(null);

  // Fetch student balances
  const fetchStudentBalances = async (page = 1, search = '') => {
    try {
      setLoading(true);
      const response = await reportsAPI.getStudentBalances({ 
        page, 
        limit: 10, 
        search 
      });
      
      if (response.success) {
        setStudentBalances(response.data);
        setBalancePagination(response.pagination);
      } else {
        toast.error(response.message || 'Failed to fetch student balances');
      }
    } catch (error) {
      console.error('Error fetching student balances:', error);
      toast.error('An error occurred while fetching student balances');
    } finally {
      setLoading(false);
    }
  };

  // Fetch expense vs income data
  const fetchExpenseIncome = async (period = 'month') => {
    try {
      setLoading(true);
      const response = await reportsAPI.getExpenseIncome({ period });
      
      if (response.success) {
        setExpenseIncomeData(response.data);
      } else {
        toast.error(response.message || 'Failed to fetch expense-income data');
      }
    } catch (error) {
      console.error('Error fetching expense-income data:', error);
      toast.error('An error occurred while fetching expense-income data');
    } finally {
      setLoading(false);
    }
  };

  // Fetch room status data
  const fetchRoomStatus = async () => {
    try {
      setLoading(true);
      const response = await reportsAPI.getRoomStatus();
      
      if (response.success) {
        setRoomStatusData(response.data);
      } else {
        toast.error(response.message || 'Failed to fetch room status');
      }
    } catch (error) {
      console.error('Error fetching room status:', error);
      toast.error('An error occurred while fetching room status');
    } finally {
      setLoading(false);
    }
  };

  // Handle tab change
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'student-balances') {
      fetchStudentBalances();
    } else if (tab === 'expense-income') {
      fetchExpenseIncome();
    } else if (tab === 'room-status') {
      fetchRoomStatus();
    }
  };

  // Handle search
  const handleSearch = () => {
    fetchStudentBalances(1, balanceSearch);
  };

  // Handle period change
  const handlePeriodChange = (period) => {
    setExpenseIncomePeriod(period);
    fetchExpenseIncome(period);
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0);
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'inactive': return 'text-gray-600 bg-gray-100';
      case 'graduated': return 'text-blue-600 bg-blue-100';
      case 'transferred': return 'text-orange-600 bg-orange-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  // Get payment status color
  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'paid': return 'text-green-600 bg-green-100';
      case 'partial': return 'text-yellow-600 bg-yellow-100';
      case 'unpaid': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  useEffect(() => {
    fetchStudentBalances();
  }, []);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
        <p className="text-gray-600 mt-2">Comprehensive insights into your hostel operations</p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => handleTabChange('student-balances')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'student-balances'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Users className="inline-block w-4 h-4 mr-2" />
            Student Balances
          </button>
          <button
            onClick={() => handleTabChange('expense-income')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'expense-income'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <BarChart3 className="inline-block w-4 h-4 mr-2" />
            Expense vs Income
          </button>
          <button
            onClick={() => handleTabChange('room-status')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'room-status'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Home className="inline-block w-4 h-4 mr-2" />
            Room Status
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      <div className="min-h-96">
        {/* Student Balances Tab */}
        {activeTab === 'student-balances' && (
          <div>
            <div className="mb-6 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
              <div className="flex-1 max-w-md">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search students..."
                    value={balanceSearch}
                    onChange={(e) => setBalanceSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                </div>
              </div>
              <button
                onClick={handleSearch}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Search
              </button>
            </div>

            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading student balances...</p>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Student
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Room
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Total Fee
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Booking Fee
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Balance
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {studentBalances.map((student) => (
                        <tr key={student.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {student.first_name} {student.last_name}
                              </div>
                              <div className="text-sm text-gray-500">
                                {student.student_number}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              Room {student.room_number}
                            </div>
                            <div className="text-sm text-gray-500">
                              Floor {student.floor_number}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatCurrency(student.total_fee)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatCurrency(student.booking_fee)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`text-sm font-medium ${
                              student.remaining_balance > 0 ? 'text-red-600' : 'text-green-600'
                            }`}>
                              {formatCurrency(student.remaining_balance)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(student.status)}`}>
                              {student.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                {/* Pagination */}
                {balancePagination.pages > 1 && (
                  <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                    <div className="flex-1 flex justify-between sm:hidden">
                      <button
                        onClick={() => fetchStudentBalances(balancePagination.page - 1, balanceSearch)}
                        disabled={balancePagination.page === 1}
                        className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                      >
                        Previous
                      </button>
                      <button
                        onClick={() => fetchStudentBalances(balancePagination.page + 1, balanceSearch)}
                        disabled={balancePagination.page === balancePagination.pages}
                        className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                      >
                        Next
                      </button>
                    </div>
                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm text-gray-700">
                          Showing{' '}
                          <span className="font-medium">{(balancePagination.page - 1) * balancePagination.limit + 1}</span>
                          {' '}to{' '}
                          <span className="font-medium">
                            {Math.min(balancePagination.page * balancePagination.limit, balancePagination.total)}
                          </span>
                          {' '}of{' '}
                          <span className="font-medium">{balancePagination.total}</span>
                          {' '}results
                        </p>
                      </div>
                      <div>
                        <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                          {Array.from({ length: balancePagination.pages }, (_, i) => i + 1).map((page) => (
                            <button
                              key={page}
                              onClick={() => fetchStudentBalances(page, balanceSearch)}
                              className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                                page === balancePagination.page
                                  ? 'z-10 bg-indigo-50 border-indigo-500 text-indigo-600'
                                  : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                              }`}
                            >
                              {page}
                            </button>
                          ))}
                        </nav>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Expense vs Income Tab */}
        {activeTab === 'expense-income' && (
          <div>
            <div className="mb-6 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
              <h2 className="text-xl font-semibold text-gray-900">Financial Overview</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => handlePeriodChange('month')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    expenseIncomePeriod === 'month'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Month
                </button>
                <button
                  onClick={() => handlePeriodChange('quarter')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    expenseIncomePeriod === 'quarter'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Quarter
                </button>
                <button
                  onClick={() => handlePeriodChange('year')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    expenseIncomePeriod === 'year'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Year
                </button>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading financial data...</p>
              </div>
            ) : expenseIncomeData ? (
              <div className="space-y-6">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <TrendingUp className="h-8 w-8 text-green-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-500">Total Income</p>
                        <p className="text-2xl font-semibold text-gray-900">
                          {formatCurrency(expenseIncomeData.summary.total_income)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <TrendingDown className="h-8 w-8 text-red-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-500">Total Expenses</p>
                        <p className="text-2xl font-semibold text-gray-900">
                          {formatCurrency(expenseIncomeData.summary.total_expenses)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <DollarSign className="h-8 w-8 text-indigo-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-500">Net Income</p>
                        <p className={`text-2xl font-semibold ${
                          expenseIncomeData.summary.net_income >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {formatCurrency(expenseIncomeData.summary.net_income)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Breakdown Tables */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Expense Breakdown */}
                  <div className="bg-white rounded-lg shadow">
                    <div className="px-6 py-4 border-b border-gray-200">
                      <h3 className="text-lg font-medium text-gray-900">Expense Breakdown</h3>
                    </div>
                    <div className="overflow-hidden">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Count</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {expenseIncomeData.expense_breakdown.map((item, index) => (
                            <tr key={index}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {item.category}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatCurrency(item.total_amount)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {item.transaction_count}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Income Breakdown */}
                  <div className="bg-white rounded-lg shadow">
                    <div className="px-6 py-4 border-b border-gray-200">
                      <h3 className="text-lg font-medium text-gray-900">Income Breakdown</h3>
                    </div>
                    <div className="overflow-hidden">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Method</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Count</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {expenseIncomeData.income_breakdown.map((item, index) => (
                            <tr key={index}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {item.payment_method}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatCurrency(item.total_amount)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {item.transaction_count}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No financial data available</p>
              </div>
            )}
          </div>
        )}

        {/* Room Status Tab */}
        {activeTab === 'room-status' && (
          <div>
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Room Occupancy Status</h2>
            </div>

            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading room status...</p>
              </div>
            ) : roomStatusData ? (
              <div className="space-y-6">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <Home className="h-8 w-8 text-indigo-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-500">Total Rooms</p>
                        <p className="text-2xl font-semibold text-gray-900">
                          {roomStatusData.summary.total_rooms}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <Users className="h-8 w-8 text-green-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-500">Occupied</p>
                        <p className="text-2xl font-semibold text-gray-900">
                          {roomStatusData.summary.occupied}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <Circle className="h-8 w-8 text-gray-600" />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-500">Available</p>
                        <p className="text-2xl font-semibold text-gray-900">
                          {roomStatusData.summary.available}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Room Details Table */}
                <div className="bg-white rounded-lg shadow">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-medium text-gray-900">Room Details</h3>
                  </div>
                  <div className="overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Room</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Balance</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {roomStatusData.rooms.map((room, index) => (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">
                                Room {room.room_number}
                              </div>
                              <div className="text-sm text-gray-500">
                                Floor {room.floor_number}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                room.room_status === 'occupied' 
                                  ? 'text-green-600 bg-green-100' 
                                  : 'text-gray-600 bg-gray-100'
                              }`}>
                                {room.room_status}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {room.room_status === 'occupied' ? (
                                <div>
                                  <div className="text-sm font-medium text-gray-900">
                                    {room.first_name} {room.last_name}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {room.student_number}
                                  </div>
                                </div>
                              ) : (
                                <span className="text-sm text-gray-500">-</span>
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {room.room_status === 'occupied' ? (
                                <span className={`text-sm font-medium ${
                                  room.remaining_balance > 0 ? 'text-red-600' : 'text-green-600'
                                }`}>
                                  {formatCurrency(room.remaining_balance)}
                                </span>
                              ) : (
                                <span className="text-sm text-gray-500">-</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No room status data available</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;

