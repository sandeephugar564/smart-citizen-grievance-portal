import React from 'react';
import { ShieldCheck, Phone, Mail, MapPin, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand info */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-civic-500 flex items-center justify-center text-white">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="font-bold text-white text-base">SCGS Portal</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Smart Citizen Grievance System — empowering citizens aged 16+ to report public infrastructure and municipal issues transparently.
            </p>
            <div className="text-[11px] text-slate-500">
              ISO 9001:2015 Certified Municipal Grievance Architecture
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Quick Navigation</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="hover:text-white transition-colors">Portal Home</Link>
              </li>
              <li>
                <Link to="/track" className="hover:text-white transition-colors">Track Complaint Status</Link>
              </li>
              <li>
                <Link to="/citizen/submit" className="hover:text-white transition-colors">Submit Civic Grievance</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">Staff & Citizen Login</Link>
              </li>
            </ul>
          </div>

          {/* Citizen rights & categories */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Civic Categories</h4>
            <ul className="space-y-2 text-xs">
              <li className="text-slate-400">Roads & Potholes</li>
              <li className="text-slate-400">Drinking Water & Pipeline Bursts</li>
              <li className="text-slate-400">Streetlights & Transformer Safety</li>
              <li className="text-slate-400">Garbage Clearance & Sanitation</li>
            </ul>
          </div>

          {/* Emergency & Support */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Municipal Helpline</h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-civic-400" />
                <span>Toll-Free Helpline: 1800-425-SCGS</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-civic-400" />
                <span>grievances@scgs.gov</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-civic-400 mt-0.5" />
                <span>Municipal Corporation Headquarters, Civic Center</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© 2026 Smart Citizen Grievance System. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Built for Transparent Civic Governance
          </p>
        </div>
      </div>
    </footer>
  );
};
