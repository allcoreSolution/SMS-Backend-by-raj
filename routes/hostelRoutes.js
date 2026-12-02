const express = require('express');
const router = express.Router();
const { protect, authorizePermission } = require('../middleware/authMiddleware');
const {
  getHostelDashboardStats,
  getHostels,
  createHostel,
  updateHostel,
  deleteHostel,
  getRoomTypes,
  createRoomType,
  updateRoomType,
  deleteRoomType,
  getRooms,
  addRoom,
  updateRoom,
  deleteRoom,
  getAllocations,
  allocateBed,
  deallocateBed,
  deleteAllocation
} = require('../controllers/hostelController');

router.use(protect);

// 1. Dashboard Stats
router.get('/stats', authorizePermission('hostel', 'view'), getHostelDashboardStats);

// 2. Room Types CRUD
router.get('/room-types', authorizePermission('hostel', 'view'), getRoomTypes);
router.post('/room-types', authorizePermission('hostel.rooms', 'create'), createRoomType);
router.put('/room-types/:id', authorizePermission('hostel.rooms', 'edit'), updateRoomType);
router.delete('/room-types/:id', authorizePermission('hostel.rooms', 'delete'), deleteRoomType);

// 3. Rooms CRUD
router.get('/rooms', authorizePermission('hostel', 'view'), getRooms);
router.post('/rooms', authorizePermission('hostel.rooms', 'create'), addRoom);
router.put('/rooms/:id', authorizePermission('hostel.rooms', 'edit'), updateRoom);
router.delete('/rooms/:id', authorizePermission('hostel.rooms', 'delete'), deleteRoom);

// 4. Student Allocations
router.get('/allocations', authorizePermission('hostel', 'view'), getAllocations);
router.post('/allocate', authorizePermission('hostel.allocation', 'create'), allocateBed);
router.post('/deallocate', authorizePermission('hostel.allocation', 'edit'), deallocateBed);
router.delete('/allocations/:id', authorizePermission('hostel.allocation', 'delete'), deleteAllocation);

// 5. Hostel Buildings CRUD
router.get('/', authorizePermission('hostel', 'view'), getHostels);
router.post('/', authorizePermission('hostel.rooms', 'create'), createHostel);
router.put('/:id', authorizePermission('hostel.rooms', 'edit'), updateHostel);
router.delete('/:id', authorizePermission('hostel.rooms', 'delete'), deleteHostel);

module.exports = router;
