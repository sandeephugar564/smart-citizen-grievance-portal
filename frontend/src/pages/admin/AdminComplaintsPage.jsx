import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { CATEGORIES, STATUS_META } from '../../utils/constants';
import {
  CheckCircle,
  XCircle,
  Send,
  Search,
  Filter,
  Eye,
  Building2,
  Calendar,
  AlertTriangle,
  RefreshCw,
  X,
  MapPin,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminComplaintsPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  // Action Modals
  const [rejectModal, setRejectModal] = useState({ open: false, complaint: null, reason: '' });
  const [assignModal, setAssignModal] = useState({
    open: false,
    complaint: null,
    departmentId: '',
    officerId: '',
    remarks: '',
  });
  const [actionLoading, setActionLoading] = useState(false);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'ALL') params.status = statusFilter;
      if (categoryFilter !== 'ALL') params.category = categoryFilter;
      if (deptFilter !== 'ALL') params.departmentId = deptFilter;
      if (searchTerm.trim()) params.search = searchTerm.trim();

      const res = await api.get('/admin/complaints', { params });
      if (res.data.success) {
        setComplaints(res.data.complaints);
      }
    } catch (error) {
      toast.error('Failed to load complaints.');
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await api.get('/admin/departments');
      if (res.data.success) {
        setDepartments(res.data.departments);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchComplaints();
    fetchDepartments();
  }, [statusFilter, categoryFilter, deptFilter]);

  const handleVerify = async (complaint) => {
    if (!window.confirm(`Are you sure you want to verify grievance "${complaint.trackingId}"?`)) return;

    try {
      const res = await api.patch(`/admin/complaints/${complaint.id}/verify`, {
        remarks: 'Complaint verified on municipal records and approved for departmental assignment.',
      });
      if (res.data.success) {
        toast.success(`Complaint ${complaint.trackingId} verified!`);
        fetchComplaints();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Verification failed.');
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectModal.reason.trim()) {
      toast.error('Please provide a mandatory reason for rejection.');
      return;
    }

    setActionLoading(true);
    try {
      const res = await api.patch(`/admin/complaints/${rejectModal.complaint.id}/reject`, {
        rejectionReason: rejectModal.reason.trim(),
      });
      if (res.data.success) {
        toast.success(`Complaint ${rejectModal.complaint.trackingId} rejected.`);
        setRejectModal({ open: false, complaint: null, reason: '' });
        fetchComplaints();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Rejection failed.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignModal.departmentId) {
      toast.error('Please select a department.');
      return;
    }

    setActionLoading(true);
    try {
      const res = await api.patch(`/admin/complaints/${assignModal.complaint.id}/assign`, {
        departmentId: assignModal.departmentId,
        officerId: assignModal.officerId || undefined,
        remarks: assignModal.remarks.trim() || undefined,
      });
      if (res.data.success) {
        toast.success(`Grievance dispatched to department!`);
        setAssignModal({ open: false, complaint: null, departmentId: '', officerId: '', remarks: '' });
        fetchComplaints();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Assignment failed.');
    } finally {
      setActionLoading(false);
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

  const selectedDepartmentOfficers =
    departments.find((d) => d.id === assignModal.departmentId)?.officers || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <CheckCircle className="w-7 h-7 text-civic-600" />
            Complaints Review & Dispatch Queue
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Verify citizen grievances, provide rejection notices with causes, and assign verified issues to departments.
          </p>
        </div>

        <button
          onClick={fetchComplaints}
          className="p-2.5 border border-slate-300 hover:bg-slate-50 rounded-xl text-slate-600 transition-colors"
          title="Refresh table"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        {/* Status Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          {['ALL', 'SUBMITTED', 'VERIFIED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg font-semibold shrink-0 transition-colors ${
                statusFilter === st
                  ? 'bg-civic-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'ALL' ? 'All Statuses' : STATUS_META[st]?.label || st}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1">
          {/* Search */}
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by title, citizen name, ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchComplaints()}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-civic-500/20"
            />
          </div>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-civic-500/20"
          >
            <option value="ALL">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>

          {/* Department Filter */}
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-civic-500/20"
          >
            <option value="ALL">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Complaints Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <div className="w-8 h-8 border-4 border-civic-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            <p className="text-xs text-slate-500">Loading complaints list...</p>
          </div>
        ) : complaints.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-500">
            No complaints found matching the criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Tracking ID</th>
                  <th className="py-3.5 px-4">Grievance & Citizen</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Department</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4 text-right">Admin Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {complaints.map((c) => {
                  const isSubmitted = c.status === 'SUBMITTED';
                  const isVerified = c.status === 'VERIFIED';
                  const isAssigned = c.status === 'ASSIGNED';
                  const isTerminal = c.status === 'RESOLVED' || c.status === 'REJECTED';

                  return (
                    <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* ID */}
                      <td className="py-3 px-4 font-mono font-bold text-civic-700 whitespace-nowrap">
                        <Link to={`/track?id=${encodeURIComponent(c.trackingId)}`} className="hover:underline">
                          {c.trackingId}
                        </Link>
                      </td>

                      {/* Grievance & Citizen */}
                      <td className="py-3 px-4 max-w-xs">
                        <p className="font-bold text-slate-900 line-clamp-1">{c.title}</p>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">
                          Reported by <strong className="text-slate-700">{c.citizen?.name}</strong>
                          {c.address ? ` • ${c.address}` : ''}
                        </p>
                      </td>

                      {/* Category */}
                      <td className="py-3 px-4 font-medium text-slate-700 whitespace-nowrap">
                        {CATEGORIES.find((cat) => cat.id === c.category)?.label || c.category}
                      </td>

                      {/* Department */}
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {c.department ? (
                          <span className="font-semibold text-slate-800">{c.department.name}</span>
                        ) : (
                          <span className="text-slate-400 italic">Unassigned</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <StatusBadge status={c.status} size="sm" />
                      </td>

                      {/* Date */}
                      <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                        {formatDate(c.createdAt)}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {/* If SUBMITTED: Allow Verify & Reject */}
                          {isSubmitted && (
                            <>
                              <button
                                onClick={() => handleVerify(c)}
                                className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg font-bold text-[11px] transition-colors"
                              >
                                Verify
                              </button>
                              <button
                                onClick={() => setRejectModal({ open: true, complaint: c, reason: '' })}
                                className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg font-bold text-[11px] transition-colors"
                              >
                                Reject
                              </button>
                            </>
                          )}

                          {/* If VERIFIED or SUBMITTED: Allow Assign Department */}
                          {(isVerified || isSubmitted) && (
                            <button
                              onClick={() =>
                                setAssignModal({
                                  open: true,
                                  complaint: c,
                                  departmentId: c.departmentId || '',
                                  officerId: '',
                                  remarks: '',
                                })
                              }
                              className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-lg font-bold text-[11px] transition-colors flex items-center gap-1"
                            >
                              <Send className="w-3 h-3" />
                              Assign
                            </button>
                          )}

                          <Link
                            to={`/track?id=${encodeURIComponent(c.trackingId)}`}
                            className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-900 rounded-lg transition-colors"
                            title="View Public Tracker"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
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

      {/* Reject Modal */}
      {rejectModal.open && rejectModal.complaint && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 text-rose-700">
                <XCircle className="w-5 h-5 text-rose-600" />
                Reject Grievance: {rejectModal.complaint.trackingId}
              </h3>
              <button
                onClick={() => setRejectModal({ open: false, complaint: null, reason: '' })}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              A written rejection reason is mandatory and will be visible on the public citizen status timeline.
            </p>

            <form onSubmit={handleRejectSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Reason for Rejection *
                </label>
                <textarea
                  required
                  rows={3}
                  value={rejectModal.reason}
                  onChange={(e) => setRejectModal((prev) => ({ ...prev, reason: e.target.value }))}
                  placeholder="e.g. Falls under private property boundary dispute outside municipal jurisdiction..."
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectModal({ open: false, complaint: null, reason: '' })}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs disabled:opacity-50"
                >
                  {actionLoading ? 'Rejecting...' : 'Confirm Rejection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Modal */}
      {assignModal.open && assignModal.complaint && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 text-purple-700">
                <Building2 className="w-5 h-5 text-purple-600" />
                Assign Department: {assignModal.complaint.trackingId}
              </h3>
              <button
                onClick={() =>
                  setAssignModal({ open: false, complaint: null, departmentId: '', officerId: '', remarks: '' })
                }
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Select the responsible municipal department to dispatch this grievance.
            </p>

            <form onSubmit={handleAssignSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Target Municipal Department *
                </label>
                <select
                  required
                  value={assignModal.departmentId}
                  onChange={(e) =>
                    setAssignModal((prev) => ({
                      ...prev,
                      departmentId: e.target.value,
                      officerId: '',
                    }))
                  }
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                >
                  <option value="">-- Choose Department --</option>
                  {departments
                    .filter((d) => d.isActive)
                    .map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.code})
                      </option>
                    ))}
                </select>
              </div>

              {assignModal.departmentId && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Assign Specific Officer (Optional)
                  </label>
                  <select
                    value={assignModal.officerId}
                    onChange={(e) => setAssignModal((prev) => ({ ...prev, officerId: e.target.value }))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                  >
                    <option value="">-- Department Queue (All Officers) --</option>
                    {selectedDepartmentOfficers.map((off) => (
                      <option key={off.id} value={off.id}>
                        {off.name} ({off.email})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Dispatch Remarks (Optional)
                </label>
                <input
                  type="text"
                  value={assignModal.remarks}
                  onChange={(e) => setAssignModal((prev) => ({ ...prev, remarks: e.target.value }))}
                  placeholder="e.g. Urgent priority road repair requested..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setAssignModal({ open: false, complaint: null, departmentId: '', officerId: '', remarks: '' })
                  }
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading || !assignModal.departmentId}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-xs disabled:opacity-50"
                >
                  {actionLoading ? 'Assigning...' : 'Confirm Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
