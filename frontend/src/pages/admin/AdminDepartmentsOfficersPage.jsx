import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Building2,
  Users,
  PlusCircle,
  Edit2,
  CheckCircle,
  XCircle,
  Mail,
  Phone,
  Shield,
  Key,
  X,
  RefreshCw,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminDepartmentsOfficersPage = () => {
  const [activeTab, setActiveTab] = useState('DEPARTMENTS'); // DEPARTMENTS or OFFICERS
  const [departments, setDepartments] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Department Modal State
  const [deptModal, setDeptModal] = useState({
    open: false,
    isEdit: false,
    id: null,
    name: '',
    code: '',
    description: '',
    isActive: true,
  });

  // Officer Modal State
  const [officerModal, setOfficerModal] = useState({
    open: false,
    isEdit: false,
    id: null,
    name: '',
    email: '',
    password: '',
    phone: '',
    departmentId: '',
    isActive: true,
  });

  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [deptRes, offRes] = await Promise.all([
        api.get('/admin/departments'),
        api.get('/admin/officers'),
      ]);
      if (deptRes.data.success) setDepartments(deptRes.data.departments);
      if (offRes.data.success) setOfficers(offRes.data.officers);
    } catch (error) {
      toast.error('Failed to load departments and officers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Department Handlers
  const handleDeptSubmit = async (e) => {
    e.preventDefault();
    if (!deptModal.name || !deptModal.code) {
      toast.error('Name and code are required.');
      return;
    }

    setSaving(true);
    try {
      if (deptModal.isEdit) {
        await api.put(`/admin/departments/${deptModal.id}`, {
          name: deptModal.name,
          code: deptModal.code,
          description: deptModal.description,
          isActive: deptModal.isActive,
        });
        toast.success('Department updated successfully.');
      } else {
        await api.post('/admin/departments', {
          name: deptModal.name,
          code: deptModal.code,
          description: deptModal.description,
        });
        toast.success('Department created successfully.');
      }
      setDeptModal({ open: false, isEdit: false, id: null, name: '', code: '', description: '', isActive: true });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save department.');
    } finally {
      setSaving(false);
    }
  };

  const toggleDeptStatus = async (dept) => {
    try {
      await api.put(`/admin/departments/${dept.id}`, {
        isActive: !dept.isActive,
      });
      toast.success(`Department ${dept.isActive ? 'deactivated' : 'activated'}.`);
      fetchData();
    } catch (error) {
      toast.error('Failed to update status.');
    }
  };

  // Officer Handlers
  const handleOfficerSubmit = async (e) => {
    e.preventDefault();
    if (!officerModal.name || !officerModal.departmentId || (!officerModal.isEdit && (!officerModal.email || !officerModal.password))) {
      toast.error('Please fill all required fields.');
      return;
    }

    setSaving(true);
    try {
      if (officerModal.isEdit) {
        await api.put(`/admin/officers/${officerModal.id}`, {
          name: officerModal.name,
          departmentId: officerModal.departmentId,
          phone: officerModal.phone,
          isActive: officerModal.isActive,
          password: officerModal.password || undefined,
        });
        toast.success('Officer updated successfully.');
      } else {
        await api.post('/admin/officers', {
          name: officerModal.name,
          email: officerModal.email,
          password: officerModal.password,
          departmentId: officerModal.departmentId,
          phone: officerModal.phone,
        });
        toast.success('Officer account created successfully.');
      }
      setOfficerModal({
        open: false,
        isEdit: false,
        id: null,
        name: '',
        email: '',
        password: '',
        phone: '',
        departmentId: '',
        isActive: true,
      });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save officer.');
    } finally {
      setSaving(false);
    }
  };

  const toggleOfficerStatus = async (off) => {
    try {
      await api.put(`/admin/officers/${off.id}`, {
        isActive: !off.isActive,
      });
      toast.success(`Officer ${off.isActive ? 'deactivated' : 'activated'}.`);
      fetchData();
    } catch (error) {
      toast.error('Failed to update status.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <Building2 className="w-7 h-7 text-civic-600" />
            Departments & Officers Administration
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Configure municipal wings, manage field officers, and toggle operational status.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchData}
            className="p-2.5 border border-slate-300 hover:bg-slate-50 rounded-xl text-slate-600 transition-colors"
            title="Refresh records"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {activeTab === 'DEPARTMENTS' ? (
            <button
              onClick={() =>
                setDeptModal({
                  open: true,
                  isEdit: false,
                  id: null,
                  name: '',
                  code: '',
                  description: '',
                  isActive: true,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-civic-600 hover:bg-civic-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors shadow-sm"
            >
              <PlusCircle className="w-4 h-4" />
              Add Department
            </button>
          ) : (
            <button
              onClick={() =>
                setOfficerModal({
                  open: true,
                  isEdit: false,
                  id: null,
                  name: '',
                  email: '',
                  password: '',
                  phone: '',
                  departmentId: departments[0]?.id || '',
                  isActive: true,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-civic-600 hover:bg-civic-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors shadow-sm"
            >
              <PlusCircle className="w-4 h-4" />
              Add Officer
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('DEPARTMENTS')}
          className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'DEPARTMENTS'
              ? 'border-civic-600 text-civic-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building2 className="w-4 h-4" />
          Municipal Departments ({departments.length})
        </button>

        <button
          onClick={() => setActiveTab('OFFICERS')}
          className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === 'OFFICERS'
              ? 'border-civic-600 text-civic-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          Department Officers ({officers.length})
        </button>
      </div>

      {/* Tab 1: Departments Table */}
      {activeTab === 'DEPARTMENTS' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          {loading ? (
            <div className="py-20 text-center text-xs text-slate-400">Loading departments...</div>
          ) : departments.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-500">No departments configured yet.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Code</th>
                  <th className="py-3.5 px-4">Department Name</th>
                  <th className="py-3.5 px-4">Description</th>
                  <th className="py-3.5 px-4">Officers</th>
                  <th className="py-3.5 px-4">Complaints</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {departments.map((dept) => (
                  <tr key={dept.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-civic-700">{dept.code}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">{dept.name}</td>
                    <td className="py-3.5 px-4 text-slate-500 max-w-xs truncate">{dept.description || '—'}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">{dept._count?.officers || 0}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">{dept._count?.complaints || 0}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          dept.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${dept.isActive ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                        {dept.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() =>
                            setDeptModal({
                              open: true,
                              isEdit: true,
                              id: dept.id,
                              name: dept.name,
                              code: dept.code,
                              description: dept.description || '',
                              isActive: dept.isActive,
                            })
                          }
                          className="p-1.5 text-slate-500 hover:text-civic-600 hover:bg-slate-100 rounded-lg transition-colors"
                          title="Edit department"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => toggleDeptStatus(dept)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-colors ${
                            dept.isActive
                              ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                          }`}
                        >
                          {dept.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Tab 2: Officers Table */}
      {activeTab === 'OFFICERS' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          {loading ? (
            <div className="py-20 text-center text-xs text-slate-400">Loading officers...</div>
          ) : officers.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-500">No officers found.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Officer Name</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">Assigned Department</th>
                  <th className="py-3.5 px-4">Phone</th>
                  <th className="py-3.5 px-4">Assigned Tasks</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {officers.map((off) => (
                  <tr key={off.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900">{off.name}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">{off.email}</td>
                    <td className="py-3.5 px-4 font-medium text-slate-800">
                      {off.department?.name ? (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="font-mono text-[10px] px-1 bg-slate-200 rounded">
                            {off.department.code}
                          </span>
                          {off.department.name}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">{off.phone || '—'}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      {off._count?.assignedComplaints || 0}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          off.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${off.isActive ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                        {off.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() =>
                            setOfficerModal({
                              open: true,
                              isEdit: true,
                              id: off.id,
                              name: off.name,
                              email: off.email,
                              password: '',
                              phone: off.phone || '',
                              departmentId: off.departmentId || '',
                              isActive: off.isActive,
                            })
                          }
                          className="p-1.5 text-slate-500 hover:text-civic-600 hover:bg-slate-100 rounded-lg transition-colors"
                          title="Edit officer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => toggleOfficerStatus(off)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-colors ${
                            off.isActive
                              ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                          }`}
                        >
                          {off.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Department Modal */}
      {deptModal.open && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">
                {deptModal.isEdit ? 'Edit Department' : 'Create New Department'}
              </h3>
              <button
                onClick={() => setDeptModal((prev) => ({ ...prev, open: false }))}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleDeptSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Department Name *</label>
                <input
                  type="text"
                  required
                  value={deptModal.name}
                  onChange={(e) => setDeptModal((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Health & Sanitation"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-civic-500/20"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Unique Code * (e.g. HLT)</label>
                <input
                  type="text"
                  required
                  value={deptModal.code}
                  onChange={(e) => setDeptModal((prev) => ({ ...prev, code: e.target.value.toUpperCase() }))}
                  placeholder="HLT"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-civic-500/20"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description (Optional)</label>
                <textarea
                  rows={3}
                  value={deptModal.description}
                  onChange={(e) => setDeptModal((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Responsibilities and civic scope..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-civic-500/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeptModal((prev) => ({ ...prev, open: false }))}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-50 rounded-xl font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-civic-600 hover:bg-civic-700 text-white rounded-xl font-bold shadow-xs disabled:opacity-50"
                >
                  {saving ? 'Saving...' : deptModal.isEdit ? 'Save Changes' : 'Create Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Officer Modal */}
      {officerModal.open && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">
                {officerModal.isEdit ? 'Edit Department Officer' : 'Add Department Officer'}
              </h3>
              <button
                onClick={() => setOfficerModal((prev) => ({ ...prev, open: false }))}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleOfficerSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Officer Name *</label>
                <input
                  type="text"
                  required
                  value={officerModal.name}
                  onChange={(e) => setOfficerModal((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-civic-500/20"
                />
              </div>

              {!officerModal.isEdit && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={officerModal.email}
                    onChange={(e) => setOfficerModal((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder="officer.name@scgs.gov"
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-civic-500/20"
                  />
                </div>
              )}

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {officerModal.isEdit ? 'Reset Password (Leave blank to keep current)' : 'Password *'}
                </label>
                <input
                  type="password"
                  required={!officerModal.isEdit}
                  minLength={6}
                  value={officerModal.password}
                  onChange={(e) => setOfficerModal((prev) => ({ ...prev, password: e.target.value }))}
                  placeholder="••••••••"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-civic-500/20"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Assign to Department *</label>
                <select
                  required
                  value={officerModal.departmentId}
                  onChange={(e) => setOfficerModal((prev) => ({ ...prev, departmentId: e.target.value }))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-civic-500/20"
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

              <div>
                <label className="block font-bold text-slate-700 mb-1">Phone Number (Optional)</label>
                <input
                  type="tel"
                  value={officerModal.phone}
                  onChange={(e) => setOfficerModal((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="+91 98765 43210"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-civic-500/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOfficerModal((prev) => ({ ...prev, open: false }))}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-50 rounded-xl font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-civic-600 hover:bg-civic-700 text-white rounded-xl font-bold shadow-xs disabled:opacity-50"
                >
                  {saving ? 'Saving...' : officerModal.isEdit ? 'Save Changes' : 'Create Officer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
