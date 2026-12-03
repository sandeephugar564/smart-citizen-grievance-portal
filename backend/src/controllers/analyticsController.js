import prisma from '../config/db.js';
import { VALID_CATEGORIES } from '../utils/validators.js';

export const getDashboardAnalytics = async (req, res, next) => {
  try {
    const [
      totalComplaints,
      submittedCount,
      verifiedCount,
      assignedCount,
      inProgressCount,
      resolvedCount,
      rejectedCount,
      totalCitizens,
      totalOfficers,
      totalDepartments,
      recentActivity,
      categoryGroupData,
      departmentsData,
    ] = await Promise.all([
      prisma.complaint.count(),
      prisma.complaint.count({ where: { status: 'SUBMITTED' } }),
      prisma.complaint.count({ where: { status: 'VERIFIED' } }),
      prisma.complaint.count({ where: { status: 'ASSIGNED' } }),
      prisma.complaint.count({ where: { status: 'IN_PROGRESS' } }),
      prisma.complaint.count({ where: { status: 'RESOLVED' } }),
      prisma.complaint.count({ where: { status: 'REJECTED' } }),
      prisma.user.count({ where: { role: 'CITIZEN' } }),
      prisma.user.count({ where: { role: 'OFFICER' } }),
      prisma.department.count({ where: { isActive: true } }),
      prisma.statusHistory.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: {
          complaint: {
            select: { trackingId: true, title: true, category: true },
          },
        },
      }),
      prisma.complaint.groupBy({
        by: ['category'],
        _count: { _all: true },
      }),
      prisma.department.findMany({
        where: { isActive: true },
        select: {
          id: true,
          name: true,
          code: true,
          _count: {
            select: {
              complaints: true,
              officers: true,
            },
          },
        },
      }),
    ]);

    // Build complete category map so even 0-count categories are present
    const categoryMap = {};
    VALID_CATEGORIES.forEach((cat) => {
      categoryMap[cat] = 0;
    });
    categoryGroupData.forEach((item) => {
      categoryMap[item.category] = item._count._all;
    });

    const categoryStats = Object.keys(categoryMap).map((cat) => ({
      category: cat,
      count: categoryMap[cat],
    }));

    const statusStats = [
      { status: 'SUBMITTED', label: 'Submitted', count: submittedCount, color: '#f59e0b' },
      { status: 'VERIFIED', label: 'Verified', count: verifiedCount, color: '#3b82f6' },
      { status: 'ASSIGNED', label: 'Assigned', count: assignedCount, color: '#8b5cf6' },
      { status: 'IN_PROGRESS', label: 'In Progress', count: inProgressCount, color: '#06b6d4' },
      { status: 'RESOLVED', label: 'Resolved', count: resolvedCount, color: '#10b981' },
      { status: 'REJECTED', label: 'Rejected', count: rejectedCount, color: '#ef4444' },
    ];

    // Calculate resolution rate
    const closedCount = resolvedCount + rejectedCount;
    const resolutionRate = totalComplaints > 0 ? Math.round((resolvedCount / totalComplaints) * 100) : 0;

    return res.status(200).json({
      success: true,
      metrics: {
        total: totalComplaints,
        submitted: submittedCount,
        verified: verifiedCount,
        assigned: assignedCount,
        inProgress: inProgressCount,
        resolved: resolvedCount,
        rejected: rejectedCount,
        pendingReview: submittedCount,
        activeWork: assignedCount + inProgressCount,
        resolutionRate,
        citizens: totalCitizens,
        officers: totalOfficers,
        departments: totalDepartments,
      },
      statusStats,
      categoryStats,
      departments: departmentsData.map((d) => ({
        id: d.id,
        name: d.name,
        code: d.code,
        complaintsCount: d._count.complaints,
        officersCount: d._count.officers,
      })),
      recentActivity: recentActivity.map((a) => ({
        id: a.id,
        trackingId: a.complaint?.trackingId,
        title: a.complaint?.title,
        category: a.complaint?.category,
        toStatus: a.toStatus,
        actorName: a.actorName,
        actorRole: a.actorRole,
        remarks: a.remarks,
        timestamp: a.createdAt,
      })),
    });
  } catch (error) {
    next(error);
  }
};
