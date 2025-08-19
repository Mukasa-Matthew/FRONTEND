import api from './api';

const roomsAPI = {
  // Room Types
  getRoomTypes: () => api.get('/rooms/types').then(res => res.data),
  createRoomType: (data) => api.post('/rooms/types', data).then(res => res.data),
  updateRoomType: (id, data) => api.put(`/rooms/types/${id}`, data).then(res => res.data),
  deleteRoomType: (id) => api.delete(`/rooms/types/${id}`).then(res => res.data),

  // Rooms
  getRooms: () => api.get('/rooms').then(res => res.data),
  createRoom: (data) => api.post('/rooms', data).then(res => res.data),
  updateRoom: (id, data) => api.put(`/rooms/${id}`, data).then(res => res.data),
  deleteRoom: (id) => api.delete(`/rooms/${id}`).then(res => res.data),

  // Currencies
  getCurrencies: () => api.get('/rooms/currencies').then(res => res.data),

  // Statistics
  getRoomStats: () => api.get('/rooms/stats').then(res => res.data),
};

export default roomsAPI;

