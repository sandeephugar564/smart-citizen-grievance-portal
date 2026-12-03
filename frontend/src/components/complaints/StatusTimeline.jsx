import React from 'react';
import { StatusBadge } from '../common/StatusBadge';
import { CheckCircle2, Clock, User, MessageSquare, AlertCircle, Image as ImageIcon } from 'lucide-react';

export const StatusTimeline = ({ history = [], currentStatus }) => {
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

  const getActorRoleBadge = (role) => {
    switch (role) {
      case 'ADMIN':
        return <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-rose-100 text-rose-700">Administrator</span>;
      case 'OFFICER':
        return <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-purple-100 text-purple-700">Department Officer</span>;
      default:
        return <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">Citizen</span>;
    }
  };

  return (
    <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
      {history.map((item, idx) => {
        const isLatest = idx === history.length - 1;
        const isRejected = item.toStatus === 'REJECTED';
        const isResolved = item.toStatus === 'RESOLVED';

        return (
          <div key={item.id || idx} className="relative group">
            {/* Timeline node icon */}
            <div
              className={`absolute -left-6 top-1 w-5 h-5 rounded-full border-2 flex items-center justify-center bg-white ${
                isRejected
                  ? 'border-rose-500 text-rose-500'
                  : isResolved
                  ? 'border-emerald-500 text-emerald-500'
                  : isLatest
                  ? 'border-civic-500 text-civic-500'
                  : 'border-slate-300 text-slate-400'
              }`}
            >
              {isResolved ? (
                <CheckCircle2 className="w-3 h-3 fill-emerald-500 text-white" />
              ) : isRejected ? (
                <AlertCircle className="w-3 h-3 fill-rose-500 text-white" />
              ) : (
                <div className={`w-2 h-2 rounded-full ${isLatest ? 'bg-civic-500' : 'bg-slate-300'}`} />
              )}
            </div>

            {/* Content card */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <StatusBadge status={item.toStatus} size="sm" />
                  {item.fromStatus && (
                    <span className="text-xs text-slate-400">
                      (from {item.fromStatus})
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 text-xs text-slate-400">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{formatDate(item.createdAt || item.timestamp)}</span>
                </div>
              </div>

              {/* Actor details */}
              <div className="flex items-center gap-2 mb-2 text-xs text-slate-600">
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-semibold text-slate-700">{item.actorName || 'System'}</span>
                {getActorRoleBadge(item.actorRole)}
              </div>

              {/* Remarks */}
              {item.remarks && (
                <div className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-100 flex items-start gap-2">
                  <MessageSquare className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                  <p className="leading-relaxed">{item.remarks}</p>
                </div>
              )}

              {/* Resolution / Attached Photo */}
              {item.photoUrl && (
                <div className="mt-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 mb-1.5 flex items-center gap-1">
                    <ImageIcon className="w-3 h-3" />
                    Resolution Proof Photo:
                  </p>
                  <a
                    href={item.photoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block group overflow-hidden rounded-lg border border-emerald-200"
                  >
                    <img
                      src={item.photoUrl}
                      alt="Resolution verification"
                      className="w-36 h-24 object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  </a>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
