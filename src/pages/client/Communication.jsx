import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  MessageSquare, 
  Mail, 
  Smartphone, 
  Users, 
  Send,
  Clock,
  CheckCircle,
  AlertCircle,
  X,
  Plus,
  Eye,
  Filter,
  Download
} from 'lucide-react';
import { communicationAPI } from '../../services/api';
import toast from 'react-hot-toast';

const Communication = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [showAutomatedModal, setShowAutomatedModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [communicationLogs, setCommunicationLogs] = useState([]);
  const [logsPage, setLogsPage] = useState(1);
  const [logsTotal, setLogsTotal] = useState(0);

  const [bulkForm, setBulkForm] = useState({
    message_type: 'custom',
    subject: '',
    message: '',
    send_email: true,
    send_sms: false,
    scheduled_date: ''
  });

  const [automatedForm, setAutomatedForm] = useState({
    trigger_type: 'balance_reminder',
    student_ids: [],
    custom_message: ''
  });

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Fetch students for communication
      const studentsResponse = await communicationAPI.getStudents();
      if (studentsResponse.success) {
        setStudents(studentsResponse.students);
      }

      // Fetch communication logs
      const logsResponse = await communicationAPI.getLogs({ page: 1, limit: 20 });
      if (logsResponse.success) {
        setCommunicationLogs(logsResponse.logs);
        setLogsTotal(logsResponse.pagination.total_records);
      }

    } catch (error) {
      console.error('Error fetching communication data:', error);
      toast.error('Failed to load communication data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    
    if (selectedStudents.length === 0) {
      toast.error('Please select at least one student');
      return;
    }

    if (!bulkForm.message.trim()) {
      toast.error('Please enter a message');
      return;
    }

    try {
      setIsProcessing(true);
      const messageData = {
        ...bulkForm,
        student_ids: selectedStudents,
        // Ensure boolean values are properly set
        send_email: Boolean(bulkForm.send_email),
        send_sms: Boolean(bulkForm.send_sms)
      };
      
      // Remove empty scheduled_date to avoid validation issues
      if (!messageData.scheduled_date || messageData.scheduled_date === '') {
        delete messageData.scheduled_date;
      }
      console.log('Sending message data:', messageData);
      const response = await communicationAPI.sendBulkMessage(messageData);

      if (response.success) {
        // Show detailed results
        const { results } = response;
        let message = `Messages sent successfully!\n`;
        message += `Total: ${results.total} students\n`;
        message += `Emails: ${results.email_sent} sent\n`;
        message += `SMS: ${results.sms_sent} sent\n`;
        
        if (results.failed > 0) {
          message += `Failed: ${results.failed}\n`;
        }
        
        if (results.details) {
          const warnings = results.details.filter(d => d.warning);
          if (warnings.length > 0) {
            message += `\nWarnings:\n`;
            warnings.forEach(w => message += `• ${w.name}: ${w.warning}\n`);
          }
        }
        
        toast.success(message, { duration: 6000 });
        
        setShowBulkModal(false);
        setBulkForm({
          message_type: 'custom',
          subject: '',
          message: '',
          send_email: true,
          send_sms: false,
          scheduled_date: ''
        });
        setSelectedStudents([]);
        fetchData(); // Refresh logs
      } else {
        let errorMessage = response.message || 'Failed to send messages';
        if (response.errors && response.errors.length > 0) {
          errorMessage += '\n\nValidation errors:';
          response.errors.forEach(error => {
            errorMessage += `\n• ${error.param}: ${error.msg}`;
          });
        }
        if (response.details) {
          errorMessage += `\n\n${response.details}`;
        }
        toast.error(errorMessage, { duration: 8000 });
      }
    } catch (error) {
      console.error('Error sending bulk messages:', error);
      
      // Provide more specific error messages
      let errorMessage = 'An error occurred while sending messages';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAutomatedSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setIsProcessing(true);
      const response = await communicationAPI.sendAutomatedMessage(automatedForm);

      if (response.success) {
        toast.success(response.message);
        setShowAutomatedModal(false);
        setAutomatedForm({
          trigger_type: 'balance_reminder',
          student_ids: [],
          custom_message: ''
        });
        fetchData(); // Refresh logs
      } else {
        toast.error(response.message || 'Failed to send automated messages');
      }
    } catch (error) {
      console.error('Error sending automated messages:', error);
      toast.error('An error occurred while sending automated messages');
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleStudentSelection = (studentId) => {
    setSelectedStudents(prev => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const selectAllStudents = () => {
    setSelectedStudents(students.map(s => s.id));
  };

  const clearSelection = () => {
    setSelectedStudents([]);
  };

  const getMessageTypeIcon = (type) => {
    switch (type) {
      case 'email': return <Mail className="h-4 w-4" />;
      case 'sms': return <Smartphone className="h-4 w-4" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  const getMessageTypeColor = (type) => {
    switch (type) {
      case 'email': return 'text-blue-600';
      case 'sms': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const getTriggerTypeLabel = (type) => {
    const labels = {
      'payment_received': 'Payment Confirmation',
      'balance_reminder': 'Balance Reminder',
      'checkin_notice': 'Check-in Notice',
      'checkout_notice': 'Check-out Notice'
    };
    return labels[type] || type;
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
            <h1 className="text-2xl font-bold text-gray-900">Communication Center</h1>
            <p className="text-gray-600 mt-1">Send bulk messages, automated notifications, and manage student communications</p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => setShowBulkModal(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Bulk Message</span>
            </button>
                         <button
               onClick={() => setShowAutomatedModal(true)}
               className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
             >
               <Clock className="h-4 w-4" />
               <span>Automated</span>
             </button>
             <button
               onClick={async () => {
                 try {
                   const testData = {
                     message_type: 'custom',
                     subject: 'Test',
                     message: 'Test message',
                     send_email: true,
                     send_sms: false,
                     student_ids: [1]
                   };
                   console.log('Testing with data:', testData);
                   const response = await communicationAPI.testEndpoint(testData);
                   console.log('Test response:', response);
                   toast.success('Test endpoint working! Check console for details.');
                 } catch (error) {
                   console.error('Test failed:', error);
                   toast.error('Test failed: ' + error.message);
                 }
               }}
               className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2"
             >
               <span>Test API</span>
             </button>
          </div>
        </div>
      </motion.div>

      {/* Student Selection */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Select Students</h2>
          <div className="flex space-x-2">
            <button
              onClick={selectAllStudents}
              className="text-sm text-blue-600 hover:text-blue-800 underline"
            >
              Select All
            </button>
            <button
              onClick={clearSelection}
              className="text-sm text-gray-600 hover:text-gray-800 underline"
            >
              Clear
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {students.map((student) => (
            <div
              key={student.id}
              className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                selectedStudents.includes(student.id)
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => toggleStudentSelection(student.id)}
            >
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={selectedStudents.includes(student.id)}
                  onChange={() => toggleStudentSelection(student.id)}
                  className="h-4 w-4 text-blue-600 rounded"
                />
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">
                    {student.first_name} {student.last_name}
                  </h3>
                  <p className="text-sm text-gray-500">{student.student_number}</p>
                  <p className="text-sm text-gray-500">Room: {student.room_number || 'TBD'}</p>
                  {student.email && (
                    <p className="text-xs text-blue-600 flex items-center">
                      <Mail className="h-3 w-3 mr-1" />
                      {student.email}
                    </p>
                  )}
                  {student.phone_number && (
                    <p className="text-xs text-green-600 flex items-center">
                      <Smartphone className="h-3 w-3 mr-1" />
                      {student.phone_number}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {selectedStudents.length > 0 && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center justify-between">
              <p className="text-sm text-blue-800">
                <strong>{selectedStudents.length}</strong> student(s) selected for communication
              </p>
              <div className="text-xs text-blue-600">
                {students.filter(s => selectedStudents.includes(s.id) && s.email).length} with email • 
                {students.filter(s => selectedStudents.includes(s.id) && s.phone_number).length} with phone
              </div>
            </div>
          </div>
        )}
      </motion.div>

      {/* Communication Logs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Communication History</h2>
          <p className="text-sm text-gray-600">Recent messages sent to students</p>
        </div>

        <div className="overflow-x-auto">
          {communicationLogs.length > 0 ? (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subject</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {communicationLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {log.first_name} {log.last_name}
                        </div>
                        <div className="text-sm text-gray-500">{log.student_number}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {log.message_type.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {log.subject || 'No subject'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex space-x-2">
                        {log.email_sent && (
                          <span className="inline-flex items-center text-green-600" title="Email sent">
                            <Mail className="h-4 w-4" />
                          </span>
                        )}
                        {log.sms_sent && (
                          <span className="inline-flex items-center text-green-600" title="SMS sent">
                            <Smartphone className="h-4 w-4" />
                          </span>
                        )}
                        {!log.email_sent && !log.sms_sent && (
                          <span className="inline-flex items-center text-red-600" title="Failed">
                            <AlertCircle className="h-4 w-4" />
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {new Date(log.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <MessageSquare className="h-16 w-16 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No communications yet</h3>
              <p className="text-gray-500 mb-6">
                Start by sending your first message using the buttons above.
              </p>
            </div>
          )}
        </div>
      </motion.div>

      {/* Bulk Message Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Send Bulk Message</h2>
              <button
                onClick={() => setShowBulkModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleBulkSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Message Type</label>
                <select
                  value={bulkForm.message_type}
                  onChange={(e) => setBulkForm({...bulkForm, message_type: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="custom">Custom Message</option>
                  <option value="booking_confirmation">Booking Confirmation</option>
                  <option value="payment_received">Payment Received</option>
                  <option value="balance_reminder">Balance Reminder</option>
                  <option value="checkin_notice">Check-in Notice</option>
                  <option value="checkout_notice">Check-out Notice</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subject (Optional)</label>
                <input
                  type="text"
                  value={bulkForm.subject}
                  onChange={(e) => setBulkForm({...bulkForm, subject: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Message subject..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                <textarea
                  value={bulkForm.message}
                  onChange={(e) => setBulkForm({...bulkForm, message: e.target.value})}
                  rows="6"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your message here... You can use placeholders like {first_name}, {last_name}, {student_number}, {room_number}, {remaining_balance}"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Available placeholders: {'{first_name}'}, {'{last_name}'}, {'{student_number}'}, {'{room_number}'}, {'{remaining_balance}'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                                     <label className="flex items-center">
                     <input
                       type="checkbox"
                       checked={bulkForm.send_email}
                       onChange={(e) => setBulkForm({...bulkForm, send_email: Boolean(e.target.checked)})}
                       className="h-4 w-4 text-blue-600 rounded mr-2"
                     />
                     <span className="text-sm font-medium text-gray-700">Send Email</span>
                   </label>
                  {bulkForm.send_email && (
                    <p className="text-xs text-blue-600 mt-1">
                      📧 Emails will be sent to students' registered email addresses
                    </p>
                  )}
                </div>
                <div>
                                     <label className="flex items-center">
                     <input
                       type="checkbox"
                       checked={bulkForm.send_sms}
                       onChange={(e) => setBulkForm({...bulkForm, send_sms: Boolean(e.target.checked)})}
                       className="h-4 w-4 text-blue-600 rounded mr-2"
                     />
                     <span className="text-sm font-medium text-gray-700">Send SMS</span>
                   </label>
                  {bulkForm.send_sms && (
                    <p className="text-xs text-green-600 mt-1">
                      📱 SMS will be sent to students' registered phone numbers
                    </p>
                  )}
                </div>
              </div>
              
                             {/* Email Setup Notice */}
               {bulkForm.send_email && (
                 <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                   <div className="flex items-start space-x-2">
                     <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                     <div className="text-sm text-yellow-800">
                       <p className="font-medium">Email Setup Required</p>
                       <p className="text-xs mt-1">
                         To send emails, you need to configure SMTP settings in your backend. 
                         Check the EMAIL_SETUP.md file for detailed instructions.
                       </p>
                     </div>
                   </div>
                 </div>
               )}
               
               {/* Validation Help */}
               <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                 <div className="flex items-start space-x-2">
                   <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                   <div className="text-sm text-blue-800">
                     <p className="font-medium">Form Validation</p>
                     <p className="text-xs mt-1">
                       • Message is required and must be 1-1000 characters<br/>
                       • Subject is optional but must be under 200 characters<br/>
                       • Schedule date is optional - leave empty for immediate sending
                     </p>
                   </div>
                 </div>
               </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Schedule (Optional)</label>
                <input
                  type="datetime-local"
                  value={bulkForm.scheduled_date}
                  onChange={(e) => setBulkForm({...bulkForm, scheduled_date: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowBulkModal(false)}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing || selectedStudents.length === 0}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center space-x-2"
                >
                  <Send className="h-4 w-4" />
                  <span>{isProcessing ? 'Sending...' : `Send to ${selectedStudents.length} Students`}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Automated Message Modal */}
      {showAutomatedModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl max-w-md w-full p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Send Automated Messages</h2>
              <button
                onClick={() => setShowAutomatedModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleAutomatedSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Trigger Type</label>
                <select
                  value={automatedForm.trigger_type}
                  onChange={(e) => setAutomatedForm({...automatedForm, trigger_type: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="balance_reminder">Balance Reminder</option>
                  <option value="checkin_notice">Check-in Notice</option>
                  <option value="checkout_notice">Check-out Notice</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Custom Message (Optional)</label>
                <textarea
                  value={automatedForm.custom_message}
                  onChange={(e) => setAutomatedForm({...automatedForm, custom_message: e.target.value})}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Leave empty to use default automated message..."
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAutomatedModal(false)}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center space-x-2"
                >
                  <Clock className="h-4 w-4" />
                  <span>{isProcessing ? 'Sending...' : 'Send Automated'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Communication;
