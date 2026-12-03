import express from 'express';
import prisma from '../config/db.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const departments = await prisma.department.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        code: true,
        description: true,
      },
      orderBy: { name: 'asc' },
    });

    return res.status(200).json({ success: true, departments });
  } catch (error) {
    next(error);
  }
});

export default router;
