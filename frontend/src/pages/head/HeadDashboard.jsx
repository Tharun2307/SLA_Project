import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { departmentApi, ticketApi } from '@/services/api';
import { Shield, Trophy, ClipboardList, TrendingUp, Users, ArrowRight, Award, AlertTriangle } from 'lucide-react';

export default function HeadDashboard() {
  const { user } = useAuth();
  const [deptStats, setDeptStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, ticketsRes] = await Promise.all([
          user.departmentId ? departmentApi.getStats(user.departmentId) : Promise.resolve({ data: null }),
          ticketApi.getMy(),
        ]);
        setDeptStats(statsRes.data);
        setTickets(ticketsRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.departmentId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  const dept = deptStats?.department;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header with Honor Score */}
      <div className="premium-glass p-8 border-slate-200/50 bg-white/70 relative overflow-hidden shadow-sm">
        {/* Subtle glowing blob */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/5 rounded-full filter blur-2xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2 font-display">
              <Shield size={24} className="text-purple-600" />
              Department Head Dashboard
            </h1>
            <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-bold">
              Department: {dept?.name || 'Loading...'}
            </p>
          </div>
          <div className="flex items-center gap-4 bg-slate-100 border border-slate-200 px-5 py-3 rounded-2xl shadow-inner">
            <div className="text-right">
              <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Department score</p>
              <p className="text-xs text-purple-600 font-bold mt-0.5">Rank Standing</p>
            </div>
            <div className="score-display text-4xl leading-none font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-600 font-display">
              {dept?.honorScore ?? 100}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Total Tickets', value: deptStats?.totalTickets || 0, icon: ClipboardList, color: 'text-blue-600', bg: 'bg-blue-500/8', border: 'border-blue-500/10' },
          { label: 'Open Status', value: deptStats?.openTickets || 0, icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-500/8', border: 'border-amber-500/10' },
          { label: 'Resolved Tickets', value: deptStats?.resolvedTickets || 0, icon: Award, color: 'text-emerald-600', bg: 'bg-emerald-500/8', border: 'border-emerald-500/10' },
          { label: 'Team Size', value: deptStats?.teamSize || 0, icon: Users, color: 'text-purple-600', bg: 'bg-purple-500/8', border: 'border-purple-500/10' },
          { label: 'Avg Resolution', value: `${deptStats?.avgResolutionMinutes || 0}m`, icon: TrendingUp, color: 'text-cyan-600', bg: 'bg-cyan-500/8', border: 'border-cyan-500/10' },
        ].map((stat) => (
          <div key={stat.label} className={`premium-glass p-5 border bg-white/70 ${stat.border} hover:scale-[1.02] transition-all duration-300 shadow-sm`}>
            <stat.icon size={18} className={`${stat.color} mb-3`} />
            <p className="text-2xl font-black text-slate-800 font-display">{stat.value}</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">{stat.label.split(' ')[0]}</p>
          </div>
        ))}
      </div>

      {/* Rewards & Penalties */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="premium-glass p-6 border-emerald-500/10 bg-white/70 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-2 flex items-center gap-2 uppercase tracking-wider font-display">
            <Trophy size={18} className="text-emerald-600" />
            SLA Success Rewards
          </h3>
          <p className="text-3xl font-black text-emerald-600 font-display">{dept?.totalRewards || 0}</p>
          <p className="text-[10px] text-slate-500 font-semibold mt-1">Earned via on-time ticket resolutions</p>
        </div>
        <div className="premium-glass p-6 border-rose-500/10 bg-white/70 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-2 flex items-center gap-2 uppercase tracking-wider font-display">
            <AlertTriangle size={18} className="text-rose-600" />
            SLA Breached Penalties
          </h3>
          <p className="text-3xl font-black text-rose-600 font-display">{dept?.totalPenalties || 0}</p>
          <p className="text-[10px] text-slate-500 font-semibold mt-1">Deducted due to late resolutions</p>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link to="/head/unassigned" className="premium-glass p-6 flex items-center justify-between bg-white/70 border-slate-200/50 group hover:border-purple-500/30 transition-all duration-300 cursor-pointer shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600">
              <ClipboardList size={20} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800 tracking-tight font-display">Unassigned Tickets</p>
              <p className="text-[11px] text-slate-500 font-semibold">Distribute tickets to department employees</p>
            </div>
          </div>
          <ArrowRight size={18} className="text-slate-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all duration-300" />
        </Link>

        <Link to="/head/team" className="premium-glass p-6 flex items-center justify-between bg-white/70 border-slate-200/50 group hover:border-purple-500/30 transition-all duration-300 cursor-pointer shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
              <Users size={20} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800 tracking-tight font-display">Team Management</p>
              <p className="text-[11px] text-slate-500 font-semibold">Monitor work distribution and metrics</p>
            </div>
          </div>
          <ArrowRight size={18} className="text-slate-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all duration-300" />
        </Link>
      </div>
    </div>
  );
}
