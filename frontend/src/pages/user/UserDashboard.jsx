import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { ticketApi, departmentApi } from '@/services/api';
import { Ticket, ListTodo, CheckCircle, Clock, Trophy, ArrowRight, Zap } from 'lucide-react';

export default function UserDashboard() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      ticketApi.getByUser(user.id),
      departmentApi.getScores(),
    ]).then(([ticketRes, lbRes]) => {
      setTickets(ticketRes.data);
      setLeaderboard(lbRes.data);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, [user.id]);

  const stats = {
    total: tickets.length,
    open: tickets.filter(t => t.status === 'OPEN').length,
    inProgress: tickets.filter(t => t.status === 'IN_PROGRESS').length,
    resolved: tickets.filter(t => t.status === 'RESOLVED').length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Section */}
      <div className="premium-glass p-6 border-slate-200/50 bg-white/70 relative overflow-hidden shadow-sm">
        {/* Decorative corner glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full filter blur-xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2 font-display">
              <Zap size={24} className="text-cyan-600" />
              User Dashboard
            </h1>
            <p className="text-xs text-slate-500 mt-1 font-semibold">Track raised campus tickets, SLAs, and performance rewards</p>
          </div>
          <Link
            to="/user/raise-ticket"
            className="premium-btn premium-btn-primary flex items-center gap-2 text-xs py-2.5 px-5"
          >
            <Ticket size={16} />
            Raise a Ticket
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Tickets', value: stats.total, icon: ListTodo, color: 'text-blue-600', bg: 'bg-blue-500/8', border: 'border-blue-500/10' },
          { label: 'Open Status', value: stats.open, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-500/8', border: 'border-amber-500/10' },
          { label: 'In Progress', value: stats.inProgress, icon: Zap, color: 'text-cyan-600', bg: 'bg-cyan-500/8', border: 'border-cyan-500/10' },
          { label: 'Resolved Tickets', value: stats.resolved, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-500/8', border: 'border-emerald-500/10' },
        ].map((stat) => (
          <div key={stat.label} className={`premium-glass p-5 border ${stat.border} hover:scale-[1.02] bg-white/70 transition-all duration-300 shadow-sm`}>
            <div className="flex items-center justify-between mb-3">
              <stat.icon size={18} className={stat.color} />
              <span className={`text-[9px] font-bold uppercase tracking-wider ${stat.color} ${stat.bg} px-2.5 py-1 rounded-full`}>
                {stat.label.split(' ')[0]}
              </span>
            </div>
            <p className="text-3xl font-black text-slate-800 font-display">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Recent Tickets + Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Tickets */}
        <div className="lg:col-span-2 premium-glass p-6 border-slate-200/50 bg-white/70 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-bold text-slate-800 font-display">Recent Raised Tickets</h3>
            <Link to="/user/my-tickets" className="text-cyan-600 text-xs font-bold hover:text-cyan-700 flex items-center gap-1 transition-colors">
              View All My Tickets <ArrowRight size={12} />
            </Link>
          </div>

          {tickets.length === 0 ? (
            <div className="text-center py-12 text-slate-400 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
              <Ticket size={36} className="mx-auto mb-3 opacity-40 text-slate-400" />
              <p className="text-xs font-semibold">No tickets yet. Create your first ticket above!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {tickets.slice(0, 5).map((ticket) => (
                <div key={ticket.id} className="flex items-center gap-4 p-4 rounded-xl bg-slate-50/50 border border-slate-200/40 hover:bg-slate-50 transition-all duration-300">
                  <div className={`w-2.5 h-2.5 rounded-full ${
                    ticket.status === 'RESOLVED' ? 'bg-emerald-500' :
                    ticket.status === 'IN_PROGRESS' ? 'bg-cyan-500' : 'bg-amber-500'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate">{ticket.title}</p>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">
                      Category: {ticket.category} · Date: {new Date(ticket.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`status-pill ${
                    ticket.status === 'RESOLVED' ? 'status-pill-resolved' :
                    ticket.status === 'IN_PROGRESS' ? 'status-pill-progress' :
                    'status-pill-open'
                  }`}>
                    {ticket.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Mini Leaderboard */}
        <div className="premium-glass p-6 border-slate-200/50 bg-white/70 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800 mb-6 flex items-center gap-2 font-display">
              <Trophy size={18} className="text-amber-500" />
              Department Scores
            </h3>
            <div className="space-y-3">
              {leaderboard.slice(0, 3).map((dept, index) => (
                <div key={dept.id} className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50/50 border border-slate-200/40 hover:bg-slate-50 transition-all duration-300">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                    index === 0 ? 'bg-amber-500/10 text-amber-600' :
                    index === 1 ? 'bg-slate-200 text-slate-600' :
                    'bg-orange-500/10 text-orange-600'
                  }`}>
                    #{index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate uppercase">{dept.name}</p>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Honor Rating</p>
                  </div>
                  <p className="text-sm font-black text-slate-700 font-display">
                    {dept.honorScore}
                  </p>
                </div>
              ))}
            </div>
          </div>
          
          <Link
            to="/leaderboard"
            className="block mt-6 text-center text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors uppercase tracking-wider"
          >
            View Live Standings →
          </Link>
        </div>
      </div>
    </div>
  );
}
