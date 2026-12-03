import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LocationViewer } from '../../components/maps/LocationViewer';
import { StatusTimeline } from '../../components/complaints/StatusTimeline';
import { CATEGORIES, STATUS_META } from '../../utils/constants';
import {
  LayoutDashboard,
  Building2,
  Clock,
  CheckCircle2,
  Play,
  Check,
  Search,
  Filter,
  RefreshCw,
  Camera,
  MapPin,
  Calendar,
  Eye,
  X,
  FileCheck,
  Upload,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const OfficerDashboardPage = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  // Selected complaint for drawer/inspection
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  // Resolution Modal State
  const [resolveModal, setResolveModal] = useState({
    open: false,
    complaint: null,
    resolutionDetails: '',
    remarks: '',
    photo: null,
    photoPreview: null,
  });
  const [submittingAction, setSubmittingAction] = useState(false);

  const fetchDepartmentComplaints = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'ALL') params.status = statusFilter;
      if (searchTerm.trim()) params.search = searchTerm.trim();

      const res = await api.get('/officer/complaints', { params });
      if (res.data.success) {
        setComplaints(res.data.complaints);
      }
    } catch (error) {
      toast.error('Failed to load department complaints queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartmentComplaints();
  }, [statusFilter]);

  // Action: Transition ASSIGNED -> IN_PROGRESS
  const handleStartWork = async (complaint) => {
    const remark = window.prompt(
      `Start work on ${complaint.trackingId}? Optional dispatch remarks:`,
      'Field crew mobilized and scheduled for site visit.'
    );
    if (remark === null) return; // user cancelled

    try {
      const res = await api.patch(`/officer/complaints/${complaint.id}/status`, {
        toStatus: 'IN_PROGRESS',
        remarks: remark.trim() || undefined,
      });

      if (res.data.success) {
        toast.success(`Complaint ${complaint.trackingId} is now In Progress!`);
        fetchDepartmentComplaints();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status.');
    }
  };

  // Action: Transition IN_PROGRESS -> RESOLVED
  const handleResolveSubmit = async (e) => {
    e.preventDefault();
    if (!resolveModal.resolutionDetails.trim()) {
      toast.error('Please specify the work completed and resolution details.');
      return;
    }

    setSubmittingAction(true);
    try {
      const formData = new FormData();
      formData.append('toStatus', 'RESOLVED');
      formData.append('resolutionDetails', resolveModal.resolutionDetails.trim());
      if (resolveModal.remarks.trim()) {
        formData.append('remarks', resolveModal.remarks.trim());
      }
      if (resolveModal.photo) {
        formData.append('photo', resolveModal.photo);
      }

      const res = await api.patch(`/officer/complaints/${resolveModal.complaint.id}/status`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        toast.success(`Complaint ${resolveModal.complaint.trackingId} successfully marked as RESOLVED!`);
        setResolveModal({
          open: false,
          complaint: null,
          resolutionDetails: '',
          remarks: '',
          photo: null,
          photoPreview: null,
        });
        fetchDepartmentComplaints();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to resolve grievance.');
    } finally {
      setSubmittingAction(false);
    }
  };

  const handlePhotoSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image exceeds 5MB size limit.');
        return;
      }
      setResolveModal((prev) => ({
        ...prev,
        photo: file,
        photoPreview: URL.createObjectURL(file),
      }));
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // KPI stats for this department
  const totalDept = complaints.length;
  const pendingStart = complaints.filter((c) => c.status === 'ASSIGNED').length;
  const inWork = complaints.filter((c) => c.status === 'IN_PROGRESS').length;
  const completed = complaints.filter((c) => c.status === 'RESOLVED').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800 border border-purple-200">
              {user?.departmentCode || 'DEPT'}
            </span>
            <span className="text-xs font-semibold text-slate-500">Department Operational Queue</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Building2 className="w-7 h-7 text-purple-600" />
            {user?.departmentName || 'Department'} Field Queue
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Assigned complaints strictly scoped to your municipal department. Advance workflows from Assigned → In Progress → Resolved.
          </p>
        </div>

        <button
          onClick={fetchDepartmentComplaints}
          className="p-2.5 border border-slate-300 hover:bg-slate-50 rounded-xl text-slate-600 transition-colors"
          title="Refresh queue"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
          <p className="text-xs font-semibold uppercase text-slate-500">Department Tasks</p>
          <p className="text-2xl font-black text-slate-800">{totalDept}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
          <p className="text-xs font-semibold uppercase text-slate-500">Assigned / Queued</p>
          <p className="text-2xl font-black text-purple-600">{pendingStart}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
          <p className="text-xs font-semibold uppercase text-slate-500">In Progress On-Site</p>
          <p className="text-2xl font-black text-cyan-600">{inWork}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
          <p className="text-xs font-semibold uppercase text-slate-500">Successfully Resolved</p>
          <p className="text-2xl font-black text-emerald-600">{completed}</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          {['ALL', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg font-semibold shrink-0 transition-colors ${
                statusFilter === st
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'ALL' ? 'All Assigned Issues' : STATUS_META[st]?.label || st}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by title, description, or tracking ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchDepartmentComplaints()}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20"
          />
        </div>
      </div>

      {/* Complaints List / Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            <p className="text-xs text-slate-500">Loading department grievances...</p>
          </div>
        ) : complaints.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-500">
            No complaints currently in this queue.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Tracking ID</th>
                  <th className="py-3.5 px-4">Issue Details</th>
                  <th className="py-3.5 px-4">Location</th>
                  <th className="py-3.5 px-4">Citizen</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Workflow Progression</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {complaints.map((c) => {
                  const isAssigned = c.status === 'ASSIGNED';
                  const isInProgress = c.status === 'IN_PROGRESS';
                  const isResolved = c.status === 'RESOLVED';

                  return (
                    <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-civic-700 whitespace-nowrap">
                        {c.trackingId}
                      </td>

                      <td className="py-3.5 px-4 max-w-sm">
                        <p className="font-bold text-slate-900 line-clamp-1">{c.title}</p>
                        <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{c.description}</p>
                      </td>

                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        <div className="flex items-center gap-1 max-w-[200px] truncate">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{c.address || `${c.latitude}, ${c.longitude}`}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                        <p className="font-semibold">{c.citizen?.name}</p>
                        <p className="text-[10px] text-slate-400">{c.citizen?.phone || 'No phone'}</p>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge status={c.status} size="sm" />
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => setSelectedComplaint(c)}
                            className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-900 rounded-lg transition-colors"
                            title="Inspect details and map"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Step 1: Assigned -> Start Work */}
                          {isAssigned && (
                            <button
                              onClick={() => handleStartWork(c)}
                              className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg font-bold text-[11px] transition-colors flex items-center gap-1 shadow-xs"
                            >
                              <Play className="w-3 h-3 fill-white" />
                              Start Work
                            </button>
                          )}

                          {/* Step 2: In Progress -> Mark Resolved */}
                          {isInProgress && (
                            <button
                              onClick={() =>
                                setResolveModal({
                                  open: true,
                                  complaint: c,
                                  resolutionDetails: '',
                                  remarks: '',
                                  photo: null,
                                  photoPreview: null,
                                })
                              }
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] transition-colors flex items-center gap-1 shadow-xs"
                            >
                              <Check className="w-3 h-3" />
                              Mark Resolved
                            </button>
                          )}

                          {isResolved && (
                            <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                              Resolved
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Resolution Details & Photo Upload Modal */}
      {resolveModal.open && resolveModal.complaint && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 text-emerald-700">
                <FileCheck className="w-5 h-5 text-emerald-600" />
                Resolve Grievance: {resolveModal.complaint.trackingId}
              </h3>
              <button
                onClick={() =>
                  setResolveModal({
                    open: false,
                    complaint: null,
                    resolutionDetails: '',
                    remarks: '',
                    photo: null,
                    photoPreview: null,
                  })
                }
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Provide summary details of the field maintenance performed and upload an on-site completion proof photo for citizen transparency.
            </p>

            <form onSubmit={handleResolveSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Resolution Details & Work Completed *
                </label>
                <textarea
                  required
                  rows={3}
                  value={resolveModal.resolutionDetails}
                  onChange={(e) =>
                    setResolveModal((prev) => ({ ...prev, resolutionDetails: e.target.value }))
                  }
                  placeholder="e.g. Excavated 8-ft pipe section, replaced fractured joint, tested pressure, and resurfaced road trench..."
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              {/* Resolution Photo Upload */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Resolution Proof Photo (Recommended)
                </label>
                <div className="mt-1 flex items-center gap-3">
                  {resolveModal.photoPreview ? (
                    <div className="relative w-28 h-20 rounded-xl overflow-hidden border border-emerald-300 shadow-xs">
                      <img
                        src={resolveModal.photoPreview}
                        alt="Resolution preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setResolveModal((prev) => ({ ...prev, photo: null, photoPreview: null }))
                        }
                        className="absolute top-1 right-1 p-1 bg-rose-600 text-white rounded-full hover:bg-rose-700 transition-colors shadow-sm"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <label className="w-full py-4 border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl bg-slate-50 flex flex-col items-center justify-center cursor-pointer transition-colors p-3 text-center">
                      <Camera className="w-6 h-6 text-slate-400 mb-1" />
                      <span className="font-bold text-slate-700">Choose On-Site Photo</span>
                      <span className="text-[10px] text-slate-400 mt-0.5">JPEG, PNG, WebP (max 5MB)</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handlePhotoSelect}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Public Remarks (Optional)
                </label>
                <input
                  type="text"
                  value={resolveModal.remarks}
                  onChange={(e) => setResolveModal((prev) => ({ ...prev, remarks: e.target.value }))}
                  placeholder="e.g. Defect completely rectified. Area safe for public use."
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() =>
                    setResolveModal({
                      open: false,
                      complaint: null,
                      resolutionDetails: '',
                      remarks: '',
                      photo: null,
                      photoPreview: null,
                    })
                  }
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-50 rounded-xl font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAction}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-xs disabled:opacity-50"
                >
                  {submittingAction ? 'Marking Resolved...' : 'Complete & Resolve'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Drawer / Inspection Modal for selected complaint */}
      {selectedComplaint && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800">
                  {selectedComplaint.trackingId}
                </span>
                <StatusBadge status={selectedComplaint.status} size="sm" />
              </div>
              <button
                onClick={() => setSelectedComplaint(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900">{selectedComplaint.title}</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                {selectedComplaint.description}
              </p>
            </div>

            {/* Citizen Submitted Photos */}
            {selectedComplaint.images && selectedComplaint.images.length > 0 && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Citizen Attached Photos ({selectedComplaint.images.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedComplaint.images.map((img, idx) => (
                    <a
                      key={img.id || idx}
                      href={img.imageUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-xl overflow-hidden border border-slate-200"
                    >
                      <img src={img.imageUrl} alt="Defect" className="w-24 h-20 object-cover" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Map */}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Field Location: {selectedComplaint.address || `${selectedComplaint.latitude}, ${selectedComplaint.longitude}`}
              </p>
              <LocationViewer
                latitude={selectedComplaint.latitude}
                longitude={selectedComplaint.longitude}
                title={selectedComplaint.title}
                address={selectedComplaint.address}
                height="h-56"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedComplaint(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
