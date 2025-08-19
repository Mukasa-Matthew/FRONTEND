import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  MapPin, 
  Search, 
  Edit, 
  X,
  CheckCircle,
  AlertCircle,
  Home,
  User
} from 'lucide-react';
import { hostelAPI } from '../../services/api';
import toast from 'react-hot-toast';

const RoomAssignment = () => {
  const [students, setStudents] = useState([]);
  const [roomOccupancy, setRoomOccupancy] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [showRoomDetailsModal, setShowRoomDetailsModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [isAssigning, setIsAssigning] = useState(false);
  const [assignmentForm, setAssignmentForm] = useState({
    room_number: '',
    floor_number: ''
  });

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Fetch students and room occupancy
      const [studentsResponse, occupancyResponse] = await Promise.all([
        hostelAPI.getStudents({ status: statusFilter }),
        hostelAPI.getHostelDashboard()
      ]);

      console.log('Students response:', studentsResponse);
      console.log('Occupancy response:', occupancyResponse);

      if (studentsResponse.success) {
        setStudents(studentsResponse.students || []);
      } else {
        console.error('Students API error:', studentsResponse);
        setStudents([]);
      }

      if (occupancyResponse.success) {
        setRoomOccupancy(occupancyResponse.roomOccupancy || []);
      } else {
        console.error('Occupancy API error:', occupancyResponse);
        // Fallback: create basic room occupancy from students data
        if (studentsResponse.success && studentsResponse.students) {
          const basicOccupancy = studentsResponse.students
            .filter(student => student.room_number)
            .reduce((acc, student) => {
              if (!acc[student.room_number]) {
                acc[student.room_number] = {
                  room_number: student.room_number,
                  student_count: 0,
                  students: []
                };
              }
              acc[student.room_number].student_count++;
              acc[student.room_number].students.push(`${student.first_name} ${student.last_name}`);
            }, {});
          
          const occupancyArray = Object.values(basicOccupancy).map(room => ({
            ...room,
            students: room.students.join(', ')
          }));
          setRoomOccupancy(occupancyArray);
        } else {
          setRoomOccupancy([]);
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
      setStudents([]);
      setRoomOccupancy([]);
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearch = (e) => {
    e.preventDefault();
    // Filter students locally for search
  };

  const handleAssignRoom = (student) => {
    setSelectedStudent(student);
    setAssignmentForm({
      room_number: student.room_number || '',
      floor_number: student.floor_number || ''
    });
    setShowAssignmentModal(true);
  };

  const handleRoomAssignment = async () => {
    try {
      setIsAssigning(true);
      
      // Validate form data
      if (!assignmentForm.room_number?.trim()) {
        toast.error('Please enter a room number');
        return;
      }
      
      // Validate floor number if provided
      if (assignmentForm.floor_number && (isNaN(assignmentForm.floor_number) || assignmentForm.floor_number < 1)) {
        toast.error('Floor number must be a positive number');
        return;
      }
      
      // Normalize the form data
      const updateData = {
        room_number: assignmentForm.room_number.trim(),
        floor_number: assignmentForm.floor_number ? parseInt(assignmentForm.floor_number, 10) : null
      };
      
      console.log('Sending room assignment data:', updateData);
      
      const response = await hostelAPI.updateStudent(selectedStudent.id, updateData);
      
      if (response.success) {
        toast.success('Room assigned successfully!');
        setShowAssignmentModal(false);
        fetchData(); // Refresh data
      } else {
        toast.error(response.message || 'Failed to assign room');
      }
    } catch (error) {
      console.error('Error assigning room:', error);
      console.error('Error details:', error.response?.data);
      toast.error('An error occurred while assigning room');
    } finally {
      setIsAssigning(false);
    }
  };

  const handleViewRoomDetails = (room) => {
    setSelectedRoom(room);
    setShowRoomDetailsModal(true);
  };

  const getRoomStatusColor = (occupancy) => {
    if (occupancy.student_count === 0) return 'bg-green-100 text-green-800';
    if (occupancy.student_count === 1) return 'bg-blue-100 text-blue-800';
    if (occupancy.student_count === 2) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getRoomStatusText = (occupancy) => {
    if (occupancy.student_count === 0) return 'Available';
    if (occupancy.student_count === 1) return 'Single Occupancy';
    if (occupancy.student_count === 2) return 'Double Occupancy';
    return 'Overcrowded';
  };

  const getUnassignedStudents = () => {
    return students.filter(student => !student.room_number);
  };

  const getAssignedStudents = () => {
    return students.filter(student => student.room_number);
  };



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
            <h1 className="text-2xl font-bold text-gray-900">Room Assignment</h1>
            <p className="text-gray-600 mt-1">Manage room assignments and occupancy for your hostel</p>
          </div>
          <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center">
            <Home className="h-8 w-8 text-green-600" />
          </div>
        </div>
      </motion.div>

      {/* Search and Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
      >
        <div className="flex flex-col md:flex-row gap-4">
          <form onSubmit={handleSearch} className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search students or rooms..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </form>

          <div className="flex gap-2">
            {['active', 'all'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  statusFilter === status
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {status === 'all' ? 'All Students' : 'Active Only'}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Room Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
      >
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Room Overview</h2>
        
        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading room data...</p>
          </div>
        ) : roomOccupancy.length === 0 ? (
          <div className="text-center py-8">
            <Home className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No room data available</p>
            <p className="text-sm text-gray-500">Try refreshing the page or check your connection</p>
            <button
              onClick={fetchData}
              className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {roomOccupancy.map((room) => (
              <motion.div
                key={room.room_number}
                whileHover={{ scale: 1.02 }}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => handleViewRoomDetails(room)}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-gray-900">{room.room_number}</h3>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoomStatusColor(room)}`}>
                    {getRoomStatusText(room)}
                  </span>
                </div>
                <div className="text-sm text-gray-600">
                  <p>Occupants: {room.student_count}</p>
                  {room.students && (
                    <p className="truncate mt-1">{room.students}</p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Unassigned Students */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Unassigned Students</h2>
          <p className="text-sm text-gray-600">Students without room assignments</p>
        </div>
        
        {getUnassignedStudents().length === 0 ? (
          <div className="p-8 text-center">
            <CheckCircle className="h-12 w-12 text-green-400 mx-auto mb-4" />
            <p className="text-gray-600">All students have been assigned rooms!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {getUnassignedStudents().map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {student.first_name} {student.last_name}
                        </div>
                        <div className="text-sm text-gray-500">{student.student_number}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {student.phone_number || 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        student.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {student.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleAssignRoom(student)}
                        className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                      >
                        <MapPin className="h-4 w-4 mr-1" />
                        Assign Room
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {/* Assigned Students */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Assigned Students</h2>
          <p className="text-sm text-gray-600">Students with room assignments</p>
        </div>
        
        {getAssignedStudents().length === 0 ? (
          <div className="p-8 text-center">
            <AlertCircle className="h-12 w-12 text-yellow-400 mx-auto mb-4" />
            <p className="text-gray-600">No students have been assigned rooms yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Room</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {getAssignedStudents().map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {student.first_name} {student.last_name}
                        </div>
                        <div className="text-sm text-gray-500">{student.student_number}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">
                        {student.room_number}
                      </div>
                      {student.floor_number && (
                        <div className="text-sm text-gray-500">Floor {student.floor_number}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {student.phone_number || 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleAssignRoom(student)}
                        className="inline-flex items-center px-3 py-1 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Change Room
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {/* Room Assignment Modal */}
      {showAssignmentModal && selectedStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl max-w-md w-full p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Assign Room</h2>
              <button
                onClick={() => setShowAssignmentModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Student Information</h3>
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-sm text-gray-900">
                  <strong>{selectedStudent.first_name} {selectedStudent.last_name}</strong>
                </p>
                <p className="text-sm text-gray-600">{selectedStudent.student_number}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Room Number</label>
                <input
                  type="text"
                  value={assignmentForm.room_number}
                  onChange={(e) => setAssignmentForm({...assignmentForm, room_number: e.target.value})}
                  placeholder="e.g., A101"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Floor Number</label>
                <input
                  type="number"
                  value={assignmentForm.floor_number}
                  onChange={(e) => setAssignmentForm({...assignmentForm, floor_number: e.target.value})}
                  placeholder="e.g., 1"
                  min="1"
                  max="100"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end space-x-3">
              <button
                onClick={() => setShowAssignmentModal(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleRoomAssignment}
                disabled={isAssigning || !assignmentForm.room_number}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {isAssigning ? 'Assigning...' : 'Assign Room'}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Room Details Modal */}
      {showRoomDetailsModal && selectedRoom && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Room {selectedRoom.room_number} Details</h2>
                <button
                  onClick={() => setShowRoomDetailsModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Room Information</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Room Number</label>
                      <p className="text-sm text-gray-900">{selectedRoom.room_number}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Current Occupancy</label>
                      <p className="text-sm text-gray-900">{selectedRoom.student_count} student(s)</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Status</label>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoomStatusColor(selectedRoom)}`}>
                        {getRoomStatusText(selectedRoom)}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Occupants</h3>
                  {selectedRoom.students ? (
                    <div className="space-y-2">
                      {selectedRoom.students.split(', ').map((studentName, index) => (
                        <div key={index} className="flex items-center space-x-2 text-sm text-gray-700">
                          <User className="h-4 w-4 text-gray-400" />
                          <span>{studentName}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No students currently assigned</p>
                  )}
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setShowRoomDetailsModal(false)}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default RoomAssignment;
