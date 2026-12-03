import express from 'express';
import {
  createComplaint,
  getMyComplaints,
  getPublicComplaint,
  getComplaintById,
} from '../controllers/complaintController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/roleMiddleware.js';
import { upload } from '../config/multer.js';

const router = express.Router();

// Public complaint tracking by tracking ID
router.get('/track/:trackingId', getPublicComplaint);

// Citizen complaints
router.post('/', authenticate, authorizeRoles('CITIZEN'), upload.array('images', 3), createComplaint);
router.get('/my', authenticate, authorizeRoles('CITIZEN'), getMyComplaints);

// Detail view (authenticated)
router.get('/:id', authenticate, getComplaintById);

export default router;
