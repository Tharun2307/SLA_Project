import { useState, useEffect } from 'react';
import { adminApi } from '@/services/api';
import { Shield, Users, Building2, ClipboardCheck, AlertCircle, ArrowUpRight, Trophy } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getStats()
      .then((res) => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  const statCards = [
    { label: 'Total Users', value: stats?.totalUsers || 0, icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-500/8', border: 'border-indigo-500/10' },
    { label: 'Departments', value: stats?.totalDepartments || 0, icon: Building2, color: 'text-cyan-600', bg: 'bg-cyan-500/8', border: 'border-cyan-500/10' },
    { label: 'Total Tickets', value: stats?.totalTickets || 0, icon: ClipboardCheck, color: 'text-emerald-600', bg: 'bg-emerald-500/8', border: 'border-emerald-500/10' },
    { label: 'Active Issues', value: stats?.activeTickets || 0, icon: AlertCircle, color: 'text-amber-600', bg: 'bg-amber-500/8', border: 'border-amber-500/10' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="premium-glass p-8 border-slate-200/50 bg-white/70 relative overflow-hidden shadow-sm">
        {/* Ambient glow decoration */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/5 rounded-full filter blur-2xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2 font-display">
              <Shield size={24} className="text-amber-600" />
              Administrative Control Panel
            </h1>
            <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-bold">
              Global system monitoring, role management, and settings overview
            </p>
          </div>
          <div className="flex items-center gap-4 bg-slate-100 border border-slate-200 px-5 py-3 rounded-2xl shadow-inner">
            <div className="text-right">
              <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Administrative Hub</p>
              <p className="text-xs text-amber-600 font-bold mt-0.5">Control Status</p>
            </div>
            <div className="text-sm font-black text-emerald-600 uppercase bg-emerald-500/10 px-3 py-1 rounded-xl tracking-wider">
              ONLINE
            </div>
          </div>
        </div>
      </div>

      {/* Admin Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className={`premium-glass p-5 border bg-white/70 ${card.border} hover:scale-[1.02] transition-all duration-300 shadow-sm`}>
            <div className="flex items-center justify-between mb-3">
              <card.icon size={18} className={card.color} />
              <span className={`text-[9px] font-bold uppercase tracking-wider ${card.color} ${card.bg} px-2.5 py-1 rounded-full`}>
                System
              </span>
            </div>
            <p className="text-3xl font-black text-slate-800 font-display">{card.value}</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Detailed Operations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ticket Stats Breakdown */}
        <div className="lg:col-span-2 premium-glass p-6 border-slate-200/50 bg-white/70 shadow-sm">
          <h3 className="text-base font-bold text-slate-800 mb-6 font-display">System Ticket Distribution</h3>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-600 mb-2 uppercase tracking-wide">
                <span>Active Open Tickets</span>
                <span>{stats?.activeTickets || 0}</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3.5 border border-slate-200/50 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-amber-400 to-amber-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${stats?.totalTickets ? ((stats.activeTickets) / stats.totalTickets) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-600 mb-2 uppercase tracking-wide">
                <span>Resolved Tickets</span>
                <span>{stats?.totalTickets - stats?.activeTickets || 0}</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3.5 border border-slate-200/50 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-emerald-400 to-emerald-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${stats?.totalTickets ? ((stats.totalTickets - stats.activeTickets) / stats.totalTickets) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Global SLA Standing */}
        <div className="premium-glass p-6 border-slate-200/50 bg-white/70 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800 mb-6 flex items-center gap-2 font-display">
              <Trophy size={18} className="text-amber-500" />
              SLA Overview
            </h3>
            <div className="p-4 rounded-xl bg-slate-100/50 border border-slate-200/40 text-center">
              <p className="text-[10px] text-slate-450 font-bold uppercase tracking-wider">Total System SLA Actions</p>
              <p className="text-3xl font-black text-indigo-600 mt-2 font-display">{stats?.totalTickets || 0}</p>
            </div>
            <p className="text-[10px] text-slate-500 mt-4 leading-relaxed font-semibold">
              All raised tickets automatically enforce high priority response deadlines. Check Settings Panel to adjust rules.
            </p>
          </div>
          <a
            href="/admin/settings"
            className="block mt-6 text-center text-xs font-bold text-amber-600 hover:text-amber-700 transition-colors uppercase tracking-wider"
          >
            Manage SLA Constants →
          </a>
        </div>
      </div>
    </div>
  );
}
