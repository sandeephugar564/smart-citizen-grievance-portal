export const CATEGORIES = [
  { id: 'ROADS', label: 'Roads & Footpaths', icon: 'Construction', desc: 'Potholes, broken footpaths, road caving, speed breaker damage' },
  { id: 'WATER_SUPPLY', label: 'Water Supply', icon: 'Droplets', desc: 'Pipeline bursts, water contamination, low pressure, supply interruptions' },
  { id: 'PARKS', label: 'Parks & Recreation', icon: 'Trees', desc: 'Damaged play equipment, broken benches, unmaintained greenery' },
  { id: 'SANITATION', label: 'Sanitation & Garbage', icon: 'Trash2', desc: 'Overflowing dumpsters, uncollected waste, street littering, dead animals' },
  { id: 'DRAINAGE', label: 'Drainage & Sewage', icon: 'Waves', desc: 'Clogged stormwater drains, sewage overflow, stagnant foul water' },
  { id: 'ELECTRICITY', label: 'Electricity & Lighting', icon: 'Zap', desc: 'Dark streetlights, sparking transformers, dangling live wires' },
  { id: 'PUBLIC_TRANSPORTATION', label: 'Public Transportation', icon: 'Bus', desc: 'Damaged bus stops, missing route signs, transit shelter hazards' },
  { id: 'POLICE_RELATED', label: 'Police & Traffic', icon: 'ShieldAlert', desc: 'Illegal parking blocking emergency roads, nuisance, traffic obstruction' },
  { id: 'OTHER', label: 'Other Civic Grievance', icon: 'HelpCircle', desc: 'General civic problems not covered in the above categories' },
];

export const STATUS_META = {
  SUBMITTED: {
    label: 'Submitted',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
    description: 'Complaint submitted by citizen, awaiting admin verification.',
    step: 1,
  },
  VERIFIED: {
    label: 'Verified',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
    dotClass: 'bg-blue-500',
    description: 'Complaint verified by municipal authority, awaiting department assignment.',
    step: 2,
  },
  REJECTED: {
    label: 'Rejected',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
    dotClass: 'bg-rose-500',
    description: 'Complaint rejected due to non-civic jurisdiction or duplicate filing.',
    step: 2,
  },
  ASSIGNED: {
    label: 'Assigned',
    badgeClass: 'bg-purple-100 text-purple-800 border-purple-200',
    dotClass: 'bg-purple-500',
    description: 'Dispatched to specialized department officer queue.',
    step: 3,
  },
  IN_PROGRESS: {
    label: 'In Progress',
    badgeClass: 'bg-cyan-100 text-cyan-800 border-cyan-200',
    dotClass: 'bg-cyan-500',
    description: 'Field officer and maintenance crew active on site.',
    step: 4,
  },
  RESOLVED: {
    label: 'Resolved',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    dotClass: 'bg-emerald-500',
    description: 'Work completed, verified on-site with resolution proof.',
    step: 5,
  },
};

export const LIFECYCLE_STEPS = [
  { key: 'SUBMITTED', title: 'Submitted', sub: 'Citizen filing' },
  { key: 'VERIFIED', title: 'Verified', sub: 'Admin review' },
  { key: 'ASSIGNED', title: 'Assigned', sub: 'Dept dispatch' },
  { key: 'IN_PROGRESS', title: 'In Progress', sub: 'Field crew work' },
  { key: 'RESOLVED', title: 'Resolved', sub: 'Work completed' },
];
