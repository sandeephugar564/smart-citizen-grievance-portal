import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { CATEGORIES } from '../utils/constants';
import {
  ShieldCheck,
  Search,
  PlusCircle,
  CheckCircle2,
  Clock,
  Building,
  ArrowRight,
  MapPin,
  Camera,
  Users,
  CheckCircle,
  AlertTriangle,
  Construction,
  Droplets,
  Trees,
  Trash2,
  Waves,
  Zap,
  Bus,
  ShieldAlert,
  HelpCircle,
} from 'lucide-react';

const ICON_MAP = {
  Construction,
  Droplets,
  Trees,
  Trash2,
  Waves,
  Zap,
  Bus,
  ShieldAlert,
  HelpCircle,
};

export const LandingPage = () => {
  const [trackingInput, setTrackingInput] = useState('');
  const [stats, setStats] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/analytics/dashboard')
      .then((res) => {
        if (res.data.success) {
          setStats(res.data.metrics);
        }
      })
      .catch((err) => console.error('Failed to load metrics:', err));
  }, []);

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    if (trackingInput.trim()) {
      navigate(`/track?id=${encodeURIComponent(trackingInput.trim())}`);
    }
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-civic-900 via-civic-800 to-slate-900 text-white pt-16 pb-24">
        {/* Decorative background grid pattern */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-civic-700/50 border border-civic-600/50 text-civic-200 text-xs font-semibold mb-6 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            Official Civic Governance & Grievance Portal
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight">
            Transparent Resolution for a <span className="text-civic-400">Cleaner, Smarter</span> City
          </h1>

          <p className="mt-4 text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Citizens aged 16+ report potholes, water leaks, power hazards, and civic issues. Municipal authorities and ground officers resolve them with verified proof.
          </p>

          {/* Quick Tracking Search Box */}
          <div className="mt-8 max-w-xl mx-auto">
            <form onSubmit={handleTrackSubmit} className="relative flex items-center shadow-2xl rounded-2xl overflow-hidden bg-white/10 backdrop-blur-md border border-white/20 p-1.5">
              <Search className="w-5 h-5 text-slate-300 ml-3" />
              <input
                type="text"
                placeholder="Enter Complaint ID (e.g., SCGS-2026-000101)..."
                value={trackingInput}
                onChange={(e) => setTrackingInput(e.target.value)}
                className="w-full bg-transparent px-3 py-3 text-white placeholder-slate-400 text-sm focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 py-3 bg-civic-500 hover:bg-civic-600 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors shrink-0 shadow-md"
              >
                Track Status
              </button>
            </form>
            <p className="text-[12px] text-slate-400 mt-2">
              Try sample ID:{' '}
              <button
                type="button"
                onClick={() => setTrackingInput('SCGS-2026-000101')}
                className="underline hover:text-white transition-colors font-mono"
              >
                SCGS-2026-000101
              </button>
              {' '}or{' '}
              <button
                type="button"
                onClick={() => setTrackingInput('SCGS-2026-000102')}
                className="underline hover:text-white transition-colors font-mono"
              >
                SCGS-2026-000102
              </button>
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/citizen/submit"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-civic-500 hover:bg-civic-600 text-white font-bold text-sm shadow-lg shadow-civic-500/30 transition-all hover:-translate-y-0.5"
            >
              <PlusCircle className="w-5 h-5" />
              Submit Grievance Now
            </Link>

            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/20 backdrop-blur transition-colors"
            >
              Staff & Citizen Login
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Live Metrics Counter Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-white rounded-2xl p-6 shadow-xl border border-slate-200/80">
          <div className="text-center p-3 border-r border-slate-100 last:border-0">
            <p className="text-3xl font-black text-slate-900 tracking-tight">{stats ? stats.total : '10+'}</p>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-1">Total Grievances</p>
          </div>
          <div className="text-center p-3 border-r border-slate-100 last:border-0">
            <p className="text-3xl font-black text-emerald-600 tracking-tight">{stats ? stats.resolved : '4'}</p>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-1">Resolved on Site</p>
          </div>
          <div className="text-center p-3 border-r border-slate-100 last:border-0">
            <p className="text-3xl font-black text-civic-600 tracking-tight">{stats ? stats.activeWork : '4'}</p>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-1">Active Ground Crews</p>
          </div>
          <div className="text-center p-3">
            <p className="text-3xl font-black text-purple-600 tracking-tight">{stats ? `${stats.resolutionRate}%` : '85%'}</p>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-1">Citizen Resolution Rate</p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-xs font-bold uppercase tracking-wider text-civic-600 mb-2">Civic Workflow</h2>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            How Problems Get Fixed in 4 Transparent Steps
          </h3>
          <p className="text-sm text-slate-600 mt-2">
            Every step is logged with timestamps, assigned officers, and resolution photos.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs relative">
            <span className="w-8 h-8 rounded-full bg-civic-100 text-civic-700 font-extrabold text-sm flex items-center justify-center mb-4">
              1
            </span>
            <div className="p-3 bg-civic-50 rounded-xl w-fit mb-3 text-civic-600">
              <Camera className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-slate-900 text-base mb-1">Citizen Reports</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Citizens aged 16+ pinpoint the exact location on the interactive map and attach photos of the civic defect.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs relative">
            <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-extrabold text-sm flex items-center justify-center mb-4">
              2
            </span>
            <div className="p-3 bg-blue-50 rounded-xl w-fit mb-3 text-blue-600">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-slate-900 text-base mb-1">Admin Verification</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Municipal administrators verify the issue, reject out-of-scope disputes with written reasons, and route to the right department.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs relative">
            <span className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 font-extrabold text-sm flex items-center justify-center mb-4">
              3
            </span>
            <div className="p-3 bg-purple-50 rounded-xl w-fit mb-3 text-purple-600">
              <Building className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-slate-900 text-base mb-1">Officer Action</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Department officers (Roads, Water, Power) dispatch field crews to repair the pothole, leak, or electrical fault.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs relative">
            <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 font-extrabold text-sm flex items-center justify-center mb-4">
              4
            </span>
            <div className="p-3 bg-emerald-50 rounded-xl w-fit mb-3 text-emerald-600">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-slate-900 text-base mb-1">Verified Resolution</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              The officer uploads an on-site completion photo and resolution remarks. The citizen receives complete status closure.
            </p>
          </div>
        </div>
      </section>

      {/* 9 Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-xs font-bold uppercase tracking-wider text-civic-600 mb-2">Supported Categories</h2>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Comprehensive Municipal Coverage
          </h3>
          <p className="text-sm text-slate-600 mt-2">
            Select any category when filing your grievance for expedited departmental routing.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CATEGORIES.map((cat) => {
            const IconComponent = ICON_MAP[cat.icon] || HelpCircle;
            return (
              <div
                key={cat.id}
                className="bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-civic-400 hover:shadow-md transition-all group flex items-start gap-4"
              >
                <div className="p-3 rounded-xl bg-slate-50 group-hover:bg-civic-50 group-hover:text-civic-600 text-slate-700 transition-colors shrink-0">
                  <IconComponent className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 group-hover:text-civic-600 transition-colors text-sm">
                    {cat.label}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{cat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-civic-800 to-civic-900 rounded-3xl p-8 sm:p-12 text-white text-center shadow-xl relative overflow-hidden">
          <div className="max-w-2xl mx-auto relative z-10 space-y-4">
            <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Notice a problem in your neighborhood?
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              Don't wait for someone else. Report potholes, dark streetlights, drainage overflows, or broken park swings directly to civic authorities.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/citizen/submit"
                className="px-6 py-3.5 bg-white text-civic-800 hover:bg-slate-100 font-bold text-sm rounded-xl shadow-md transition-colors"
              >
                Report a Grievance Now
              </Link>
              <Link
                to="/register"
                className="px-6 py-3.5 bg-civic-700 hover:bg-civic-600 text-white font-semibold text-sm rounded-xl border border-civic-500 transition-colors"
              >
                Create Citizen Account (16+)
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
