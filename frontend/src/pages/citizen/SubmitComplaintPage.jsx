import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { LocationPicker } from '../../components/maps/LocationPicker';
import { CATEGORIES } from '../../utils/constants';
import {
  PlusCircle,
  Upload,
  X,
  MapPin,
  CheckCircle2,
  Copy,
  Check,
  ArrowRight,
  AlertCircle,
  FileText,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const SubmitComplaintPage = () => {
  const [formData, setFormData] = useState({
    title: '',
    category: 'ROADS',
    description: '',
    address: '',
    latitude: 12.9716,
    longitude: 77.5946,
  });

  const [files, setFiles] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [createdComplaint, setCreatedComplaint] = useState(null);
  const [copied, setCopied] = useState(false);

  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLocationChange = (lat, lng) => {
    setFormData((prev) => ({ ...prev, latitude: lat, longitude: lng }));
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (files.length + selectedFiles.length > 3) {
      toast.error('You can upload a maximum of 3 photos per complaint.');
      return;
    }

    // Check size limit: 5MB
    for (const file of selectedFiles) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`"${file.name}" exceeds 5MB limit.`);
        return;
      }
    }

    const newFiles = [...files, ...selectedFiles].slice(0, 3);
    setFiles(newFiles);

    // Generate previews
    const newPreviews = newFiles.map((file) => URL.createObjectURL(file));
    setFilePreviews(newPreviews);
  };

  const handleRemoveFile = (index) => {
    const updatedFiles = files.filter((_, i) => i !== index);
    const updatedPreviews = filePreviews.filter((_, i) => i !== index);
    setFiles(updatedFiles);
    setFilePreviews(updatedPreviews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error('Please enter a descriptive grievance title.');
      return;
    }

    if (!formData.description.trim()) {
      toast.error('Please describe the problem details.');
      return;
    }

    setSubmitting(true);
    try {
      const data = new FormData();
      data.append('title', formData.title.trim());
      data.append('category', formData.category);
      data.append('description', formData.description.trim());
      data.append('address', formData.address.trim());
      data.append('latitude', formData.latitude);
      data.append('longitude', formData.longitude);

      files.forEach((file) => {
        data.append('images', file);
      });

      const res = await api.post('/complaints', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        toast.success('Grievance registered successfully!');
        setCreatedComplaint(res.data.complaint);
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to submit grievance. Please try again.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyId = () => {
    if (createdComplaint?.trackingId) {
      navigator.clipboard.writeText(createdComplaint.trackingId);
      setCopied(true);
      toast.success('Complaint ID copied!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Title */}
      <div className="mb-8 text-center sm:text-left">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center justify-center sm:justify-start gap-2.5">
          <PlusCircle className="w-7 h-7 text-civic-600" />
          Report a Public Grievance
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Submit defect details with photographic evidence and precise GPS coordinates for rapid departmental resolution.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-md p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Category & Title */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Grievance Category *
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-civic-500/20 focus:border-civic-500 font-medium"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Complaint Title *
              </label>
              <input
                type="text"
                name="title"
                required
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g. Hazardous pothole opposite Community Hall"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-civic-500/20 focus:border-civic-500"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Detailed Description *
            </label>
            <textarea
              name="description"
              required
              rows={4}
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe what is broken, how long it has been an issue, and any safety hazards..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-civic-500/20 focus:border-civic-500 leading-relaxed"
            />
          </div>

          {/* Address / Landmark */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Address / Nearest Landmark (Optional)
            </label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              placeholder="e.g. 14th Cross, near Gandhi Statue, Malleshwaram"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-civic-500/20 focus:border-civic-500"
            />
          </div>

          {/* Map Location Picker */}
          <div className="pt-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Incident Location Pin *
            </label>
            <p className="text-xs text-slate-500 mb-2">
              Click on the map or use the GPS button to set the exact spot for field officers.
            </p>
            <LocationPicker
              latitude={formData.latitude}
              longitude={formData.longitude}
              onLocationChange={handleLocationChange}
            />
          </div>

          {/* Photo Upload (up to 3) */}
          <div className="pt-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Upload Photos (Optional, up to 3 images, max 5MB each)
            </label>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              {filePreviews.map((preview, index) => (
                <div key={index} className="relative w-24 h-24 rounded-xl overflow-hidden border border-slate-300 shadow-xs group">
                  <img src={preview} alt="Upload preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleRemoveFile(index)}
                    className="absolute top-1 right-1 p-1 bg-rose-600 text-white rounded-full hover:bg-rose-700 transition-colors shadow-sm"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}

              {files.length < 3 && (
                <label className="w-24 h-24 rounded-xl border-2 border-dashed border-slate-300 hover:border-civic-500 bg-slate-50 hover:bg-civic-50/50 flex flex-col items-center justify-center cursor-pointer transition-colors p-2 text-center">
                  <Upload className="w-5 h-5 text-slate-400 mb-1" />
                  <span className="text-[10px] font-bold text-slate-600">Add Photo</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <Link
              to="/citizen/complaints"
              className="px-5 py-2.5 border border-slate-300 hover:bg-slate-50 rounded-xl text-sm font-semibold text-slate-700 transition-colors"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-civic-600 hover:bg-civic-700 text-white font-bold text-sm rounded-xl shadow-md transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <PlusCircle className="w-4 h-4" />
              {submitting ? 'Registering Grievance...' : 'Submit Grievance'}
            </button>
          </div>
        </form>
      </div>

      {/* Success Modal */}
      {createdComplaint && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl border border-slate-200">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h3 className="text-xl font-black text-slate-900 tracking-tight">
              Grievance Successfully Registered!
            </h3>

            <p className="text-xs text-slate-600 leading-relaxed">
              Your complaint has been logged and queued for administrative verification. Please save your unique tracking ID:
            </p>

            <div className="p-3 bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-between">
              <span className="font-mono text-base font-extrabold text-civic-800">
                {createdComplaint.trackingId}
              </span>
              <button
                onClick={handleCopyId}
                className="p-1.5 hover:bg-white rounded-lg transition-colors text-slate-600"
                title="Copy tracking ID"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            <div className="pt-3 flex flex-col gap-2">
              <Link
                to={`/track?id=${encodeURIComponent(createdComplaint.trackingId)}`}
                className="w-full py-2.5 bg-civic-600 hover:bg-civic-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-colors shadow-sm flex items-center justify-center gap-1.5"
              >
                View Live Tracker
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/citizen/complaints"
                className="w-full py-2.5 border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl transition-colors"
              >
                Go to My Complaints
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
