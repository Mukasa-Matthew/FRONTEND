import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  CreditCard, 
  DollarSign, 
  Receipt, 
  Users, 
  TrendingUp,
  Plus,
  Eye,
  Download,
  Mail,
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock,
  X
} from 'lucide-react';
import { paymentsAPI, hostelAPI } from '../../services/api';
import toast from 'react-hot-toast';

const Payments = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [students, setStudents] = useState([]);
  const [dashboardData, setDashboardData] = useState({
    statistics: { total_payments: 0, total_amount_received: 0 },
    balances: { total_students: 0, total_outstanding: 0, pending_payments: 0, partial_payments: 0, fully_paid: 0, overdue_payments: 0 },
    recentPayments: []
  });
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showInstallmentModal, setShowInstallmentModal] = useState(false);
  const [showPaymentHistoryModal, setShowPaymentHistoryModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const [paymentForm, setPaymentForm] = useState({
    student_id: '',
    payment_method_id: '',
    amount: '',
    payment_type: 'booking_fee',
    description: ''
  });

  const [installmentForm, setInstallmentForm] = useState({
    student_id: '',
    total_amount: '',
    installment_count: 3,
    start_date: ''
  });

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      
      console.log('🔍 Fetching payment data...');
      
      // Fetch data sequentially to avoid overwhelming the server
      let methodsResponse, dashboardResponse, studentsResponse;
      
      try {
        methodsResponse = await paymentsAPI.getPaymentMethods();
        console.log('📊 Methods response:', methodsResponse);
        
        if (methodsResponse.success) {
          setPaymentMethods(methodsResponse.paymentMethods || methodsResponse.data || []);
        } else {
          console.error('❌ Methods API failed:', methodsResponse);
          setPaymentMethods([]);
        }
      } catch (error) {
        console.error('❌ Methods API error:', error);
        setPaymentMethods([]);
      }
      
      try {
        dashboardResponse = await paymentsAPI.getPaymentDashboard();
        console.log('📊 Dashboard response:', dashboardResponse);
        
        if (dashboardResponse.success) {
          setDashboardData(dashboardResponse);
        } else {
          console.error('❌ Dashboard API failed:', dashboardResponse);
          // Keep default empty dashboard data
        }
      } catch (error) {
        console.error('❌ Dashboard API error:', error);
        // Keep default empty dashboard data
      }
      
      try {
        studentsResponse = await hostelAPI.getStudents();
        console.log('📊 Students response:', studentsResponse);
        
        if (studentsResponse.success) {
          setStudents(studentsResponse.students || []);
        } else {
          console.error('❌ Students API failed:', studentsResponse);
          setStudents([]);
        }
      } catch (error) {
        console.error('❌ Students API error:', error);
        setStudents([]);
      }
      
    } catch (error) {
      console.error('❌ Error fetching payment data:', error);
      toast.error('Failed to load payment data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    
    if (!paymentForm.student_id || !paymentForm.payment_method_id || !paymentForm.amount) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setIsProcessing(true);
      const response = await paymentsAPI.recordPayment(paymentForm);
      
      if (response.success) {
        toast.success('Payment recorded successfully!');
        setShowPaymentModal(false);
        setPaymentForm({
          student_id: '',
          payment_method_id: '',
          amount: '',
          payment_type: 'booking_fee',
          description: ''
        });
        fetchData(); // Refresh dashboard
      } else {
        toast.error(response.message || 'Failed to record payment');
      }
    } catch (error) {
      console.error('Error recording payment:', error);
      toast.error('An error occurred while recording payment');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleInstallmentSetup = async (e) => {
    e.preventDefault();
    
    if (!installmentForm.student_id || !installmentForm.total_amount || !installmentForm.start_date) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setIsProcessing(true);
      const response = await paymentsAPI.setupInstallments(installmentForm);
      
      if (response.success) {
        toast.success('Installment plan created successfully!');
        setShowInstallmentModal(false);
        setInstallmentForm({
          student_id: '',
          total_amount: '',
          installment_count: 3,
          start_date: ''
        });
        fetchData(); // Refresh dashboard
      } else {
        toast.error(response.message || 'Failed to create installment plan');
      }
    } catch (error) {
      console.error('Error setting up installments:', error);
      toast.error('An error occurred while setting up installments');
    } finally {
      setIsProcessing(false);
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'partial': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusIcon = (status) => {
    switch (status) {
      case 'paid': return <CheckCircle className="h-4 w-4" />;
      case 'partial': return <Clock className="h-4 w-4" />;
      case 'pending': return <AlertCircle className="h-4 w-4" />;
      case 'overdue': return <AlertCircle className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Payment Management</h1>
            <p className="text-gray-600 mt-1">Manage student payments, installments, and generate receipts</p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => setShowPaymentModal(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Record Payment</span>
            </button>
            <button
              onClick={() => setShowInstallmentModal(true)}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
            >
              <Calendar className="h-4 w-4" />
              <span>Setup Installments</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Payment Dashboard */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {/* Total Payments */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Payments</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardData.statistics.total_payments}
              </p>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
              <CreditCard className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Total Amount: {formatCurrency(dashboardData.statistics.total_amount_received)}
          </p>
        </div>

        {/* Outstanding Balance */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Outstanding Balance</p>
              <p className="text-2xl font-bold text-red-600">
                {formatCurrency(dashboardData.balances.total_outstanding)}
              </p>
            </div>
            <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-red-600" />
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            {dashboardData.balances.total_students} Students
          </p>
        </div>

        {/* Pending Payments */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Payments</p>
              <p className="text-2xl font-bold text-yellow-600">
                {dashboardData.balances.pending_payments}
              </p>
            </div>
            <div className="h-12 w-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <Clock className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            {dashboardData.balances.partial_payments} Partial
          </p>
        </div>

        {/* Fully Paid */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Fully Paid</p>
              <p className="text-2xl font-bold text-green-600">
                {dashboardData.balances.fully_paid}
              </p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            {dashboardData.balances.overdue_payments} Overdue
          </p>
        </div>
      </motion.div>

      {/* Recent Payments */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Recent Payments</h2>
          <p className="text-sm text-gray-600">Latest payment transactions</p>
        </div>
        
        <div className="overflow-x-auto">
          {dashboardData.recentPayments && dashboardData.recentPayments.length > 0 ? (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Method</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {dashboardData.recentPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {payment.first_name} {payment.last_name}
                        </div>
                        <div className="text-sm text-gray-500">{payment.student_number}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {formatCurrency(payment.amount)}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {payment.payment_type?.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {payment.payment_method_name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {new Date(payment.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            setSelectedStudent({ id: payment.student_id });
                            setShowPaymentHistoryModal(true);
                          }}
                          className="text-blue-600 hover:text-blue-900 p-1"
                          title="View History"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => window.print()}
                          className="text-green-600 hover:text-green-900 p-1"
                          title="Print Receipt"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <CreditCard className="h-16 w-16 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No payments yet</h3>
              <p className="text-gray-500 mb-6">
                {students.length > 0 
                  ? "Start by recording your first payment using the 'Record Payment' button above."
                  : "You need to register students first before recording payments. Go to Student Registration to add students."
                }
              </p>
              {students.length > 0 ? (
                <button
                  onClick={() => setShowPaymentModal(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Record First Payment
                </button>
              ) : (
                <a
                  href="/client/students/register"
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors inline-block"
                >
                  Register Students First
                </a>
              )}
            </div>
          )}
        </div>
      </motion.div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl max-w-md w-full p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Record Payment</h2>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Student</label>
                {students.length > 0 ? (
                  <select
                    value={paymentForm.student_id}
                    onChange={(e) => setPaymentForm({...paymentForm, student_id: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select Student</option>
                    {students.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.first_name} {student.last_name} - {student.student_number}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="text-center py-4 border border-gray-300 rounded-lg bg-gray-50">
                    <p className="text-gray-500 mb-2">No students registered yet</p>
                    <a
                      href="/client/students/register"
                      className="text-blue-600 hover:text-blue-800 underline"
                    >
                      Register Students First
                    </a>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                <select
                  value={paymentForm.payment_method_id}
                  onChange={(e) => setPaymentForm({...paymentForm, payment_method_id: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select Payment Method</option>
                  {paymentMethods.map((method) => (
                    <option key={method.id} value={method.id}>
                      {method.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Amount</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm({...paymentForm, amount: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Payment Type</label>
                <select
                  value={paymentForm.payment_type}
                  onChange={(e) => setPaymentForm({...paymentForm, payment_type: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="booking_fee">Booking Fee</option>
                  <option value="installment">Installment</option>
                  <option value="full_payment">Full Payment</option>
                  <option value="refund">Refund</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description (Optional)</label>
                <textarea
                  value={paymentForm.description}
                  onChange={(e) => setPaymentForm({...paymentForm, description: e.target.value})}
                  rows="2"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Payment description..."
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {isProcessing ? 'Processing...' : 'Record Payment'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Installment Modal */}
      {showInstallmentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl max-w-md w-full p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Setup Installment Plan</h2>
              <button
                onClick={() => setShowInstallmentModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleInstallmentSetup} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Student</label>
                {students.length > 0 ? (
                  <select
                    value={installmentForm.student_id}
                    onChange={(e) => setInstallmentForm({...installmentForm, student_id: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  >
                    <option value="">Select Student</option>
                    {students.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.first_name} {student.last_name} - {student.student_number}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="text-center py-4 border border-gray-300 rounded-lg bg-gray-50">
                    <p className="text-gray-500 mb-2">No students registered yet</p>
                    <a
                      href="/client/students/register"
                      className="text-blue-600 hover:text-blue-800 underline"
                    >
                      Register Students First
                    </a>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Total Amount</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={installmentForm.total_amount}
                  onChange={(e) => setInstallmentForm({...installmentForm, total_amount: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="0.00"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Number of Installments</label>
                <select
                  value={installmentForm.installment_count}
                  onChange={(e) => setInstallmentForm({...installmentForm, installment_count: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="2">2 Installments</option>
                  <option value="3">3 Installments</option>
                  <option value="4">4 Installments</option>
                  <option value="6">6 Installments</option>
                  <option value="12">12 Installments</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                <input
                  type="date"
                  value={installmentForm.start_date}
                  onChange={(e) => setInstallmentForm({...installmentForm, start_date: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowInstallmentModal(false)}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  {isProcessing ? 'Setting up...' : 'Setup Installments'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Payments;