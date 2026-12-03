import express from 'express';
import {
  getAllComplaints,
  verifyComplaint,
  rejectComplaint,
  assignComplaint,
  getDepartments,
  createDepartment,
  updateDepartment,
  getOfficers,
  createOfficer,
  updateOfficer,
} from '../controllers/adminController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/roleMiddleware.js';

const router = express.Router();

// Enforce Admin role for all admin routes
router.use(authenticate, authorizeRoles('ADMIN'));

// Complaints operations
router.get('/complaints', getAllComplaints);
router.patch('/complaints/:id/verify', verifyComplaint);
router.patch('/complaints/:id/reject', rejectComplaint);
router.patch('/complaints/:id/assign', assignComplaint);

// Departments operations
router.get('/departments', getDepartments);
router.post('/departments', createDepartment);
router.put('/departments/:id', updateDepartment);

// Officers operations
router.get('/officers', getOfficers);
router.post('/officers', createOfficer);
router.put('/officers/:id', updateOfficer);

export default router;
