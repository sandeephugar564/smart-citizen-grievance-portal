import prisma from '../config/db.js';
import { generateTrackingId } from '../utils/idGenerator.js';
import { VALID_CATEGORIES } from '../utils/validators.js';

export const createComplaint = async (req, res, next) => {
  try {
    const { title, category, description, latitude, longitude, address } = req.body;

    if (!title || !category || !description || latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Title, category, description, latitude, and longitude are all required.',
      });
    }

    const formattedCategory = category.toUpperCase().trim();
    if (!VALID_CATEGORIES.includes(formattedCategory)) {
      return res.status(400).json({
        success: false,
        message: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}`,
      });
    }

    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);

    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({
        success: false,
        message: 'Invalid GPS coordinates provided.',
      });
    }

    const trackingId = await generateTrackingId();

    // Map uploaded files
    const imagesData = (req.files || []).map((file) => ({
      imageUrl: `/uploads/${file.filename}`,
      filename: file.filename,
      mimeType: file.mimetype,
      size: file.size,
    }));

    const complaint = await prisma.$transaction(async (tx) => {
      const newComplaint = await tx.complaint.create({
        data: {
          trackingId,
          title: title.trim(),
          category: formattedCategory,
          description: description.trim(),
          latitude: lat,
          longitude: lng,
          address: address ? address.trim() : null,
          status: 'SUBMITTED',
          citizenId: req.user.id,
          images: {
            create: imagesData,
          },
        },
        include: {
          images: true,
          citizen: {
            select: { id: true, name: true, email: true, phone: true },
          },
        },
      });

      // Initial StatusHistory log
      await tx.statusHistory.create({
        data: {
          complaintId: newComplaint.id,
          fromStatus: null,
          toStatus: 'SUBMITTED',
          actorId: req.user.id,
          actorName: req.user.name,
          actorRole: req.user.role,
          remarks: 'Grievance submitted by citizen with location coordinates.',
        },
      });

      return newComplaint;
    });

    return res.status(201).json({
      success: true,
      message: 'Grievance submitted successfully!',
      complaint,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyComplaints = async (req, res, next) => {
  try {
    const { status, category, search } = req.query;

    const where = {
      citizenId: req.user.id,
    };

    if (status && status !== 'ALL') {
      where.status = status;
    }

    if (category && category !== 'ALL') {
      where.category = category;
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
        department: {
          select: { id: true, name: true, code: true },
        },
        images: true,
        statusHistory: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    return res.status(200).json({
      success: true,
      count: complaints.length,
      complaints,
    });
  } catch (error) {
    next(error);
  }
};

export const getPublicComplaint = async (req, res, next) => {
  try {
    const { trackingId } = req.params;

    if (!trackingId) {
      return res.status(400).json({ success: false, message: 'Complaint ID is required.' });
    }

    const complaint = await prisma.complaint.findUnique({
      where: { trackingId: trackingId.trim() },
      include: {
        images: true,
        department: {
          select: { id: true, name: true, code: true, description: true },
        },
        statusHistory: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: `No complaint found with ID '${trackingId}'. Please verify the ID format (e.g. SCGS-2026-000101).`,
      });
    }

    return res.status(200).json({
      success: true,
      complaint: {
        id: complaint.id,
        trackingId: complaint.trackingId,
        title: complaint.title,
        category: complaint.category,
        description: complaint.description,
        latitude: complaint.latitude,
        longitude: complaint.longitude,
        address: complaint.address,
        status: complaint.status,
        createdAt: complaint.createdAt,
        updatedAt: complaint.updatedAt,
        department: complaint.department,
        rejectionReason: complaint.rejectionReason,
        resolutionDetails: complaint.resolutionDetails,
        resolvedPhotoUrl: complaint.resolvedPhotoUrl,
        resolvedAt: complaint.resolvedAt,
        images: complaint.images,
        timeline: complaint.statusHistory.map((h) => ({
          id: h.id,
          fromStatus: h.fromStatus,
          toStatus: h.toStatus,
          actorName: h.actorName,
          actorRole: h.actorRole,
          remarks: h.remarks,
          photoUrl: h.photoUrl,
          timestamp: h.createdAt,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getComplaintById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const complaint = await prisma.complaint.findUnique({
      where: { id },
      include: {
        citizen: {
          select: { id: true, name: true, email: true, phone: true },
        },
        department: true,
        assignedOfficer: {
          select: { id: true, name: true, email: true, phone: true },
        },
        images: true,
        statusHistory: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }

    // RBAC check: citizens can only view their own complaints
    if (req.user.role === 'CITIZEN' && complaint.citizenId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    // Officers can only view complaints for their department
    if (req.user.role === 'OFFICER' && complaint.departmentId !== req.user.departmentId) {
      return res.status(403).json({ success: false, message: 'Access denied: not assigned to your department.' });
    }

    return res.status(200).json({
      success: true,
      complaint,
    });
  } catch (error) {
    next(error);
  }
};
