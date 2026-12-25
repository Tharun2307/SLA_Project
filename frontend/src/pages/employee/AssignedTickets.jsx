import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { ticketApi } from '@/services/api';
import CountdownTimer from '@/components/CountdownTimer';
import RewardAnimation from '@/components/RewardAnimation';
import PenaltyAnimation from '@/components/PenaltyAnimation';
import { ClipboardList, Play, CheckCircle, X } from 'lucide-react';

export default function AssignedTickets() {
  const { refreshUser } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resolveModal, setResolveModal] = useState(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reward, setReward] = useState(null);
  const [penalty, setPenalty] = useState(null);

  const fetchTickets = useCallback(() => {
    ticketApi.getMy()
      .then((res) => setTickets(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const handleStartProgress = async (ticketId) => {
    try {
      await ticketApi.updateStatus(ticketId, { status: 'IN_PROGRESS' });
      fetchTickets();
    } catch (err) {
      console.error(err);
    }
  };

  const handleResolve = async () => {
    if (!resolveModal) return;
    setSubmitting(true);
    try {
      const res = await ticketApi.resolve(resolveModal, { resolutionNotes });
      const result = res.data;

      if (result.rewarded) {
        setReward({ points: result.pointsAwarded, personal: result.personalPoints });
      } else {
        setPenalty({ points: result.pointsDeducted });
      }

      setResolveModal(null);
      setResolutionNotes('');
      fetchTickets();
      refreshUser();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const getPriorityStyle = (priority) => {
    if (priority === 'HIGH') return 'text-rose-600 bg-rose-500/8 border border-rose-500/15 shadow-sm';
    if (priority === 'MEDIUM') return 'text-amber-600 bg-amber-500/8 border border-amber-500/15';
    return 'text-emerald-600 bg-emerald-500/8 border border-emerald-500/15';
  };

  const getStatusStyle = (status) => {
    if (status === 'RESOLVED') return 'status-pill status-pill-resolved';
    if (status === 'IN_PROGRESS') return 'status-pill status-pill-progress';
    return 'status-pill status-pill-open';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Animations */}
      {reward && <RewardAnimation points={reward.points} onComplete={() => setReward(null)} />}
      {penalty && <PenaltyAnimation points={penalty.points} onComplete={() => setPenalty(null)} />}

      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2 font-display">
          <ClipboardList size={24} className="text-emerald-600" />
          Work Assignments
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest bg-slate-100 border border-slate-200 px-3 py-1 rounded-xl">
            {tickets.length} assigned
          </span>
        </h1>
      </div>

      {tickets.length === 0 ? (
        <div className="premium-glass p-12 text-center bg-white/70 border-slate-200/50 shadow-sm max-w-lg mx-auto">
          <CheckCircle size={48} className="mx-auto mb-3 text-emerald-650" />
          <h2 className="text-lg font-bold text-slate-800 mb-1 font-display">All Caught Up! 🎉</h2>
          <p className="text-xs text-slate-500 leading-relaxed">No active tickets assigned to you at the moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {tickets.map((ticket) => (
            <div key={ticket.id} className="premium-glass p-6 bg-white/70 border-slate-200/50 hover:border-slate-300 transition-all duration-300 flex flex-col justify-between shadow-sm">
              <div>
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-slate-850 truncate font-display">{ticket.title}</h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed line-clamp-2">{ticket.description}</p>
                  </div>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-lg uppercase tracking-wider shrink-0 ${getPriorityStyle(ticket.priority)}`}>
                    {ticket.priority}
                  </span>
                </div>

                <div className="flex items-center gap-2 mb-5">
                  <span className={getStatusStyle(ticket.status)}>
                    {ticket.status.replace('_', ' ')}
                  </span>
                  <span className="text-slate-300 text-xs">•</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{ticket.category}</span>
                </div>

                {/* Countdown Timer */}
                {ticket.status !== 'RESOLVED' && (
                  <div className="mb-5 bg-slate-50 border border-slate-200/60 rounded-xl overflow-hidden p-1 shadow-inner">
                    <CountdownTimer deadline={ticket.slaDeadline} />
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                {ticket.status === 'OPEN' && (
                  <button
                    onClick={() => handleStartProgress(ticket.id)}
                    className="flex-1 premium-btn premium-btn-secondary py-2.5 text-xs text-amber-600 border-slate-200 hover:border-amber-500/30 font-bold flex items-center justify-center gap-2"
                  >
                    <Play size={14} />
                    Start Progress
                  </button>
                )}
                {(ticket.status === 'OPEN' || ticket.status === 'IN_PROGRESS') && (
                  <button
                    onClick={() => setResolveModal(ticket.id)}
                    className="flex-1 premium-btn premium-btn-primary py-2.5 text-xs flex items-center justify-center gap-2"
                  >
                    <CheckCircle size={14} />
                    Resolve Ticket
                  </button>
                )}
                {ticket.status === 'RESOLVED' && (
                  <div className="flex-1 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-xs font-bold text-center uppercase tracking-wider">
                    ✓ Task Completed
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Resolve Modal */}
      {resolveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
          <div className="premium-glass p-8 w-full max-w-md mx-4 bg-white border-emerald-500/20 shadow-2xl relative animate-slide-up">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 to-teal-500" />
            
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-md font-bold text-slate-800 flex items-center gap-2 font-display">
                <CheckCircle size={18} className="text-emerald-600" />
                Resolve Ticket
              </h3>
              <button onClick={() => setResolveModal(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="mb-6">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Resolution Description</label>
              <textarea
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="Describe the solution applied to fix this issue..."
                rows={4}
                className="premium-input border-slate-200"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setResolveModal(null)}
                className="flex-1 premium-btn premium-btn-secondary py-2.5 text-xs border-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={handleResolve}
                disabled={submitting}
                className="flex-1 premium-btn premium-btn-primary py-2.5 text-xs"
              >
                {submitting ? 'Resolving...' : 'Confirm & Complete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
