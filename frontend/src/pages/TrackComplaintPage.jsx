import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../services/api';
import { StatusBadge } from '../components/common/StatusBadge';
import { StatusTimeline } from '../components/complaints/StatusTimeline';
import { LocationViewer } from '../components/maps/LocationViewer';
import { CATEGORIES, LIFECYCLE_STEPS, STATUS_META } from '../utils/constants';
import {
  Search,
  MapPin,
  Calendar,
  Building2,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  Clock,
  ArrowLeft,
  Share2,
  Check,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const TrackComplaintPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialId = searchParams.get('id') || '';

  const [trackingId, setTrackingId] = useState(initialId);
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialId) {
      fetchComplaint(initialId);
    }
  }, [initialId]);

  const fetchComplaint = async (idToSearch) => {
    if (!idToSearch || !idToSearch.trim()) return;

    setLoading(true);
    setSearched(true);
    try {
      const res = await api.get(`/complaints/track/${encodeURIComponent(idToSearch.trim())}`);
      if (res.data.success) {
        setComplaint(res.data.complaint);
      }
    } catch (error) {
      setComplaint(null);
      const msg = error.response?.data?.message || 'Complaint not found. Please verify the ID.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (trackingId.trim()) {
      setSearchParams({ id: trackingId.trim() });
      fetchComplaint(trackingId.trim());
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    toast.success('Complaint tracking link copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const categoryMeta = complaint ? CATEGORIES.find((c) => c.id === complaint.category) : null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Search Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Public Grievance Tracker</h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Track the live resolution lifecycle of any municipal complaint filed across the city.
        </p>

        <form onSubmit={handleSearchSubmit} className="pt-2 flex items-center gap-2 max-w-lg mx-auto">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="e.g. SCGS-2026-000101"
              value={trackingId}
              onChange={(e) => setTrackingId(e.target.value)}
              className="w-full pl-10 pr-3 py-2.5 bg-white border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-civic-500/20 focus:border-civic-500 shadow-xs font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 bg-civic-600 hover:bg-civic-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors shadow-sm disabled:opacity-50"
          >
            {loading ? 'Searching...' : 'Track'}
          </button>
        </form>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="py-16 text-center">
          <div className="w-10 h-10 border-4 border-civic-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-slate-500 font-medium">Fetching complaint status and audit trail...</p>
        </div>
      )}

      {/* Complaint Details Card */}
      {!loading && complaint && (
        <div className="space-y-6">
          {/* Main overview card */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-md p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-mono text-xs font-black text-civic-800 bg-civic-50 px-3 py-1 rounded-lg border border-civic-200">
                    {complaint.trackingId}
                  </span>
                  <StatusBadge status={complaint.status} size="lg" />
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {complaint.title}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Share Tracker'}
                </button>
              </div>
            </div>

            {/* Lifecycle progress bar */}
            {complaint.status !== 'REJECTED' && (
              <div className="py-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
                  Resolution Progress Flow
                </p>
                <div className="grid grid-cols-5 gap-2">
                  {LIFECYCLE_STEPS.map((step, idx) => {
                    const currentStepNum = STATUS_META[complaint.status]?.step || 1;
                    const thisStepNum = idx + 1;
                    const isCompleted = thisStepNum <= currentStepNum;
                    const isCurrent = thisStepNum === currentStepNum;

                    return (
                      <div key={step.key} className="text-center">
                        <div
                          className={`h-2 rounded-full mb-2 transition-all ${
                            isCompleted ? 'bg-civic-600' : 'bg-slate-200'
                          } ${isCurrent ? 'ring-2 ring-civic-400 ring-offset-2' : ''}`}
                        />
                        <p className={`text-[11px] font-bold ${isCompleted ? 'text-slate-800' : 'text-slate-400'}`}>
                          {step.title}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Rejection Alert if REJECTED */}
            {complaint.status === 'REJECTED' && (
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-xs text-rose-800 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm">Grievance Rejected by Municipal Authority</h4>
                  <p className="mt-1 leading-relaxed">
                    <strong>Reason:</strong> {complaint.rejectionReason || 'Non-jurisdictional civic request.'}
                  </p>
                </div>
              </div>
            )}

            {/* Resolution Banner if RESOLVED */}
            {complaint.status === 'RESOLVED' && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 text-xs text-emerald-900 space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <h4 className="font-bold text-sm">Grievance Successfully Resolved & Verified on Site</h4>
                </div>
                {complaint.resolutionDetails && (
                  <p className="leading-relaxed bg-white/70 p-3 rounded-lg border border-emerald-100">
                    <strong>Officer Resolution Summary:</strong> {complaint.resolutionDetails}
                  </p>
                )}
                {complaint.resolvedPhotoUrl && (
                  <div className="pt-2">
                    <p className="font-bold text-[11px] uppercase tracking-wider text-emerald-800 mb-2">
                      Resolution Verification Proof:
                    </p>
                    <a
                      href={complaint.resolvedPhotoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block rounded-xl overflow-hidden border-2 border-emerald-300 shadow-sm"
                    >
                      <img
                        src={complaint.resolvedPhotoUrl}
                        alt="Resolution proof"
                        className="w-48 h-32 object-cover hover:scale-105 transition-transform"
                      />
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* Grid details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Description</h4>
                  <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                    {complaint.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <span className="text-slate-400 block mb-0.5">Category</span>
                    <span className="font-bold text-slate-800">{categoryMeta?.label || complaint.category}</span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <span className="text-slate-400 block mb-0.5">Assigned Department</span>
                    <span className="font-bold text-slate-800">
                      {complaint.department?.name || 'Awaiting Assignment'}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <span className="text-slate-400 block mb-0.5">Date Submitted</span>
                    <span className="font-semibold text-slate-800">{formatDate(complaint.createdAt)}</span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <span className="text-slate-400 block mb-0.5">Last Updated</span>
                    <span className="font-semibold text-slate-800">{formatDate(complaint.updatedAt)}</span>
                  </div>
                </div>

                {/* Citizen Submitted Photos */}
                {complaint.images && complaint.images.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5" />
                      Citizen Photos ({complaint.images.length})
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {complaint.images.map((img, i) => (
                        <a
                          key={img.id || i}
                          href={img.imageUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-xl overflow-hidden border border-slate-200 group"
                        >
                          <img
                            src={img.imageUrl}
                            alt={`Grievance attachment ${i + 1}`}
                            className="w-24 h-20 object-cover group-hover:scale-105 transition-transform"
                          />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Map & Location */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <h4 className="font-bold uppercase tracking-wider text-slate-400">Incident Location</h4>
                  {complaint.address && (
                    <span className="text-slate-600 truncate max-w-[250px]">{complaint.address}</span>
                  )}
                </div>

                <LocationViewer
                  latitude={complaint.latitude}
                  longitude={complaint.longitude}
                  title={complaint.title}
                  address={complaint.address}
                  height="h-72"
                />
              </div>
            </div>
          </div>

          {/* Chronological Status Audit Timeline */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-md p-6 sm:p-8 space-y-4">
            <h3 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Clock className="w-4 h-4 text-civic-600" />
              Complete Action & Resolution Audit Trail
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Immutable chronological record of each status modification, actor, and official remarks.
            </p>

            <StatusTimeline history={complaint.timeline || []} currentStatus={complaint.status} />
          </div>
        </div>
      )}

      {/* No complaint found message */}
      {!loading && searched && !complaint && (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-md mx-auto space-y-3">
          <AlertCircle className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="font-bold text-slate-800 text-base">No Grievance Record Found</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            We couldn't locate any complaint matching ID <strong className="font-mono text-slate-700">{trackingId}</strong>.
            Please check for typos or try one of the demo complaint IDs.
          </p>
          <div className="pt-2">
            <button
              onClick={() => {
                setTrackingId('SCGS-2026-000101');
                fetchComplaint('SCGS-2026-000101');
              }}
              className="text-xs font-bold text-civic-600 hover:underline"
            >
              Load Demo Record: SCGS-2026-000101
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
