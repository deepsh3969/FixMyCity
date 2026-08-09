import React, { useState, useEffect } from 'react';
import { MapPin, CalendarDays, MessageSquare, Send, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';

function SLATimer({ dueDate, status }: { dueDate: string, status: string }) {
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [isBreached, setIsBreached] = useState(false);

  useEffect(() => {
    if (status === 'Resolved') {
        setTimeLeft('Resolved');
        return;
    }

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const due = new Date(dueDate).getTime();
      const diff = due - now;

      if (diff <= 0) {
        setIsBreached(true);
        setTimeLeft('SLA Breached');
      } else {
        setIsBreached(false);
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [dueDate, status]);

  if (status === 'Resolved') return null;

  return (
    <div className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${isBreached ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-amber-100 text-amber-700 border border-amber-200'}`}>
        {isBreached ? <AlertCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
        {timeLeft}
    </div>
  );
}

export default function ComplaintCard({ complaint, user, onUpdate, actionPanel, layout = 'horizontal' }: { complaint: any, user: any, onUpdate: () => void, actionPanel?: React.ReactNode, layout?: 'horizontal' | 'vertical' }) {
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const getStatusBadge = (status: string) => {
    const baseStyle = "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase shadow-sm border";
    switch(status) {
      case 'Submitted': 
        return <span className={`${baseStyle} bg-rose-50 text-rose-700 border-rose-200`}>PENDING / TRIAGE</span>;
      case 'Assigned': 
        return <span className={`${baseStyle} bg-blue-50 text-blue-700 border-blue-200`}>ASSIGNED</span>;
      case 'In Progress': 
        return (
          <span className={`${baseStyle} bg-amber-50 text-amber-700 border-amber-200`}>
            <span className="relative flex h-2 w-2 mr-1">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
            IN PROGRESS
          </span>
        );
      case 'Resolved': 
        return <span className={`${baseStyle} bg-emerald-50 text-emerald-700 border-emerald-200`}>RESOLVED</span>;
      default: 
        return <span className={`${baseStyle} bg-gray-50 text-gray-700 border-gray-200`}>UNKNOWN</span>;
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    
    setSubmitting(true);
    try {
      await api.addComment(complaint._id, {
        userId: user._id,
        userName: user.name,
        userRole: user.role,
        text: newComment
      });
      setNewComment('');
      onUpdate();
    } catch (e) {
      console.error(e);
      alert("Failed to post comment.");
    } finally {
      setSubmitting(false);
    }
  };

  const comments = complaint.comments || [];

  return (
    <div className={`group bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden flex transition-all hover:shadow-md hover:border-blue-200 dark:hover:border-blue-800 ${layout === 'vertical' ? 'flex-col' : 'flex-col sm:flex-row'}`}>
      
      {/* Image Section (Before / After) */}
      <div className={`${layout === 'vertical' ? 'w-full h-48' : 'sm:w-64 h-56 sm:min-h-[240px] shrink-0'} bg-slate-100 dark:bg-slate-800 relative overflow-hidden`}>
        {complaint.status === 'Resolved' && complaint.afterRepairPhotoUrl ? (
          <div className="flex w-full h-full absolute inset-0">
            <div className="w-1/2 h-full relative group/img">
              <img src={complaint.photoUrl} alt="Before" className="w-full h-full object-cover grayscale opacity-80" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
              <span className="absolute bottom-2 left-2 text-[10px] uppercase font-bold text-white tracking-wider">Before</span>
            </div>
            <div className="w-1/2 h-full relative border-l-2 border-white dark:border-slate-800 group/img">
              <img src={complaint.afterRepairPhotoUrl} alt="Fixed" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/80 to-transparent"></div>
              <span className="absolute bottom-2 right-2 text-[10px] uppercase font-bold text-white tracking-wider">Fixed</span>
            </div>
          </div>
        ) : (
          <img src={complaint.photoUrl} alt="Issue" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
        )}
        <div className="absolute top-3 left-3">
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-white/90 dark:bg-slate-950/90 text-slate-900 dark:text-white backdrop-blur shadow-sm">
            {complaint.category}
          </span>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 sm:p-6 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-2">
            {getStatusBadge(complaint.status)}
            {complaint.slaDueDate && (
                <SLATimer dueDate={complaint.slaDueDate} status={complaint.status} />
            )}
          </div>
          <span className="text-xs font-medium text-slate-400 dark:text-slate-500">ID: #{complaint._id.slice(-6).toUpperCase()}</span>
        </div>
        
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white leading-snug mb-2 line-clamp-2 flex items-start gap-2">
          {complaint.priority === 'CRITICAL' && (
              <span className="flex h-3 w-3 relative mt-1.5 shrink-0" title="CRITICAL HAZARD">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600"></span>
              </span>
          )}
          {complaint.description || `${complaint.category} issue reported at ${complaint.ward}`}
        </h3>
        
        {complaint.aiVerification && (
            <div className="flex flex-wrap items-center gap-2 mb-3">
                {complaint.aiVerification.isAuthentic && complaint.aiVerification.isValidCivicIssue ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" /> AI Verified Genuine ({(complaint.aiVerification.confidenceScore * 100).toFixed(0)}%)
                    </span>
                ) : null}
                {complaint.aiVerification.beforeAfterMatch && complaint.status === 'Resolved' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" /> AI Resolution Match
                    </span>
                )}
            </div>
        )}

        <div className="mt-auto pt-4 flex flex-wrap items-center justify-between text-sm font-medium text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-slate-400" /> {complaint.ward}
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarDays className="w-4 h-4 text-slate-400" /> 
              {new Date(complaint.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </span>
            {complaint.assignedDepartment && (
              <span className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                {complaint.assignedDepartment}
              </span>
            )}
            {(complaint.upvoteCount || 0) > 0 && (
                <span className="flex items-center gap-1.5 text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    <AlertCircle className="w-3 h-3" />
                    {complaint.upvoteCount} Upvotes
                </span>
            )}
          </div>
          
          <button 
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 transition-colors bg-blue-50 dark:bg-blue-900/30 px-3 py-1.5 rounded-lg"
          >
            <MessageSquare className="w-4 h-4" /> 
            {comments.length > 0 ? `${comments.length} Comments` : 'Add Comment'}
          </button>
        </div>

        {/* Comment Section */}
        {showComments && (
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
            <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
              {comments.map((comment: any) => (
                <div key={comment.id} className={`flex flex-col ${comment.userId === user._id ? 'items-end' : 'items-start'}`}>
                  <div className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${comment.userRole === 'ADMIN' ? 'text-blue-600' : 'text-slate-500'}`}>
                    {comment.userName} {comment.userRole === 'ADMIN' && '(KDMC Official)'}
                  </div>
                  <div className={`px-4 py-2 rounded-2xl max-w-[85%] text-sm ${comment.userId === user._id ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-sm'}`}>
                    {comment.text}
                  </div>
                </div>
              ))}
              {comments.length === 0 && (
                <div className="text-center text-xs text-slate-400 py-2">No comments yet. Start the conversation.</div>
              )}
            </div>
            
            <form onSubmit={handleAddComment} className="flex gap-2">
              <input 
                type="text" 
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
              />
              <button 
                type="submit" 
                disabled={submitting || !newComment.trim()}
                className="bg-blue-600 text-white p-2.5 rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors flex shrink-0 items-center justify-center"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>
      
      {/* Action Controls Panel */}
      {actionPanel && (
        <div className={`${layout === 'vertical' ? 'w-full border-t' : 'w-full sm:w-48 shrink-0 border-t sm:border-t-0 sm:border-l'} border-slate-100 dark:border-slate-800 p-5 flex flex-col justify-center bg-slate-50 dark:bg-slate-900/50`}>
          {actionPanel}
        </div>
      )}
    </div>
  );
}
