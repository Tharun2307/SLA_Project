import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { ticketApi } from '@/services/api';
import { LayoutDashboard, ClipboardList, CheckCircle, Clock, Award, ArrowRight, TrendingUp } from 'lucide-react';

export default function EmployeeDashboard() {
  const { user, refreshUser } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    refreshUser();
    ticketApi.getMy()
      .then((res) => setTickets(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    total: tickets.length,
    active: tickets.filter(t => t.status === 'OPEN' || t.status === 'IN_PROGRESS').length,
    resolved: tickets.filter(t => t.status === 'RESOLVED').length,
    onTime: tickets.filter(t => t.status === 'RESOLVED' && t.resolvedAt && t.slaDeadline &&
      new Date(t.resolvedAt) <= new Date(t.slaDeadline)).length,
  };

  const onTimeRate = stats.resolved > 0 ? Math.round((stats.onTime / stats.resolved) * 100) : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="premium-glass p-8 border-emerald-500/20 bg-white/70 relative overflow-hidden shadow-sm">
        {/* Glowing blob */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 rounded-full filter blur-2xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2 font-display">
              <LayoutDashboard size={24} className="text-emerald-600" />
              Employee Dashboard
            </h1>
            <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-bold">
              Performance rating & assigned ticket management hub
            </p>
          </div>
          <div className="flex items-center gap-4 bg-slate-100 border border-slate-200 px-5 py-3 rounded-2xl shadow-inner">
            <div className="text-right">
              <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Personal Rating</p>
              <p className="text-xs text-emerald-600 font-bold mt-0.5">Honor Score</p>
            </div>
            <div className="score-display text-4xl leading-none font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-600 font-display">
              {user?.personalHonorScore || 0}
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Assigned', value: stats.total, icon: ClipboardList, color: 'text-blue-600', bg: 'bg-blue-500/8', border: 'border-blue-500/10' },
          { label: 'Active Tasks', value: stats.active, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-500/8', border: 'border-amber-500/10' },
          { label: 'Resolved Tickets', value: stats.resolved, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-500/8', border: 'border-emerald-500/10' },
          { label: 'SLA On-Time Rate', value: `${onTimeRate}%`, icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-500/8', border: 'border-purple-500/10' },
        ].map((stat) => (
          <div key={stat.label} className={`premium-glass p-5 border bg-white/70 ${stat.border} hover:scale-[1.02] transition-all duration-300 shadow-sm`}>
            <stat.icon size={18} className={`${stat.color} mb-3`} />
            <p className="text-2xl font-black text-slate-800 font-display">{stat.value}</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">{stat.label.split(' ')[0]}</p>
          </div>
        ))}
      </div>

      {/* Active Tickets Preview */}
      <div className="premium-glass p-6 border-slate-200/50 bg-white/70 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-base font-bold text-slate-800 font-display">Active Assigned Tasks</h3>
          <Link to="/employee/assigned" className="text-emerald-600 text-xs font-bold hover:text-emerald-700 flex items-center gap-1 transition-colors">
            View Work Queue <ArrowRight size={12} />
          </Link>
        </div>

        {tickets.filter(t => t.status !== 'RESOLVED').length === 0 ? (
          <div className="text-center py-12 text-slate-400 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
            <Award size={36} className="mx-auto mb-3 opacity-40 text-slate-450 animate-float" />
            <p className="text-xs font-semibold">Queue is completely empty. Great work! 🎉</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tickets.filter(t => t.status !== 'RESOLVED').slice(0, 5).map((ticket) => {
              const timeLeft = new Date(ticket.slaDeadline) - new Date();
              const isUrgent = timeLeft < 60 * 60 * 1000 && timeLeft > 0;
              const isOverdue = timeLeft <= 0;

              return (
                <div key={ticket.id} className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border transition-all duration-300 ${
                  isOverdue ? 'bg-red-500/5 border-red-500/15' :
                  isUrgent ? 'bg-amber-500/5 border-amber-500/15 animate-pulse' :
                  'bg-slate-50/50 border-slate-200/40 hover:bg-slate-50'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      isOverdue ? 'bg-red-500' :
                      isUrgent ? 'bg-amber-500' :
                      'bg-emerald-500'
                    }`} />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate">{ticket.title}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                        Category: {ticket.category} · Priority: {ticket.priority}
                      </p>
                    </div>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <span className={`text-[10px] font-black uppercase tracking-wider ${
                      isOverdue ? 'text-red-650' : isUrgent ? 'text-amber-650' : 'text-slate-500'
                    }`}>
                      {isOverdue ? '⚠️ SLA BREACHED' :
                       isUrgent ? `${Math.floor(timeLeft / 60000)}m remaining` :
                       `${Math.floor(timeLeft / 3600000)}h remaining`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
