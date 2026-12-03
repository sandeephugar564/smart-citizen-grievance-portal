import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { StatCard } from '../../components/common/StatCard';
import { CategoryBarChart } from '../../components/charts/CategoryBarChart';
import { StatusPieChart } from '../../components/charts/StatusPieChart';
import { StatusBadge } from '../../components/common/StatusBadge';
import {
  LayoutDashboard,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  Building2,
  Users,
  ArrowRight,
  TrendingUp,
  RefreshCw,
  Activity,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/analytics/dashboard');
      if (res.data.success) {
        setData(res.data);
      }
    } catch (error) {
      toast.error('Failed to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <div className="w-10 h-10 border-4 border-civic-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-xs text-slate-500 font-medium">Aggregating municipal analytics...</p>
      </div>
    );
  }

  const { metrics, statusStats, categoryStats, departments, recentActivity } = data || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <LayoutDashboard className="w-7 h-7 text-civic-600" />
            Administrative Analytics & Command Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time municipal grievance metrics, departmental performance indicators, and dispatch queues.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchDashboardData}
            className="p-2.5 border border-slate-300 hover:bg-slate-50 rounded-xl text-slate-600 transition-colors"
            title="Refresh analytics"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link
            to="/admin/complaints"
            className="px-4 py-2.5 bg-civic-600 hover:bg-civic-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors shadow-sm flex items-center gap-2"
          >
            <span>Review Complaints</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard
          title="Total Filed"
          value={metrics?.total || 0}
          subtitle="All-time complaints"
          icon={FileText}
          color="slate"
        />
        <StatCard
          title="Pending Review"
          value={metrics?.submitted || 0}
          subtitle="Awaiting verify"
          icon={Clock}
          color="amber"
        />
        <StatCard
          title="Verified"
          value={metrics?.verified || 0}
          subtitle="Cleared for dispatch"
          icon={Activity}
          color="blue"
        />
        <StatCard
          title="In Progress"
          value={metrics?.inProgress || 0}
          subtitle="Active field work"
          icon={TrendingUp}
          color="cyan"
        />
        <StatCard
          title="Resolved"
          value={metrics?.resolved || 0}
          subtitle={`${metrics?.resolutionRate || 0}% resolution rate`}
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          title="Rejected"
          value={metrics?.rejected || 0}
          subtitle="Out-of-scope"
          icon={AlertCircle}
          color="rose"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown Bar Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Complaints by Category</h3>
              <p className="text-xs text-slate-500">Distribution across municipal civic wings</p>
            </div>
          </div>
          <CategoryBarChart data={categoryStats || []} />
        </div>

        {/* Status Breakdown Pie Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Complaint Status Breakdown</h3>
              <p className="text-xs text-slate-500">Current state of grievances in the pipeline</p>
            </div>
          </div>
          <StatusPieChart data={statusStats || []} />
        </div>
      </div>

      {/* Bottom Grid: Department Summary & Live Audit Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Departments Performance */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Building2 className="w-4 h-4 text-civic-600" />
              Active Departments ({departments?.length || 0})
            </h3>
            <Link
              to="/admin/management"
              className="text-xs font-bold text-civic-600 hover:underline"
            >
              Manage
            </Link>
          </div>

          <div className="space-y-3">
            {(departments || []).map((dept) => (
              <div
                key={dept.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] font-bold px-1.5 py-0.2 bg-slate-200 text-slate-700 rounded">
                      {dept.code}
                    </span>
                    <span className="font-bold text-slate-800">{dept.name}</span>
                  </div>
                  <p className="text-slate-500 text-[11px] mt-0.5">
                    {dept.officersCount} assigned officer{dept.officersCount !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className="text-right">
                  <span className="font-bold text-slate-900">{dept.complaintsCount}</span>
                  <span className="text-slate-400 text-[10px] block">tasks</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Audit Activity Log */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Activity className="w-4 h-4 text-civic-600" />
              Live Audit Trail & Status Transitions
            </h3>
            <span className="text-[11px] text-slate-400 font-medium">Last 8 logged events</span>
          </div>

          <div className="space-y-3">
            {(recentActivity || []).map((act) => (
              <div
                key={act.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-civic-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {act.trackingId}
                    </span>
                    <StatusBadge status={act.toStatus} size="sm" />
                    <span className="font-bold text-slate-800 line-clamp-1 max-w-[200px]">
                      {act.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-1 italic">
                    "{act.remarks || 'Status update logged'}"
                  </p>
                </div>

                <div className="text-right text-[11px] text-slate-400">
                  <span className="font-medium text-slate-600 block">{act.actorName}</span>
                  <span>{formatDate(act.timestamp)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
