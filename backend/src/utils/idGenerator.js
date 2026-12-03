import prisma from '../config/db.js';

/**
 * Generates unique complaint ID in format: SCGS-YYYY-NNNNNN (e.g., SCGS-2026-000123)
 * @returns {Promise<string>}
 */
export async function generateTrackingId() {
  const currentYear = new Date().getFullYear();
  const prefix = `SCGS-${currentYear}-`;

  // Find the highest sequence number for the current year
  const lastComplaint = await prisma.complaint.findFirst({
    where: {
      trackingId: {
        startsWith: prefix,
      },
    },
    orderBy: {
      trackingId: 'desc',
    },
    select: {
      trackingId: true,
    },
  });

  let nextSequence = 1;
  if (lastComplaint && lastComplaint.trackingId) {
    const parts = lastComplaint.trackingId.split('-');
    if (parts.length === 3) {
      const parsedNum = parseInt(parts[2], 10);
      if (!isNaN(parsedNum)) {
        nextSequence = parsedNum + 1;
      }
    }
  }

  const paddedSequence = String(nextSequence).padStart(6, '0');
  const trackingId = `${prefix}${paddedSequence}`;

  // Double check uniqueness just in case
  const exists = await prisma.complaint.findUnique({
    where: { trackingId },
  });

  if (exists) {
    // If collides, append a randomized offset
    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    return `${prefix}${randomSuffix}`;
  }

  return trackingId;
}
