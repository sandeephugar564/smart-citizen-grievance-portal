import bcrypt from 'bcryptjs';
import prisma from '../config/db.js';
import { validateEmail } from '../utils/validators.js';

// ================= COMPLAINTS MANAGEMENT =================

export const getAllComplaints = async (req, res, next) => {
  try {
    const { status, category, departmentId, search } = req.query;

    const where = {};

    if (status && status !== 'ALL') {
      where.status = status;
    }

    if (category && category !== 'ALL') {
      where.category = category;
    }

    if (departmentId && departmentId !== 'ALL') {
      where.departmentId = departmentId;
    }

    if (search && search.trim() !== '') {
      where.OR = [
        { title: { contains: search.trim() } },
        { trackingId: { contains: search.trim() } },
        { description: { contains: search.trim() } },
        { citizen: { name: { contains: search.trim() } } },
      ];
    }

    const complaints = await prisma.complaint.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        citizen: {
          select: { id: true, name: true, email: true, phone: true },
        },
        department: true,
        assignedOfficer: {
          select: { id: true, name: true, email: true },
        },
        images: true,
        statusHistory: {
          orderBy: { createdAt: 'desc' },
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

export const verifyComplaint = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { remarks } = req.body;

    const complaint = await prisma.complaint.findUnique({
      where: { id },
    });

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }

    if (complaint.status !== 'SUBMITTED') {
      return res.status(400).json({
        success: false,
        message: `Only complaints in 'SUBMITTED' status can be verified. Current status: '${complaint.status}'.`,
      });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.complaint.update({
        where: { id },
        data: { status: 'VERIFIED' },
      });

      await tx.statusHistory.create({
        data: {
          complaintId: id,
          fromStatus: complaint.status,
          toStatus: 'VERIFIED',
          actorId: req.user.id,
          actorName: req.user.name,
          actorRole: 'ADMIN',
          remarks: remarks?.trim() || 'Complaint verified by administrator and cleared for assignment.',
        },
      });

      return result;
    });

    return res.status(200).json({
      success: true,
      message: 'Complaint verified successfully.',
      complaint: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const rejectComplaint = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    if (!rejectionReason || rejectionReason.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'A rejection reason is mandatory when rejecting a grievance.',
      });
    }

    const complaint = await prisma.complaint.findUnique({
      where: { id },
    });

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }

    if (complaint.status === 'RESOLVED' || complaint.status === 'REJECTED') {
      return res.status(400).json({
        success: false,
        message: `Complaint is already in a terminal state (${complaint.status}).`,
      });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.complaint.update({
        where: { id },
        data: {
          status: 'REJECTED',
          rejectionReason: rejectionReason.trim(),
        },
      });

      await tx.statusHistory.create({
        data: {
          complaintId: id,
          fromStatus: complaint.status,
          toStatus: 'REJECTED',
          actorId: req.user.id,
          actorName: req.user.name,
          actorRole: 'ADMIN',
          remarks: rejectionReason.trim(),
        },
      });

      return result;
    });

    return res.status(200).json({
      success: true,
      message: 'Complaint marked as rejected.',
      complaint: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const assignComplaint = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { departmentId, officerId, remarks } = req.body;

    if (!departmentId) {
      return res.status(400).json({
        success: false,
        message: 'Department selection is required to assign this grievance.',
      });
    }

    const complaint = await prisma.complaint.findUnique({
      where: { id },
    });

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }

    const department = await prisma.department.findUnique({
      where: { id: departmentId },
    });

    if (!department || !department.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Selected department does not exist or is inactive.',
      });
    }

    let assignedOfficer = null;
    if (officerId) {
      assignedOfficer = await prisma.user.findFirst({
        where: {
          id: officerId,
          role: 'OFFICER',
          departmentId: departmentId,
          isActive: true,
        },
      });
      if (!assignedOfficer) {
        return res.status(400).json({
          success: false,
          message: 'Selected officer does not belong to this department or is inactive.',
        });
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.complaint.update({
        where: { id },
        data: {
          status: 'ASSIGNED',
          departmentId,
          assignedOfficerId: assignedOfficer ? assignedOfficer.id : null,
        },
        include: {
          department: true,
          assignedOfficer: true,
        },
      });

      const logRemarks = remarks?.trim() || 
        (assignedOfficer 
          ? `Assigned to ${department.name} (Officer: ${assignedOfficer.name}).`
          : `Assigned to ${department.name}.`);

      await tx.statusHistory.create({
        data: {
          complaintId: id,
          fromStatus: complaint.status,
          toStatus: 'ASSIGNED',
          actorId: req.user.id,
          actorName: req.user.name,
          actorRole: 'ADMIN',
          remarks: logRemarks,
        },
      });

      return result;
    });

    return res.status(200).json({
      success: true,
      message: `Complaint assigned to ${department.name}.`,
      complaint: updated,
    });
  } catch (error) {
    next(error);
  }
};

