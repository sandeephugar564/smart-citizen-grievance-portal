import path from 'path';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';

const defaultPrisma = new PrismaClient();

export async function seedDatabase(prisma = defaultPrisma, { reset = true } = {}) {
  console.log('Seeding Smart Citizen Grievance System database...');

  if (reset) {
    // Clear existing records
    await prisma.statusHistory.deleteMany();
    await prisma.complaintImage.deleteMany();
    await prisma.complaint.deleteMany();
    await prisma.user.deleteMany();
    await prisma.department.deleteMany();
  }

  // Common password hashes
  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const officerPasswordHash = await bcrypt.hash('Officer@123', 10);
  const citizenPasswordHash = await bcrypt.hash('Citizen@123', 10);

  // 1. Create Admin
  const admin = await prisma.user.create({
    data: {
      name: 'Super Admin',
      email: 'admin@scgs.gov',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      phone: '+91 98765 00001',
      dob: new Date('1985-01-15'),
      isActive: true,
    },
  });

  // 2. Create 3 Departments
  const deptRoads = await prisma.department.create({
    data: {
      name: 'Roads & Infrastructure',
      code: 'RDS',
      description: 'Maintains city roads, street surfacing, footpaths, bridges, and traffic markings.',
      isActive: true,
    },
  });

  const deptWater = await prisma.department.create({
    data: {
      name: 'Water Supply & Drainage',
      code: 'WTR',
      description: 'Manages municipal drinking water supply, pipeline leakages, stormwater drainage, and sewage.',
      isActive: true,
    },
  });

  const deptElectricity = await prisma.department.create({
    data: {
      name: 'Electricity & Streetlights',
      code: 'ELE',
      description: 'Responsible for public power distribution, street lighting maintenance, and electrical hazard safety.',
      isActive: true,
    },
  });

  // 3. Create Department Officers
  const officerRoads = await prisma.user.create({
    data: {
      name: 'Vikram Singh (Roads Officer)',
      email: 'officer.roads@scgs.gov',
      passwordHash: officerPasswordHash,
      role: 'OFFICER',
      departmentId: deptRoads.id,
      phone: '+91 98765 00002',
      dob: new Date('1988-04-10'),
      isActive: true,
    },
  });

  const officerWater = await prisma.user.create({
    data: {
      name: 'Anjali Desai (Water Officer)',
      email: 'officer.water@scgs.gov',
      passwordHash: officerPasswordHash,
      role: 'OFFICER',
      departmentId: deptWater.id,
      phone: '+91 98765 00003',
      dob: new Date('1990-09-22'),
      isActive: true,
    },
  });

  const officerElectricity = await prisma.user.create({
    data: {
      name: 'Karan Mehra (Power Officer)',
      email: 'officer.electricity@scgs.gov',
      passwordHash: officerPasswordHash,
      role: 'OFFICER',
      departmentId: deptElectricity.id,
      phone: '+91 98765 00004',
      dob: new Date('1992-12-05'),
      isActive: true,
    },
  });

  // 4. Create Citizens (Both >= 16 years old)
  const citizenRahul = await prisma.user.create({
    data: {
      name: 'Rahul Sharma',
      email: 'rahul@example.com',
      passwordHash: citizenPasswordHash,
      role: 'CITIZEN',
      phone: '+91 98765 11111',
      dob: new Date('1995-05-12'), // 31 years old
      isActive: true,
    },
  });

  const citizenPriya = await prisma.user.create({
    data: {
      name: 'Priya Patel',
      email: 'priya@example.com',
      passwordHash: citizenPasswordHash,
      role: 'CITIZEN',
      phone: '+91 98765 22222',
      dob: new Date('2004-11-20'), // 22 years old
      isActive: true,
    },
  });

  // 5. Create 10 Sample Complaints with Full Lifecycles
  const sampleComplaints = [
    {
      trackingId: 'SCGS-2026-000101',
      title: 'Dangerous Pothole on M.G. Road',
      category: 'ROADS',
      description: 'Massive 2-foot pothole near Metro Pillar 42 causing motorcycle accidents and severe vehicle damage.',
      latitude: 12.9716,
      longitude: 77.5946,
      address: 'M.G. Road, near Metro Pillar 42, Central Ward',
      status: 'RESOLVED',
      citizenId: citizenRahul.id,
      departmentId: deptRoads.id,
      assignedOfficerId: officerRoads.id,
      resolutionDetails: 'Asphalt cold mix and bituminous patch applied. Road resurfacing completed and leveled.',
      resolvedPhotoUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=60',
      resolvedAt: new Date(Date.now() - 24 * 3600 * 1000),
      images: [
        'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&auto=format&fit=crop&q=60'
      ],
      history: [
        { from: null, to: 'SUBMITTED', actorId: citizenRahul.id, actorName: citizenRahul.name, actorRole: 'CITIZEN', remarks: 'Grievance submitted by citizen with location coordinates.', timeOffsetDays: 4 },
        { from: 'SUBMITTED', to: 'VERIFIED', actorId: admin.id, actorName: admin.name, actorRole: 'ADMIN', remarks: 'Grievance verified on municipal satellite map and approved for dispatch.', timeOffsetDays: 3 },
        { from: 'VERIFIED', to: 'ASSIGNED', actorId: admin.id, actorName: admin.name, actorRole: 'ADMIN', remarks: 'Assigned to Roads & Infrastructure department.', timeOffsetDays: 3 },
        { from: 'ASSIGNED', to: 'IN_PROGRESS', actorId: officerRoads.id, actorName: officerRoads.name, actorRole: 'OFFICER', remarks: 'Road repair team dispatched with asphalt equipment.', timeOffsetDays: 2 },
        { from: 'IN_PROGRESS', to: 'RESOLVED', actorId: officerRoads.id, actorName: officerRoads.name, actorRole: 'OFFICER', remarks: 'Pothole completely filled and compacted. Road safe for commuters.', timeOffsetDays: 1, photoUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=60' }
      ]
    },
    {
      trackingId: 'SCGS-2026-000102',
      title: 'Main Drinking Water Pipeline Burst',
      category: 'WATER_SUPPLY',
      description: 'Major water leakage gushing thousands of liters of clean drinking water across 5th Cross Road.',
      latitude: 12.9352,
      longitude: 77.6245,
      address: '5th Cross Road, Koramangala 4th Block',
      status: 'IN_PROGRESS',
      citizenId: citizenPriya.id,
      departmentId: deptWater.id,
      assignedOfficerId: officerWater.id,
      images: [
        'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&auto=format&fit=crop&q=60'
      ],
      history: [
        { from: null, to: 'SUBMITTED', actorId: citizenPriya.id, actorName: citizenPriya.name, actorRole: 'CITIZEN', remarks: 'Citizen reported urgent water pipeline damage.', timeOffsetDays: 2 },
        { from: 'SUBMITTED', to: 'VERIFIED', actorId: admin.id, actorName: admin.name, actorRole: 'ADMIN', remarks: 'Marked high priority; verified water board notification.', timeOffsetDays: 2 },
        { from: 'VERIFIED', to: 'ASSIGNED', actorId: admin.id, actorName: admin.name, actorRole: 'ADMIN', remarks: 'Transferred to Water Supply & Drainage emergency response unit.', timeOffsetDays: 1 },
        { from: 'ASSIGNED', to: 'IN_PROGRESS', actorId: officerWater.id, actorName: officerWater.name, actorRole: 'OFFICER', remarks: 'Main valve isolated. Excavation underway to replace 8-inch cast iron pipe section.', timeOffsetDays: 0 }
      ]
    },
    {
      trackingId: 'SCGS-2026-000103',
      title: 'Dark Streetlights on 100ft Ring Road',
      category: 'ELECTRICITY',
      description: 'Over 12 street light poles are non-functional for 5 consecutive nights, making the stretch unsafe for women and pedestrians.',
      latitude: 12.9141,
      longitude: 77.6322,
      address: '100ft Ring Road, BTM 2nd Stage Junction',
      status: 'ASSIGNED',
      citizenId: citizenRahul.id,
      departmentId: deptElectricity.id,
      assignedOfficerId: officerElectricity.id,
      images: [
        'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&auto=format&fit=crop&q=60'
      ],
      history: [
        { from: null, to: 'SUBMITTED', actorId: citizenRahul.id, actorName: citizenRahul.name, actorRole: 'CITIZEN', remarks: 'Reported blackout on key transit corridor.', timeOffsetDays: 3 },
        { from: 'SUBMITTED', to: 'VERIFIED', actorId: admin.id, actorName: admin.name, actorRole: 'ADMIN', remarks: 'Verified with municipal electrical control board.', timeOffsetDays: 2 },
        { from: 'VERIFIED', to: 'ASSIGNED', actorId: admin.id, actorName: admin.name, actorRole: 'ADMIN', remarks: 'Assigned to Power & Streetlights wing.', timeOffsetDays: 1 }
      ]
    },
    {
      trackingId: 'SCGS-2026-000104',
      title: 'Blocked Stormwater Drain Causing Waterlogging',
      category: 'DRAINAGE',
      description: 'Drain choked with plastic debris and construction silt. Stagnant foul water overflowing onto pedestrian sidewalk.',
      latitude: 12.9784,
      longitude: 77.6408,
      address: '12th Main, Indiranagar',
      status: 'VERIFIED',
      citizenId: citizenPriya.id,
      images: [
        'https://images.unsplash.com/photo-1520690214124-2405c5217036?w=800&auto=format&fit=crop&q=60'
      ],
      history: [
        { from: null, to: 'SUBMITTED', actorId: citizenPriya.id, actorName: citizenPriya.name, actorRole: 'CITIZEN', remarks: 'Citizen submitted drainage overflow grievance.', timeOffsetDays: 1 },
        { from: 'SUBMITTED', to: 'VERIFIED', actorId: admin.id, actorName: admin.name, actorRole: 'ADMIN', remarks: 'Verified by Ward Health Inspector. Pending department assignment queue.', timeOffsetDays: 0 }
      ]
    },
    {
      trackingId: 'SCGS-2026-000105',
      title: 'Commercial Advertisement on Private Compound Wall',
      category: 'OTHER',
      description: 'Requesting government to remove neighbor wallpaper dispute on private compound wall.',
      latitude: 12.9250,
      longitude: 77.5890,
      address: 'Jayanagar 4th Block',
      status: 'REJECTED',
      citizenId: citizenRahul.id,
      rejectionReason: 'Civil dispute on private property falls outside municipal civic jurisdiction. Please contact local civil court or apartment association.',
      images: [],
      history: [
        { from: null, to: 'SUBMITTED', actorId: citizenRahul.id, actorName: citizenRahul.name, actorRole: 'CITIZEN', remarks: 'Grievance submitted.', timeOffsetDays: 5 },
        { from: 'SUBMITTED', to: 'REJECTED', actorId: admin.id, actorName: admin.name, actorRole: 'ADMIN', remarks: 'Civil dispute on private property falls outside municipal civic jurisdiction. Please contact local civil court or apartment association.', timeOffsetDays: 4 }
      ]
    },
    {
      trackingId: 'SCGS-2026-000106',
      title: 'Overflowing Garbage Dumpster Near Children Park',
      category: 'SANITATION',
      description: 'Garbage has not been collected for 4 days. Stray animals scattering trash, creating intolerable stench near children play area.',
      latitude: 12.9830,
      longitude: 77.6050,
      address: 'Cubbon Park North Gate, Sampangi Rama Nagar',
      status: 'RESOLVED',
      citizenId: citizenPriya.id,
      departmentId: deptWater.id,
      assignedOfficerId: officerWater.id,
      resolutionDetails: 'Solid Waste Management compactors cleared 4 tonnes of waste. Area sanitized with lime powder.',
      resolvedPhotoUrl: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800&auto=format&fit=crop&q=60',
      resolvedAt: new Date(Date.now() - 12 * 3600 * 1000),
      images: [
        'https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=800&auto=format&fit=crop&q=60'
      ],
      history: [
        { from: null, to: 'SUBMITTED', actorId: citizenPriya.id, actorName: citizenPriya.name, actorRole: 'CITIZEN', remarks: 'Submitted photo of overflowing bin.', timeOffsetDays: 3 },
        { from: 'SUBMITTED', to: 'VERIFIED', actorId: admin.id, actorName: admin.name, actorRole: 'ADMIN', remarks: 'Verified by Admin.', timeOffsetDays: 2 },
        { from: 'VERIFIED', to: 'ASSIGNED', actorId: admin.id, actorName: admin.name, actorRole: 'ADMIN', remarks: 'Assigned to Sanitation Wing.', timeOffsetDays: 2 },
        { from: 'ASSIGNED', to: 'IN_PROGRESS', actorId: officerWater.id, actorName: officerWater.name, actorRole: 'OFFICER', remarks: 'Garbage compactor en route.', timeOffsetDays: 1 },
        { from: 'IN_PROGRESS', to: 'RESOLVED', actorId: officerWater.id, actorName: officerWater.name, actorRole: 'OFFICER', remarks: 'Trash cleared and area fully disinfected.', timeOffsetDays: 0, photoUrl: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800&auto=format&fit=crop&q=60' }
      ]
    },
    {
      trackingId: 'SCGS-2026-000107',
      title: 'Broken Swing and Exposed Rusty Nails in Public Park',
      category: 'PARKS',
      description: 'Children playground swing chain snapped and exposed jagged metal nails pose immediate danger to playing toddlers.',
      latitude: 12.9300,
      longitude: 77.6100,
      address: 'Madhavan Park, 1st Block Jayanagar',
      status: 'SUBMITTED',
      citizenId: citizenRahul.id,
      images: [
        'https://images.unsplash.com/photo-1588702547923-7093a6c3ba33?w=800&auto=format&fit=crop&q=60'
      ],
      history: [
        { from: null, to: 'SUBMITTED', actorId: citizenRahul.id, actorName: citizenRahul.name, actorRole: 'CITIZEN', remarks: 'Grievance submitted with photos of broken playground equipment.', timeOffsetDays: 0 }
      ]
    },
    {
      trackingId: 'SCGS-2026-000108',
      title: 'Missing Bus Stop Shelter and Shattered Glass',
      category: 'PUBLIC_TRANSPORTATION',
      description: 'Glass canopy was shattered during heavy storm. Commuters have no rain shelter and broken glass is on the footway.',
      latitude: 12.9600,
      longitude: 77.6400,
      address: 'Domlur Bus Stand, Old Airport Road',
      status: 'ASSIGNED',
      citizenId: citizenPriya.id,
      departmentId: deptRoads.id,
      assignedOfficerId: officerRoads.id,
      images: [
        'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=800&auto=format&fit=crop&q=60'
      ],
      history: [
        { from: null, to: 'SUBMITTED', actorId: citizenPriya.id, actorName: citizenPriya.name, actorRole: 'CITIZEN', remarks: 'Submitted report on shattered bus stop shelter.', timeOffsetDays: 3 },
        { from: 'SUBMITTED', to: 'VERIFIED', actorId: admin.id, actorName: admin.name, actorRole: 'ADMIN', remarks: 'Inspection confirmed glass hazard.', timeOffsetDays: 2 },
        { from: 'VERIFIED', to: 'ASSIGNED', actorId: admin.id, actorName: admin.name, actorRole: 'ADMIN', remarks: 'Assigned to Roads & Infrastructure municipal team.', timeOffsetDays: 1 }
      ]
    },
    {
      trackingId: 'SCGS-2026-000109',
      title: 'Illegal Commercial Parking Blocking Ambulance Bay',
      category: 'POLICE_RELATED',
      description: 'Private vehicles habitually parked in no-parking hospital emergency entrance zone blocking ambulances.',
      latitude: 12.9400,
      longitude: 77.5700,
      address: 'Victoria Hospital Emergency Road, Kalasipalyam',
      status: 'IN_PROGRESS',
      citizenId: citizenRahul.id,
      departmentId: deptRoads.id,
      assignedOfficerId: officerRoads.id,
      images: [
        'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=800&auto=format&fit=crop&q=60'
      ],
      history: [
        { from: null, to: 'SUBMITTED', actorId: citizenRahul.id, actorName: citizenRahul.name, actorRole: 'CITIZEN', remarks: 'Reported vehicle blockage.', timeOffsetDays: 2 },
        { from: 'SUBMITTED', to: 'VERIFIED', actorId: admin.id, actorName: admin.name, actorRole: 'ADMIN', remarks: 'Verified urgent hospital access requirement.', timeOffsetDays: 1 },
        { from: 'VERIFIED', to: 'ASSIGNED', actorId: admin.id, actorName: admin.name, actorRole: 'ADMIN', remarks: 'Assigned to Traffic & Road Infrastructure coordinator.', timeOffsetDays: 1 },
        { from: 'ASSIGNED', to: 'IN_PROGRESS', actorId: officerRoads.id, actorName: officerRoads.name, actorRole: 'OFFICER', remarks: 'Traffic police towing vehicle mobilized and bollards installation planned.', timeOffsetDays: 0 }
      ]
    },
    {
      trackingId: 'SCGS-2026-000110',
      title: 'Sparks Emanating from Hanging Transformer Cables',
      category: 'ELECTRICITY',
      description: 'Overhead transformer cables sagging low to tree branches and sparking during light winds near residential building.',
      latitude: 12.9900,
      longitude: 77.5800,
      address: '8th Main, Malleshwaram 15th Cross',
      status: 'RESOLVED',
      citizenId: citizenPriya.id,
      departmentId: deptElectricity.id,
      assignedOfficerId: officerElectricity.id,
      resolutionDetails: 'Overhead cables tightened and insulated. Tree branches trimmed to maintain mandatory 3-meter safety clearance.',
      resolvedPhotoUrl: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=800&auto=format&fit=crop&q=60',
      resolvedAt: new Date(Date.now() - 36 * 3600 * 1000),
      images: [
        'https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&auto=format&fit=crop&q=60'
      ],
      history: [
        { from: null, to: 'SUBMITTED', actorId: citizenPriya.id, actorName: citizenPriya.name, actorRole: 'CITIZEN', remarks: 'Reported electrical hazard.', timeOffsetDays: 4 },
        { from: 'SUBMITTED', to: 'VERIFIED', actorId: admin.id, actorName: admin.name, actorRole: 'ADMIN', remarks: 'Verified high hazard risk.', timeOffsetDays: 3 },
        { from: 'VERIFIED', to: 'ASSIGNED', actorId: admin.id, actorName: admin.name, actorRole: 'ADMIN', remarks: 'Assigned to Electricity Department.', timeOffsetDays: 3 },
        { from: 'ASSIGNED', to: 'IN_PROGRESS', actorId: officerElectricity.id, actorName: officerElectricity.name, actorRole: 'OFFICER', remarks: 'Linemen team at location with cherry-picker truck.', timeOffsetDays: 2 },
        { from: 'IN_PROGRESS', to: 'RESOLVED', actorId: officerElectricity.id, actorName: officerElectricity.name, actorRole: 'OFFICER', remarks: 'Cables re-tensioned and protective guards installed.', timeOffsetDays: 1, photoUrl: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=800&auto=format&fit=crop&q=60' }
      ]
    }
  ];

  for (const c of sampleComplaints) {
    const complaint = await prisma.complaint.create({
      data: {
        trackingId: c.trackingId,
        title: c.title,
        category: c.category,
        description: c.description,
        latitude: c.latitude,
        longitude: c.longitude,
        address: c.address,
        status: c.status,
        citizenId: c.citizenId,
        departmentId: c.departmentId || null,
        assignedOfficerId: c.assignedOfficerId || null,
        rejectionReason: c.rejectionReason || null,
        resolutionDetails: c.resolutionDetails || null,
        resolvedPhotoUrl: c.resolvedPhotoUrl || null,
        resolvedAt: c.resolvedAt || null,
        createdAt: new Date(Date.now() - (c.history[0]?.timeOffsetDays || 1) * 24 * 3600 * 1000),
      },
    });

    // Add complaint images
    for (let i = 0; i < c.images.length; i++) {
      await prisma.complaintImage.create({
        data: {
          complaintId: complaint.id,
          imageUrl: c.images[i],
          filename: `sample-img-${i + 1}.jpg`,
          mimeType: 'image/jpeg',
          size: 1024 * 350,
        },
      });
    }

    // Add status history
    for (const h of c.history) {
      await prisma.statusHistory.create({
        data: {
          complaintId: complaint.id,
          fromStatus: h.from,
          toStatus: h.to,
          actorId: h.actorId,
          actorName: h.actorName,
          actorRole: h.actorRole,
          remarks: h.remarks,
          photoUrl: h.photoUrl || null,
          createdAt: new Date(Date.now() - (h.timeOffsetDays || 0) * 24 * 3600 * 1000),
        },
      });
    }
  }

  console.log('✅ Seeding completed successfully!');
  console.log('Created:');
  console.log('- 1 Admin: admin@scgs.gov / Admin@123');
  console.log('- 3 Departments with Officers:');
  console.log('  * officer.roads@scgs.gov / Officer@123');
  console.log('  * officer.water@scgs.gov / Officer@123');
  console.log('  * officer.electricity@scgs.gov / Officer@123');
  console.log('- 2 Citizens:');
  console.log('  * rahul@example.com / Citizen@123 (Age: 31)');
  console.log('  * priya@example.com / Citizen@123 (Age: 22)');
  console.log('- 10 Sample Complaints across all categories and statuses');
}

const isDirectExecution =
  process.argv[1] &&
  path.resolve(fileURLToPath(import.meta.url)) === path.resolve(process.argv[1]);
if (isDirectExecution) {
  seedDatabase(defaultPrisma, { reset: true })
    .catch((e) => {
      console.error('Error during seeding:', e);
      process.exit(1);
    })
    .finally(async () => {
      await defaultPrisma.$disconnect();
    });
}
