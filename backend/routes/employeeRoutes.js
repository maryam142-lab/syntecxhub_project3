const express = require('express');
const {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  uploadEmployeePhoto,
  deleteEmployee,
  getDashboardAnalytics,
  exportEmployeesCsv,
} = require('../controllers/employeeController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { uploadEmployeePhoto: uploadPhoto } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', authorizeRoles('admin', 'manager', 'hr'), getEmployees);
router.get('/analytics/dashboard', authorizeRoles('admin', 'manager', 'hr'), getDashboardAnalytics);
router.get('/export/csv', authorizeRoles('admin', 'hr'), exportEmployeesCsv);
router.get('/:id', authorizeRoles('admin', 'manager', 'hr'), getEmployeeById);
router.post('/', authorizeRoles('admin', 'hr'), uploadPhoto.single('profilePhoto'), createEmployee);
router.put('/:id', authorizeRoles('admin', 'hr'), uploadPhoto.single('profilePhoto'), updateEmployee);
router.put('/:id/photo', authorizeRoles('admin', 'hr'), uploadPhoto.single('profilePhoto'), uploadEmployeePhoto);
router.delete('/:id', authorizeRoles('admin'), deleteEmployee);

module.exports = router;