// ================= DEPARTMENTS MANAGEMENT =================

export const getDepartments = async (req, res, next) => {
  try {
    const departments = await prisma.department.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: {
            officers: true,
            complaints: true,
          },
        },
        officers: {
          where: { isActive: true },
          select: { id: true, name: true, email: true, phone: true },
        },
      },
    });

    return res.status(200).json({ success: true, departments });
  } catch (error) {
    next(error);
  }
};

export const createDepartment = async (req, res, next) => {
  try {
    const { name, code, description } = req.body;

    if (!name || !code) {
      return res.status(400).json({
        success: false,
        message: 'Department name and unique code are required.',
      });
    }

    const formattedCode = code.toUpperCase().trim();
    const existing = await prisma.department.findFirst({
      where: {
        OR: [
          { name: { equals: name.trim() } },
          { code: { equals: formattedCode } },
        ],
      },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A department with this name or code already exists.',
      });
    }

    const department = await prisma.department.create({
      data: {
        name: name.trim(),
        code: formattedCode,
        description: description ? description.trim() : null,
        isActive: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Department created successfully.',
      department,
    });
  } catch (error) {
    next(error);
  }
};

export const updateDepartment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, code, description, isActive } = req.body;

    const department = await prisma.department.findUnique({
      where: { id },
    });

    if (!department) {
      return res.status(404).json({ success: false, message: 'Department not found.' });
    }

    const updated = await prisma.department.update({
      where: { id },
      data: {
        name: name !== undefined ? name.trim() : department.name,
        code: code !== undefined ? code.toUpperCase().trim() : department.code,
        description: description !== undefined ? description.trim() : department.description,
        isActive: isActive !== undefined ? Boolean(isActive) : department.isActive,
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Department updated successfully.',
      department: updated,
    });
  } catch (error) {
    next(error);
  }
};

// ================= OFFICERS MANAGEMENT =================

export const getOfficers = async (req, res, next) => {
  try {
    const officers = await prisma.user.findMany({
      where: { role: 'OFFICER' },
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
        departmentId: true,
        department: {
          select: { id: true, name: true, code: true },
        },
        _count: {
          select: { assignedComplaints: true },
        },
      },
    });

    return res.status(200).json({ success: true, officers });
  } catch (error) {
    next(error);
  }
};

export const createOfficer = async (req, res, next) => {
  try {
    const { name, email, password, departmentId, phone } = req.body;

    if (!name || !email || !password || !departmentId) {
      return res.status(400).json({
        success: false,
        message: 'Officer name, email, password, and assigned department are required.',
      });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ success: false, message: 'Invalid email address.' });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const department = await prisma.department.findUnique({
      where: { id: departmentId },
    });

    if (!department) {
      return res.status(404).json({ success: false, message: 'Assigned department does not exist.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const officer = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        passwordHash,
        role: 'OFFICER',
        departmentId,
        phone: phone ? phone.trim() : null,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        isActive: true,
        department: true,
        createdAt: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Department officer created successfully.',
      officer,
    });
  } catch (error) {
    next(error);
  }
};

export const updateOfficer = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, departmentId, phone, isActive, password } = req.body;

    const officer = await prisma.user.findUnique({
      where: { id },
    });

    if (!officer || officer.role !== 'OFFICER') {
      return res.status(404).json({ success: false, message: 'Officer not found.' });
    }

    const updateData = {};
    if (name) updateData.name = name.trim();
    if (departmentId) updateData.departmentId = departmentId;
    if (phone !== undefined) updateData.phone = phone ? phone.trim() : null;
    if (isActive !== undefined) updateData.isActive = Boolean(isActive);
    if (password && password.length >= 6) {
      updateData.passwordHash = await bcrypt.hash(password, 10);
    }

    const updated = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        isActive: true,
        department: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Officer profile updated successfully.',
      officer: updated,
    });
  } catch (error) {
    next(error);
  }
};
