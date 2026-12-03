import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, LogIn, Key, Mail, Sparkles, UserCheck } from 'lucide-react';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;

    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);

    if (result.success) {
      if (from) {
        navigate(from, { replace: true });
      } else {
        const { role } = result.user;
        if (role === 'ADMIN') navigate('/admin/dashboard');
        else if (role === 'OFFICER') navigate('/officer/dashboard');
        else navigate('/citizen/complaints');
      }
    }
  };

  const fillCredentials = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-civic-600 mx-auto flex items-center justify-center text-white shadow-lg shadow-civic-500/30 mb-3">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Municipal Portal Sign In</h2>
          <p className="text-xs text-slate-500 mt-1">
            Access citizen reporting, administrative verification, or department resolution
          </p>
        </div>

        {/* Login Form */}
        <div className="bg-white p-7 rounded-2xl border border-slate-200/80 shadow-md">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-civic-500/20 focus:border-civic-500 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Password
              </label>
              <div className="relative">
                <Key className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-civic-500/20 focus:border-civic-500 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-civic-600 hover:bg-civic-700 text-white font-bold text-sm rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <LogIn className="w-4 h-4" />
              {submitting ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-5 text-center text-xs text-slate-500">
            Don't have a citizen account?{' '}
            <Link to="/register" className="font-bold text-civic-600 hover:underline">
              Register here (16+)
            </Link>
          </div>
        </div>

        {/* Quick Demo Credentials Autofill */}
        <div className="bg-slate-100/80 p-5 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-1.5 mb-3">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              1-Click Demo Accounts
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => fillCredentials('admin@scgs.gov', 'Admin@123')}
              className="p-2.5 bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-300 rounded-xl text-left transition-all group"
            >
              <p className="font-bold text-rose-700 flex items-center justify-between">
                <span>Super Admin</span>
                <span className="text-[10px] px-1.5 py-0.2 bg-rose-100 rounded">Admin</span>
              </p>
              <p className="text-[11px] text-slate-500 font-mono mt-0.5 truncate">admin@scgs.gov</p>
            </button>

            <button
              type="button"
              onClick={() => fillCredentials('officer.roads@scgs.gov', 'Officer@123')}
              className="p-2.5 bg-white hover:bg-purple-50 border border-slate-200 hover:border-purple-300 rounded-xl text-left transition-all"
            >
              <p className="font-bold text-purple-700 flex items-center justify-between">
                <span>Roads Officer</span>
                <span className="text-[10px] px-1.5 py-0.2 bg-purple-100 rounded">RDS</span>
              </p>
              <p className="text-[11px] text-slate-500 font-mono mt-0.5 truncate">officer.roads@scgs.gov</p>
            </button>

            <button
              type="button"
              onClick={() => fillCredentials('officer.water@scgs.gov', 'Officer@123')}
              className="p-2.5 bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl text-left transition-all"
            >
              <p className="font-bold text-blue-700 flex items-center justify-between">
                <span>Water Officer</span>
                <span className="text-[10px] px-1.5 py-0.2 bg-blue-100 rounded">WTR</span>
              </p>
              <p className="text-[11px] text-slate-500 font-mono mt-0.5 truncate">officer.water@scgs.gov</p>
            </button>

            <button
              type="button"
              onClick={() => fillCredentials('officer.electricity@scgs.gov', 'Officer@123')}
              className="p-2.5 bg-white hover:bg-amber-50 border border-slate-200 hover:border-amber-300 rounded-xl text-left transition-all"
            >
              <p className="font-bold text-amber-700 flex items-center justify-between">
                <span>Power Officer</span>
                <span className="text-[10px] px-1.5 py-0.2 bg-amber-100 rounded">ELE</span>
              </p>
              <p className="text-[11px] text-slate-500 font-mono mt-0.5 truncate">officer.electricity@scgs.gov</p>
            </button>

            <button
              type="button"
              onClick={() => fillCredentials('rahul@example.com', 'Citizen@123')}
              className="p-2.5 bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 rounded-xl text-left transition-all"
            >
              <p className="font-bold text-emerald-700 flex items-center justify-between">
                <span>Rahul Sharma</span>
                <span className="text-[10px] px-1.5 py-0.2 bg-emerald-100 rounded">Citizen</span>
              </p>
              <p className="text-[11px] text-slate-500 font-mono mt-0.5 truncate">rahul@example.com</p>
            </button>

            <button
              type="button"
              onClick={() => fillCredentials('priya@example.com', 'Citizen@123')}
              className="p-2.5 bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 rounded-xl text-left transition-all"
            >
              <p className="font-bold text-emerald-700 flex items-center justify-between">
                <span>Priya Patel</span>
                <span className="text-[10px] px-1.5 py-0.2 bg-emerald-100 rounded">Citizen</span>
              </p>
              <p className="text-[11px] text-slate-500 font-mono mt-0.5 truncate">priya@example.com</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
