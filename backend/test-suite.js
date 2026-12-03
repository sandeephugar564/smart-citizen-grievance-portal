import fs from 'fs';
import path from 'path';

const API_BASE = 'http://localhost:5000/api';

async function runTests() {
  console.log('====================================================');
  console.log('🧪 SMART CITIZEN GRIEVANCE SYSTEM - END-TO-END TESTS');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = '') {
    if (condition) {
      console.log(`✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${testName} - ${details}`);
      failed++;
    }
  }

  try {
    // 1. Health check
    const healthRes = await fetch(`${API_BASE}/health`);
    const healthData = await healthRes.json();
    assert(healthRes.status === 200 && healthData.status === 'ok', 'API Health Check');

    // 2. Auth: Underage citizen registration (Age < 16)
    const underageRes = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Underage Kid',
        email: 'kid@example.com',
        password: 'Password@123',
        dob: '2015-06-01', // Under 16
      }),
    });
    const underageData = await underageRes.json();
    assert(
      underageRes.status === 400 && underageData.message.includes('at least 16 years old'),
      'Block Underage (<16) Registration',
      JSON.stringify(underageData)
    );

    // 3. Auth: Valid citizen registration (Age >= 16)
    const testCitizenEmail = `citizen.${Date.now()}@example.com`;
    const validRegRes = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Aman Verma',
        email: testCitizenEmail,
        password: 'Citizen@123',
        dob: '2005-04-15', // 21 years old
        phone: '+91 99999 88888',
      }),
    });
    const validRegData = await validRegRes.json();
    assert(
      validRegRes.status === 201 && validRegData.token && validRegData.user.role === 'CITIZEN',
      'Citizen Registration (Age >= 16)',
      JSON.stringify(validRegData)
    );
    const newCitizenToken = validRegData.token;

    // 4. Auth: Admin login
    const adminLoginRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@scgs.gov',
        password: 'Admin@123',
      }),
    });
    const adminLoginData = await adminLoginRes.json();
    assert(
      adminLoginRes.status === 200 && adminLoginData.user.role === 'ADMIN',
      'Admin Authentication',
      JSON.stringify(adminLoginData)
    );
    const adminToken = adminLoginData.token;

    // 5. Auth: Roads Officer login
    const officerLoginRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'officer.roads@scgs.gov',
        password: 'Officer@123',
      }),
    });
    const officerLoginData = await officerLoginRes.json();
    assert(
      officerLoginRes.status === 200 && officerLoginData.user.role === 'OFFICER',
      'Department Officer Authentication',
      JSON.stringify(officerLoginData)
    );
    const officerToken = officerLoginData.token;
    const roadsDeptId = officerLoginData.user.departmentId;

    // 6. RBAC Security: Citizen cannot access Admin endpoints
    const rbacRes = await fetch(`${API_BASE}/admin/complaints`, {
      headers: { Authorization: `Bearer ${newCitizenToken}` },
    });
    assert(rbacRes.status === 403, 'RBAC Enforced: Citizen blocked from Admin routes (HTTP 403)');

    // 7. Complaint Submission with Coordinates & Image (Multipart Form)
    // Create a temporary dummy test image
    const dummyImgPath = path.join(process.cwd(), 'test-img.jpg');
    fs.writeFileSync(dummyImgPath, Buffer.from('fake image content for unit test'));

    const formData = new FormData();
    formData.append('title', 'Deep crater pothole near metro station');
    formData.append('category', 'ROADS');
    formData.append('description', '3-foot wide pothole causing two-wheeler skidding during rains.');
    formData.append('latitude', '12.9750');
    formData.append('longitude', '77.5900');
    formData.append('address', 'MG Road Metro Station North Exit');

    const fileBlob = new Blob([fs.readFileSync(dummyImgPath)], { type: 'image/jpeg' });
    formData.append('images', fileBlob, 'pothole-photo.jpg');

    const submitRes = await fetch(`${API_BASE}/complaints`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${newCitizenToken}` },
      body: formData,
    });
    const submitData = await submitRes.json();
    fs.unlinkSync(dummyImgPath); // cleanup

    assert(
      submitRes.status === 201 &&
        submitData.complaint &&
        submitData.complaint.trackingId.startsWith('SCGS-2026-'),
      `Complaint Submission & ID Generation (${submitData.complaint?.trackingId})`,
      JSON.stringify(submitData)
    );

    const createdTrackingId = submitData.complaint.trackingId;
    const createdComplaintId = submitData.complaint.id;

    // 8. Public Complaint Tracking by ID (No Auth Required)
    const trackRes = await fetch(`${API_BASE}/complaints/track/${createdTrackingId}`);
    const trackData = await trackRes.json();
    assert(
      trackRes.status === 200 &&
        trackData.complaint.status === 'SUBMITTED' &&
        trackData.complaint.timeline.length >= 1,
      'Public Tracking by ID with Timeline Logs',
      JSON.stringify(trackData)
    );

    // 9. Admin Verification
    const verifyRes = await fetch(`${API_BASE}/admin/complaints/${createdComplaintId}/verify`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ remarks: 'Verified on municipal ward survey.' }),
    });
    const verifyData = await verifyRes.json();
    assert(
      verifyRes.status === 200 && verifyData.complaint.status === 'VERIFIED',
      'Admin Verifies Grievance (Status -> VERIFIED)',
      JSON.stringify(verifyData)
    );

    // 10. Admin Department Assignment
    const assignRes = await fetch(`${API_BASE}/admin/complaints/${createdComplaintId}/assign`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        departmentId: roadsDeptId,
        remarks: 'Dispatched to Roads & Infrastructure unit.',
      }),
    });
    const assignData = await assignRes.json();
    assert(
      assignRes.status === 200 && assignData.complaint.status === 'ASSIGNED',
      'Admin Assigns Grievance to Department (Status -> ASSIGNED)',
      JSON.stringify(assignData)
    );

    // 11. Officer Views Department Queue
    const officerQueueRes = await fetch(`${API_BASE}/officer/complaints`, {
      headers: { Authorization: `Bearer ${officerToken}` },
    });
    const officerQueueData = await officerQueueRes.json();
    const hasAssigned = officerQueueData.complaints.some((c) => c.id === createdComplaintId);
    assert(
      officerQueueRes.status === 200 && hasAssigned,
      'Officer Sees Department-Scoped Grievance Queue',
      JSON.stringify(officerQueueData)
    );

    // 12. Officer Advances Status: ASSIGNED -> IN_PROGRESS
    const inProgRes = await fetch(`${API_BASE}/officer/complaints/${createdComplaintId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${officerToken}`,
      },
      body: JSON.stringify({
        toStatus: 'IN_PROGRESS',
        remarks: 'Asphalt cold-mix roller truck dispatched to site.',
      }),
    });
    const inProgData = await inProgRes.json();
    assert(
      inProgRes.status === 200 && inProgData.complaint.status === 'IN_PROGRESS',
      'Officer Updates Status: ASSIGNED -> IN_PROGRESS',
      JSON.stringify(inProgData)
    );

    // 13. Officer Resolves Grievance with Resolution Details & Photo Upload
    const resolveFormData = new FormData();
    resolveFormData.append('toStatus', 'RESOLVED');
    resolveFormData.append(
      'resolutionDetails',
      'Crater excavated, base compacted with stone aggregate, and 50mm bituminous concrete laid flush with road level.'
    );
    resolveFormData.append('remarks', 'Repair completed and inspected. Road open for all vehicles.');

    const dummyProofPath = path.join(process.cwd(), 'proof.jpg');
    fs.writeFileSync(dummyProofPath, Buffer.from('fake proof photo'));
    const proofBlob = new Blob([fs.readFileSync(dummyProofPath)], { type: 'image/jpeg' });
    resolveFormData.append('photo', proofBlob, 'resolution-proof.jpg');

    const resolveRes = await fetch(`${API_BASE}/officer/complaints/${createdComplaintId}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${officerToken}` },
      body: resolveFormData,
    });
    const resolveData = await resolveRes.json();
    fs.unlinkSync(dummyProofPath); // cleanup

    assert(
      resolveRes.status === 200 &&
        resolveData.complaint.status === 'RESOLVED' &&
        resolveData.complaint.resolvedPhotoUrl !== null,
      'Officer Resolves Grievance with Photo Proof (Status -> RESOLVED)',
      JSON.stringify(resolveData)
    );

    // 14. Admin Rejection with Mandatory Reason Test
    // Submit another quick complaint to test rejection
    const dummyImg2 = path.join(process.cwd(), 'test2.jpg');
    fs.writeFileSync(dummyImg2, Buffer.from('photo'));
    const f2 = new FormData();
    f2.append('title', 'Private compound paint dispute');
    f2.append('category', 'OTHER');
    f2.append('description', 'Dispute with neighbor regarding wall boundary.');
    f2.append('latitude', '12.9800');
    f2.append('longitude', '77.5800');
    f2.append('images', new Blob([fs.readFileSync(dummyImg2)], { type: 'image/jpeg' }), 'p.jpg');

    const sub2Res = await fetch(`${API_BASE}/complaints`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${newCitizenToken}` },
      body: f2,
    });
    const sub2Data = await sub2Res.json();
    fs.unlinkSync(dummyImg2);

    // Reject with empty reason -> must fail 400
    const emptyRejectRes = await fetch(`${API_BASE}/admin/complaints/${sub2Data.complaint.id}/reject`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ rejectionReason: '' }),
    });
    assert(emptyRejectRes.status === 400, 'Rejection Requires Mandatory Written Reason (HTTP 400 on empty)');

    // Reject with valid reason
    const validRejectRes = await fetch(`${API_BASE}/admin/complaints/${sub2Data.complaint.id}/reject`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        rejectionReason: 'Boundary dispute is a civil property matter outside municipal civic jurisdiction.',
      }),
    });
    const validRejectData = await validRejectRes.json();
    assert(
      validRejectRes.status === 200 && validRejectData.complaint.status === 'REJECTED',
      'Admin Rejects Out-of-Scope Grievance (Status -> REJECTED)',
      JSON.stringify(validRejectData)
    );

    // 15. Analytics Dashboard Aggregates
    const analyticsRes = await fetch(`${API_BASE}/analytics/dashboard`);
    const analyticsData = await analyticsRes.json();
    assert(
      analyticsRes.status === 200 &&
        analyticsData.metrics.total >= 12 &&
        analyticsData.categoryStats.length === 9 &&
        analyticsData.statusStats.length === 6,
      'Analytics Dashboard Aggregation & Charts Data',
      JSON.stringify(analyticsData.metrics)
    );

    // 16. Frontend Web Server Test
    const frontendRes = await fetch('http://localhost:5173/');
    const frontendHtml = await frontendRes.text();
    assert(
      frontendRes.status === 200 && frontendHtml.includes('Smart Citizen Grievance System'),
      'Frontend Vite Web Server Responsive (HTTP 200)'
    );

    console.log('\n====================================================');
    console.log(`SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log('====================================================');

    if (failed > 0) process.exit(1);
  } catch (error) {
    console.error('Test suite execution error:', error);
    process.exit(1);
  }
}

runTests();
