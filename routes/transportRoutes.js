const express = require('express');
const router = express.Router();
const { 
  getStats,
  addVehicle, getVehicles, updateVehicle, deleteVehicle, 
  addRoute, getRoutes, updateRoute, deleteRoute,
  getDrivers, addDriver, updateDriver, deleteDriver,
  getBoardingRegister, recordBoarding,
  getLiveTracking,
  updateVehicleGPS,
  getDriverAssignedData,
  getDriverTrips,
  startTrip,
  endTrip,
  recordStudentBoarding,
  submitInspection,
  reportIncident,
  getIncidents,
  getInspections,
  getTripHistory
} = require('../controllers/transportController');
const { protect, authorizePermission, authorizeDriver } = require('../middleware/authMiddleware');

router.use(protect);

// Stats & Overview
router.get('/stats', authorizePermission('transport', 'view'), getStats);

// Vehicles (GET readable by authenticated transport/student users; mutations restricted)
router.get('/vehicles', getVehicles);
router.post('/vehicles', authorizePermission('transport.vehicles', 'create'), addVehicle);
router.put('/vehicles/:id', authorizePermission('transport.vehicles', 'edit'), updateVehicle);
router.delete('/vehicles/:id', authorizePermission('transport.vehicles', 'delete'), deleteVehicle);
router.put('/vehicles/:id/gps', authorizeDriver, updateVehicleGPS);

// Routes
router.get('/routes', getRoutes);
router.post('/routes', authorizePermission('transport.routes', 'create'), addRoute);
router.put('/routes/:id', authorizePermission('transport.routes', 'edit'), updateRoute);
router.delete('/routes/:id', authorizePermission('transport.routes', 'delete'), deleteRoute);

// Drivers
router.get('/drivers', authorizePermission('transport', 'view'), getDrivers);
router.post('/drivers', authorizePermission('transport.drivers', 'create'), addDriver);
router.put('/drivers/:id', authorizePermission('transport.drivers', 'edit'), updateDriver);
router.delete('/drivers/:id', authorizePermission('transport.drivers', 'delete'), deleteDriver);

// Boarding Register
router.get('/boarding', authorizePermission('transport', 'view'), getBoardingRegister);
router.post('/boarding', authorizePermission('transport.assign', 'edit'), recordBoarding);

// Live GPS Tracking & Real Ping
router.get('/live-tracking', getLiveTracking);
router.post('/gps-ping', authorizeDriver, updateVehicleGPS);

// Driver Mobile App Dedicated Endpoints (Preserved strictly for Driver Panel)
router.get('/driver/assigned', authorizeDriver, getDriverAssignedData);
router.get('/driver/trips', authorizeDriver, getDriverTrips);
router.post('/driver/trip/start', authorizeDriver, startTrip);
router.post('/driver/trip/end', authorizeDriver, endTrip);
router.post('/driver/boarding', authorizeDriver, recordStudentBoarding);
router.post('/driver/inspection', authorizeDriver, submitInspection);
router.post('/driver/incident', authorizeDriver, reportIncident);
router.post('/driver/sos', authorizeDriver, reportIncident);
router.post('/driver/gps-ping', authorizeDriver, updateVehicleGPS);

// Admin Monitoring & Reports
router.get('/incidents', authorizePermission('transport', 'view'), getIncidents);
router.get('/inspections', authorizePermission('transport', 'view'), getInspections);
router.get('/trips/history', authorizePermission('transport', 'view'), getTripHistory);

module.exports = router;
