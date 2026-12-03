import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { ComplaintCard } from '../../components/complaints/ComplaintCard';
import { CATEGORIES, STATUS_META } from '../../utils/constants';
import {
  FileText,
  PlusCircle,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const CitizenDashboardPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const navigate = useNavigate();

  const fetchMyComplaints = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'ALL') params.status = statusFilter;
      if (categoryFilter !== 'ALL') params.category = categoryFilter;
      if (searchTerm.trim()) params.search = searchTerm.trim();

      const res = await api.get('/complaints/my', { params });
      if (res.data.success) {
        setComplaints(res.data.complaints);
      }
    } catch (error) {
      toast.error('Failed to load your complaints.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyComplaints();
  }, [statusFilter, categoryFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchMyComplaints();
  };

  // Metrics
  const total = complaints.length;
  const inProgress = complaints.filter((c) => c.status === 'IN_PROGRESS' || c.status === 'ASSIGNED').length;
  const resolved = complaints.filter((c) => c.status === 'RESOLVED').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <FileText className="w-7 h-7 text-civic-600" />
            My Filed Grievances
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track status updates, department assignments, and resolution progress for all your reported issues.
          </p>
        </div>

        <Link
          to="/citizen/submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-civic-600 hover:bg-civic-700 text-white font-bold text-sm rounded-xl shadow-md transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          Submit New Grievance
        </Link>
      </div>

      {/* Quick Summary Pill Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase">Total Reported</p>
            <p className="text-2xl font-black text-slate-800">{total}</p>
          </div>
          <div className="p-2.5 bg-slate-100 rounded-xl text-slate-600">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase">Active / In Progress</p>
            <p className="text-2xl font-black text-cyan-600">{inProgress}</p>
          </div>
          <div className="p-2.5 bg-cyan-50 rounded-xl text-cyan-600">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase">Resolved</p>
            <p className="text-2xl font-black text-emerald-600">{resolved}</p>
          </div>
          <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        {/* Status filter tabs */}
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

        {/* Category filter & Search Input */}
        <div className="flex flex-wrap items-center gap-3">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by title, description, or tracking ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-civic-500/20 focus:border-civic-500"
            />
          </form>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-civic-500/20"
          >
            <option value="ALL">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={fetchMyComplaints}
            className="p-2 border border-slate-300 hover:bg-slate-50 rounded-xl text-slate-600 transition-colors"
            title="Refresh list"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Complaints Grid */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="w-10 h-10 border-4 border-civic-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-slate-500 font-medium">Loading your grievance list...</p>
        </div>
      ) : complaints.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-md mx-auto space-y-3">
          <AlertCircle className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="font-bold text-slate-800 text-base">No Grievances Found</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            {statusFilter !== 'ALL' || categoryFilter !== 'ALL' || searchTerm
              ? 'No complaints match the selected filter criteria.'
              : "You haven't submitted any complaints yet. Notice a problem in your street? Report it now!"}
          </p>
          <div className="pt-2">
            <Link
              to="/citizen/submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-civic-600 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-civic-700 transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Report First Grievance
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {complaints.map((c) => (
            <ComplaintCard
              key={c.id}
              complaint={c}
              onClick={() => navigate(`/track?id=${encodeURIComponent(c.trackingId)}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
