import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, 
  Search, 
  Edit, 
  X,
  CheckCircle,
  AlertCircle,
  Home,
  User,
  Users,
  DollarSign,
  Plus,
  RefreshCw,
  Eye,
  UserPlus,
  UserMinus,
  Building2,
  Clock,
  Settings
} from 'lucide-react';
import { clientAPI } from '../../services/api';
import toast from 'react-hot-toast';

const RoomManagement = () => {
  const [activeTab, setActiveTab] = useState('rooms');
  const [rooms, setRooms] = useState([]);
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  
  // Modal states
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [showRoomDetailsModal, setShowRoomDetailsModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [isAssigning, setIsAssigning] = useState(false);
  
  // Form data
  const [assignmentForm, setAssignmentForm] = useState({
    student_id: '',
    room_id: ''
  });

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Fetch rooms - using clientAPI instead of direct fetch
      const roomsResponse = await clientAPI.getRooms();
      
      if (roomsResponse.success) {
        setRooms(roomsResponse.rooms || roomsResponse.data || []);
      } else {
        console.error('Rooms API error:', roomsResponse);
        toast.error(roomsResponse.message || 'Failed to load rooms');
        setRooms([]);
      }

      // Fetch students using clientAPI
      const studentsResponse = await clientAPI.getStudents({ status: 'active' });
      if (studentsResponse.success) {
        setStudents(studentsResponse.students || []);
      } else {
        console.error('Students API error:', studentsResponse);
        toast.error(studentsResponse.message || 'Failed to load students');
        setStudents([]);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
      setRooms([]);
      setStudents([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearch = (e) => {
    e.preventDefault();
    // Search is handled by the filteredRooms computation
  };

  const handleAssignRoom = (student) => {
    setSelectedStudent(student);
    setAssignmentForm({
      student_id: student.id,
      room_id: ''
    });
    setShowAssignmentModal(true);
  };

  const handleUnassignRoom = async (student) => {
    try {
      const response = await clientAPI.unassignRoom({
        student_id: student.id
      });

      if (response.success) {
        toast.success('Student unassigned from room successfully');
        fetchData();
      } else {
        toast.error(response.message || 'Failed to unassign student');
      }
    } catch (error) {
      console.error('Unassign error:', error);
      toast.error('Failed to unassign student');
    }
  };

  const handleAssignmentSubmit = async (e) => {
    e.preventDefault();
    if (!assignmentForm.room_id) {
      toast.error('Please select a room');
      return;
    }

    try {
      setIsAssigning(true);
      const response = await clientAPI.assignRoom(assignmentForm);

      if (response.success) {
        toast.success('Student assigned to room successfully');
        setShowAssignmentModal(false);
        setAssignmentForm({ student_id: '', room_id: '' });
        fetchData();
      } else {
        toast.error(response.message || 'Failed to assign student to room');
      }
    } catch (error) {
      console.error('Assignment error:', error);
      toast.error('Failed to assign student to room');
    } finally {
      setIsAssigning(false);
    }
  };

  const viewRoomDetails = (room) => {
    setSelectedRoom(room);
    setShowRoomDetailsModal(true);
  };

  const getStatusColor = (status, isFull) => {
    if (isFull) return 'text-red-600 bg-red-100 border-red-200';
    switch (status) {
      case 'available': return 'text-emerald-600 bg-emerald-100 border-emerald-200';
      case 'occupied': return 'text-orange-600 bg-orange-100 border-orange-200';
      case 'maintenance': return 'text-red-600 bg-red-100 border-red-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getStatusIcon = (status, isFull) => {
    if (isFull) return <Users className="h-4 w-4" />;
    switch (status) {
      case 'available': return <CheckCircle className="h-4 w-4" />;
      case 'occupied': return <Clock className="h-4 w-4" />;
      case 'maintenance': return <AlertCircle className="h-4 w-4" />;
      default: return <Settings className="h-4 w-4" />;
    }
  };

  const filteredRooms = rooms.filter(room => {
    const matchesSearch = room.room_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         room.floor_number?.toString().includes(searchTerm);
    const matchesStatus = !statusFilter || room.status === statusFilter;
    const matchesType = !typeFilter || room.room_type_name === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  // Filter students who don't have a room assigned
  const availableStudents = students.filter(student => !student.room_id || student.room_id === '');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-4">
            <Building2 className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Room Management
          </h1>
          <p className="text-lg text-gray-600 mt-3 max-w-2xl mx-auto">
            Manage room assignments and monitor occupancy for your hostel
          </p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-soft-glow border border-white/20"
          >
            <div className="flex items-center space-x-4">
              <div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">Total Rooms</p>
                <p className="text-3xl font-bold text-gray-900">{rooms.length}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-soft-glow border border-white/20"
          >
            <div className="flex items-center space-x-4">
              <div className="h-12 w-12 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">Available</p>
                <p className="text-3xl font-bold text-gray-900">
                  {rooms.filter(r => r.status === 'available' && !r.is_full).length}
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-soft-glow border border-white/20"
          >
            <div className="flex items-center space-x-4">
              <div className="h-12 w-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                <Users className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">Occupied</p>
                <p className="text-3xl font-bold text-gray-900">
                  {rooms.filter(r => r.status === 'occupied' || r.is_full).length}
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-soft-glow border border-white/20"
          >
            <div className="flex items-center space-x-4">
              <div className="h-12 w-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                <User className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600 font-medium">Unassigned Students</p>
                <p className="text-3xl font-bold text-gray-900">{availableStudents.length}</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft-glow border border-white/20 overflow-hidden"
        >
          <div className="border-b border-gray-200/50">
            <nav className="flex space-x-8 px-6">
              <button
                onClick={() => setActiveTab('rooms')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                  activeTab === 'rooms'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <MapPin className="inline-block w-4 h-4 mr-2" />
                Rooms Overview
              </button>
              <button
                onClick={() => setActiveTab('students')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                  activeTab === 'students'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Users className="inline-block w-4 h-4 mr-2" />
                Student Management
              </button>
            </nav>
          </div>

          {/* Search and Filters */}
          <div className="p-6 border-b border-gray-200/50">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <form onSubmit={handleSearch} className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search rooms by number or floor..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </form>
              </div>
              
              <div className="flex gap-3">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">All Status</option>
                  <option value="available">Available</option>
                  <option value="occupied">Occupied</option>
                  <option value="maintenance">Maintenance</option>
                </select>
                
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">All Types</option>
                  <option value="Single">Single</option>
                  <option value="Double">Double</option>
                  <option value="Triple">Triple</option>
                </select>
                
                <button
                  onClick={fetchData}
                  className="inline-flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors duration-200"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Refresh</span>
                </button>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {activeTab === 'rooms' ? (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Rooms Overview</h2>
                
                {filteredRooms.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full mb-6">
                      <Building2 className="h-10 w-10 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No rooms found</h3>
                    <p className="text-gray-600">Try adjusting your search or filters</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredRooms.map((room, index) => (
                      <motion.div
                        key={room.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="bg-white rounded-2xl p-6 shadow-soft-glow border border-white/20 hover:shadow-large transition-all duration-200"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div className="h-12 w-12 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl flex items-center justify-center">
                            <MapPin className="h-6 w-6 text-blue-600" />
                          </div>
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(room.status, room.is_full)}`}>
                            {getStatusIcon(room.status, room.is_full)}
                            <span className="ml-2">
                              {room.is_full ? 'Full' : room.status}
                            </span>
                          </span>
                        </div>
                        
                        <div className="space-y-3">
                          <div>
                            <h3 className="text-xl font-bold text-gray-900">{room.room_number}</h3>
                            <p className="text-gray-500 flex items-center">
                              <Home className="h-4 w-4 mr-1" />
                              Floor {room.floor_number}
                            </p>
                          </div>
                          
                          <div className="space-y-2">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 border border-blue-200">
                              {room.room_type_name}
                            </span>
                            <div className="flex items-center space-x-2 text-gray-600">
                              <Users className="h-4 w-4" />
                              <span>{room.current_occupants || 0}/{room.capacity} occupied</span>
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <div className="flex items-center space-x-2">
                              <DollarSign className="h-4 w-4 text-emerald-600" />
                              <span className="font-semibold text-gray-900">
                                {room.price_per_person} {room.currency_symbol}
                              </span>
                              <span className="text-gray-500">per person</span>
                            </div>
                            <p className="text-sm text-gray-500">
                              Total: {room.total_price} {room.currency_symbol}
                            </p>
                          </div>
                        </div>
                        
                        <div className="mt-6 flex space-x-3">
                          <button
                            onClick={() => viewRoomDetails(room)}
                            className="flex-1 inline-flex items-center justify-center px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-600 rounded-xl font-medium transition-colors duration-200"
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Student Management</h2>
                
                {availableStudents.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-100 to-green-100 rounded-full mb-6">
                      <User className="h-10 w-10 text-green-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No unassigned students</h3>
                    <p className="text-gray-600">All students have been assigned to rooms</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {availableStudents.map((student, index) => (
                      <motion.div
                        key={student.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="bg-white rounded-2xl p-6 shadow-soft-glow border border-white/20 hover:shadow-large transition-all duration-200"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div className="h-12 w-12 bg-gradient-to-br from-green-100 to-green-600 rounded-xl flex items-center justify-center">
                            <User className="h-6 w-6 text-green-600" />
                          </div>
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 border border-green-200">
                            Unassigned
                          </span>
                        </div>
                        
                        <div className="space-y-3">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                              {student.first_name} {student.last_name}
                            </h3>
                            <p className="text-gray-500">#{student.student_number}</p>
                          </div>
                          
                          <div className="text-sm text-gray-600">
                            <p>Check-in: {student.check_in_date || 'Not set'}</p>
                            <p>Status: {student.status}</p>
                          </div>
                        </div>
                        
                        <div className="mt-6">
                          <button
                            onClick={() => handleAssignRoom(student)}
                            className="w-full inline-flex items-center justify-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors duration-200"
                          >
                            <UserPlus className="h-4 w-4 mr-2" />
                            Assign Room
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Assignment Modal */}
      <AnimatePresence>
        {showAssignmentModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Assign Student to Room</h3>
                  <p className="text-gray-600 mt-1">Assign {selectedStudent?.first_name} {selectedStudent?.last_name} to a room</p>
                </div>
                <button
                  onClick={() => setShowAssignmentModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl font-light"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleAssignmentSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Select Room *
                  </label>
                  <select
                    required
                    value={assignmentForm.room_id}
                    onChange={(e) => setAssignmentForm({ ...assignmentForm, room_id: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  >
                    <option value="">Select a room</option>
                    {rooms
                      .filter(room => room.status === 'available' && !room.is_full)
                      .map(room => (
                        <option key={room.id} value={room.id}>
                          {room.room_number} (Floor {room.floor_number}) - {room.room_type_name} - {room.available_spots} spots available
                        </option>
                      ))}
                  </select>
                </div>

                <div className="flex space-x-4 pt-6">
                  <button
                    type="button"
                    onClick={() => setShowAssignmentModal(false)}
                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isAssigning}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200 disabled:opacity-50"
                  >
                    {isAssigning ? 'Assigning...' : 'Assign Student'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Room Details Modal */}
      <AnimatePresence>
        {showRoomDetailsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Room Details</h3>
                  <p className="text-gray-600 mt-1">Detailed information about {selectedRoom?.room_number}</p>
                </div>
                <button
                  onClick={() => setShowRoomDetailsModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl font-light"
                >
                  ×
                </button>
              </div>

              {selectedRoom && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Room Number</label>
                      <p className="text-lg text-gray-900">{selectedRoom.room_number}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Floor</label>
                      <p className="text-lg text-gray-900">{selectedRoom.floor_number}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Type</label>
                      <p className="text-lg text-gray-900">{selectedRoom.room_type_name}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Capacity</label>
                      <p className="text-lg text-gray-900">{selectedRoom.capacity} person{selectedRoom.capacity > 1 ? 's' : ''}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Price per Person</label>
                      <p className="text-lg text-gray-900">{selectedRoom.price_per_person} {selectedRoom.currency_symbol}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Total Price</label>
                      <p className="text-lg text-gray-900">{selectedRoom.total_price} {selectedRoom.currency_symbol}</p>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Status</label>
                    <span className={`inline-flex items-center px-3 py-2 rounded-full text-sm font-medium border ${getStatusColor(selectedRoom.status, selectedRoom.is_full)}`}>
                      {getStatusIcon(selectedRoom.status, selectedRoom.is_full)}
                      <span className="ml-2">
                        {selectedRoom.is_full ? 'Full' : selectedRoom.status}
                      </span>
                    </span>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Occupancy</label>
                    <p className="text-lg text-gray-900">
                      {selectedRoom.current_occupants || 0} of {selectedRoom.capacity} spots occupied
                    </p>
                    <p className="text-sm text-gray-500">
                      {selectedRoom.available_spots} spots available
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-8">
                <button
                  onClick={() => setShowRoomDetailsModal(false)}
                  className="w-full px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-colors duration-200"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RoomManagement;