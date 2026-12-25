import { useState, useEffect } from 'react';
import { departmentApi } from '@/services/api';
import { Trophy, Zap, Shield, TrendingUp } from 'lucide-react';

export default function Leaderboard() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    departmentApi.getScores()
      .then((res) => {
        setDepartments(res.data);
        // Trigger bar animation after data loads
        setTimeout(() => setAnimated(true), 100);
      })
      .catch(console.error)
      .finally(() => setLoading(false));

    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      departmentApi.getScores()
        .then((res) => setDepartments(res.data))
        .catch(console.error);
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  const maxScore = Math.max(...departments.map(d => d.honorScore), 1);
  const deptConfig = {
    IT: { icon: '🖥️', gradient: 'from-sky-400 to-indigo-500', glow: 'rgba(56, 189, 248, 0.15)', text: 'text-sky-600' },
    HOUSEKEEPING: { icon: '🧹', gradient: 'from-emerald-400 to-teal-500', glow: 'rgba(16, 185, 129, 0.15)', text: 'text-emerald-600' },
    ELECTRICAL: { icon: '⚡', gradient: 'from-amber-400 to-orange-500', glow: 'rgba(245, 158, 11, 0.15)', text: 'text-amber-600' },
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="text-center max-w-xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200/80 mb-4 shadow-sm backdrop-blur-sm">
          <Trophy size={14} className="text-amber-500" />
          <span className="text-slate-600 text-[10px] font-bold tracking-wider uppercase">Live Department Standings</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-800 mb-2 tracking-tight font-display">
          Departmental <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-indigo-500">Honor</span> Leaderboard
        </h1>
        <p className="text-slate-500 text-xs font-semibold">Real-time performance ranking based on SLA metrics</p>
      </div>

      {/* Podium Visualization */}
      <div className="premium-glass p-8 border-slate-200/50 shadow-sm relative overflow-hidden bg-white/70">
        {/* Ambient background decoration */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/2 via-transparent to-transparent pointer-events-none" />

        {/* Bar Chart */}
        <div className="flex items-end justify-center gap-6 md:gap-12 mb-8 pt-8" style={{ height: '340px' }}>
          {departments.map((dept, index) => {
            const config = deptConfig[dept.name] || deptConfig.IT;
            const heightPercent = Math.max(25, (dept.honorScore / maxScore) * 100);
            const isLeader = index === 0;

            return (
              <div key={dept.id} className="flex flex-col items-center gap-3 flex-1 max-w-[180px]">
                {/* Crown for leader */}
                {isLeader ? (
                  <div className="text-2xl animate-float">👑</div>
                ) : (
                  <div className="h-8" />
                )}

                {/* Score */}
                <div className={`text-2xl font-black font-display tracking-tight ${isLeader ? 'text-indigo-600' : 'text-slate-700'}`}>
                  {dept.honorScore}
                </div>

                {/* Bar */}
                <div className="w-full relative" style={{ height: '200px' }}>
                  <div
                    className={`absolute bottom-0 w-full rounded-t-2xl bg-gradient-to-t ${config.gradient} transition-all duration-1000 ease-out`}
                    style={{
                      height: animated ? `${heightPercent}%` : '0%',
                      boxShadow: isLeader 
                        ? `0 4px 20px ${config.glow}, inset 0 1px 0 rgba(255,255,255,0.3)` 
                        : `0 4px 12px ${config.glow}, inset 0 1px 0 rgba(255,255,255,0.2)`,
                    }}
                  >
                    {/* Shimmer effect */}
                    <div className="absolute inset-0 rounded-t-2xl overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                        style={{
                          animation: 'shimmer 4s ease-in-out infinite',
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Department Name & Icon */}
                <div className="text-center mt-2">
                  <span className="text-2xl mb-1 block">{config.icon}</span>
                  <p className="text-xs font-bold tracking-wider text-slate-800 uppercase">{dept.name}</p>
                  <p className={`text-[10px] font-bold mt-1 uppercase tracking-widest ${
                    isLeader ? 'text-amber-600' : 'text-slate-400'
                  }`}>
                    {index === 0 ? '1st Place' : index === 1 ? '2nd Place' : '3rd Place'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {departments.map((dept, index) => {
          const config = deptConfig[dept.name] || deptConfig.IT;
          const isLeader = index === 0;

          return (
            <div key={dept.id} className={`premium-glass p-6 border transition-all hover:scale-[1.02] duration-300 bg-white/70 ${
              isLeader ? 'border-amber-500/20 shadow-md shadow-amber-500/2' : 'border-slate-200/50 shadow-sm'
            }`}>
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl bg-gradient-to-br ${config.gradient} shadow-sm text-white`}>
                  {config.icon}
                </div>
                <div>
                  <p className="text-md font-bold text-slate-800 flex items-center gap-2">
                    {dept.name}
                    {isLeader && <span className="text-[9px] bg-amber-500/10 text-amber-600 font-bold px-2 py-0.5 rounded-full">LEADER</span>}
                  </p>
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Department score</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-3 rounded-xl bg-slate-100/50 border border-slate-200/30">
                  <Shield size={14} className="mx-auto mb-1 text-cyan-600" />
                  <p className="text-sm font-bold text-slate-800 font-display">{dept.honorScore}</p>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Score</p>
                </div>
                <div className="text-center p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                  <TrendingUp size={14} className="mx-auto mb-1 text-emerald-600" />
                  <p className="text-sm font-bold text-emerald-600 font-display">{dept.totalRewards}</p>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Rewards</p>
                </div>
                <div className="text-center p-3 rounded-xl bg-rose-500/5 border border-rose-500/10">
                  <Zap size={14} className="mx-auto mb-1 text-rose-600" />
                  <p className="text-sm font-bold text-rose-600 font-display">{dept.totalPenalties}</p>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Penalties</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
