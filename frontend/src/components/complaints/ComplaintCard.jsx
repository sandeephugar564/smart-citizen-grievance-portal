import React from 'react';
import { StatusBadge } from '../common/StatusBadge';
import { CATEGORIES } from '../../utils/constants';
import { Calendar, MapPin, Building2, ChevronRight, Image as ImageIcon } from 'lucide-react';

export const ComplaintCard = ({ complaint, onClick }) => {
  const categoryInfo = CATEGORIES.find((c) => c.id === complaint.category) || {
    label: complaint.category,
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const coverImage = complaint.images && complaint.images.length > 0 ? complaint.images[0].imageUrl : null;

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl border border-slate-200/90 hover:border-civic-300 shadow-xs hover:shadow-md transition-all cursor-pointer overflow-hidden flex flex-col group"
    >
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Header row: Tracking ID & Status */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="font-mono text-xs font-bold text-civic-700 bg-civic-50 px-2 py-0.5 rounded border border-civic-200">
              {complaint.trackingId}
            </span>
            <StatusBadge status={complaint.status} size="sm" />
          </div>

          {/* Title */}
          <h3 className="font-bold text-slate-900 group-hover:text-civic-600 transition-colors line-clamp-1 text-base mb-1.5">
            {complaint.title}
          </h3>

          {/* Category */}
          <p className="text-xs font-medium text-slate-500 mb-2">
            Category: <span className="text-slate-700 font-semibold">{categoryInfo.label}</span>
          </p>

          {/* Description Snippet */}
          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
            {complaint.description}
          </p>
        </div>

        {/* Details & Metadata */}
        <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
          {complaint.address && (
            <div className="flex items-center gap-1.5 text-slate-600 truncate">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{complaint.address}</span>
            </div>
          )}

          {complaint.department && (
            <div className="flex items-center gap-1.5 text-slate-600">
              <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{complaint.department.name}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <Calendar className="w-3 h-3" />
              <span>{formatDate(complaint.createdAt)}</span>
            </div>

            <div className="flex items-center gap-2">
              {complaint.images && complaint.images.length > 0 && (
                <span className="flex items-center gap-1 text-[11px] text-slate-400">
                  <ImageIcon className="w-3 h-3" />
                  {complaint.images.length}
                </span>
              )}
              <span className="text-xs font-semibold text-civic-600 flex items-center group-hover:translate-x-0.5 transition-transform">
                View Details
                <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
