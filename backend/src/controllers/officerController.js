import prisma from '../config/db.js';

export const getOfficerComplaints = async (req, res, next) => {
  try {
    const { departmentId } = req.user;

    if (!departmentId) {
      return res.status(400).json({
        success: false,
        message: 'Your officer account is not linked to any department.',
      });
    }

    const { status, search } = req.query;

    const where = {
      departmentId,
    };

    if (status && status !== 'ALL') {
      where.status = status;
    }

    if (search && search.trim() !== '') {
      where.OR = [
        { title: { contains: search.trim() } },
        { trackingId: { contains: search.trim() } },
        { description: { contains: search.trim() } },
      ];
    }

    const complaints = await prisma.complaint.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        citizen: {
          select: { id: true, name: true, phone: true },
        },
        images: true,
        department: true,
        statusHistory: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    return res.status(200).json({
      success: true,
      departmentId,
      departmentName: req.user.departmentName,
      count: complaints.length,
      complaints,
    });
  } catch (error) {
    next(error);
  }
};

export const updateComplaintStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { toStatus, remarks, resolutionDetails } = req.body;
    const { departmentId } = req.user;

    if (!toStatus) {
      return res.status(400).json({ success: false, message: 'Target status (toStatus) is required.' });
    }

    const complaint = await prisma.complaint.findUnique({
      where: { id },
      include: { department: true },
    });

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }

    // Verify department scope
    if (complaint.departmentId !== departmentId) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: This grievance is assigned to another municipal department.',
      });
    }

    const allowedTransitions = {
      ASSIGNED: ['IN_PROGRESS'],
      IN_PROGRESS: ['RESOLVED'],
    };

    const validNext = allowedTransitions[complaint.status] || [];
    if (!validNext.includes(toStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${complaint.status}' to '${toStatus}'. Allowed transitions: [${validNext.join(', ')}].`,
      });
    }

    const updateData = {
      status: toStatus,
      assignedOfficerId: req.user.id,
    };

    let resolvedPhotoPath = null;
    if (req.file) {
      resolvedPhotoPath = `/uploads/${req.file.filename}`;
    }

    if (toStatus === 'RESOLVED') {
      if (!resolutionDetails || resolutionDetails.trim() === '') {
        return res.status(400).json({
          success: false,
          message: 'Resolution details / summary of work completed is required when marking a complaint as Resolved.',
        });
      }
      updateData.resolutionDetails = resolutionDetails.trim();
      updateData.resolvedAt = new Date();
      if (resolvedPhotoPath) {
        updateData.resolvedPhotoUrl = resolvedPhotoPath;
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.complaint.update({
        where: { id },
        data: updateData,
      });

      await tx.statusHistory.create({
        data: {
          complaintId: id,
          fromStatus: complaint.status,
          toStatus,
          actorId: req.user.id,
          actorName: req.user.name,
          actorRole: 'OFFICER',
          remarks: remarks?.trim() || resolutionDetails?.trim() || `Status updated to ${toStatus} by ${req.user.name}.`,
          photoUrl: resolvedPhotoPath,
        },
      });

      return result;
    });

    return res.status(200).json({
      success: true,
      message: `Complaint status updated to ${toStatus}.`,
      complaint: updated,
    });
  } catch (error) {
    next(error);
  }
};
