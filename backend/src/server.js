import app from './app.js';
import prisma from './config/db.js';
import { seedDatabase } from '../prisma/seed.js';

const PORT = process.env.PORT || 5000;

async function ensureDatabaseSeeded() {
  try {
    const userCount = await prisma.user.count();
    if (userCount === 0) {
      console.log('Empty database detected — auto-seeding demo data...');
      await seedDatabase(prisma, { reset: false });
    }
  } catch (error) {
    console.error('Database initialization check failed:', error);
  }
}

ensureDatabaseSeeded().finally(() => {
  app.listen(PORT, () => {
    console.log(`=================================================`);
    console.log(`🚀 SCGS Server running on port ${PORT}`);
    console.log(`📡 Health Check: http://localhost:${PORT}/api/health`);
    console.log(`📁 Uploads served at http://localhost:${PORT}/uploads`);
    console.log(`=================================================`);
  });
});
