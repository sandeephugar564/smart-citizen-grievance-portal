import express from 'express';
import { getOfficerComplaints, updateComplaintStatus } from '../controllers/officerController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/roleMiddleware.js';
import { singleUpload } from '../config/multer.js';

const router = express.Router();

router.use(authenticate, authorizeRoles('OFFICER'));

router.get('/complaints', getOfficerComplaints);
router.patch('/complaints/:id/status', singleUpload.single('photo'), updateComplaintStatus);

export default router;
