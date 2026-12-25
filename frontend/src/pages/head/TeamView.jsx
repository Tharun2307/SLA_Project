import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { departmentApi } from '@/services/api';
import { Users, Award } from 'lucide-react';

export default function TeamView() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        if (!user.departmentId) return;
        const res = await departmentApi.getMembers(user.departmentId);
        setMembers(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTeam();
  }, [user.departmentId]);

  const getRoleStyle = (role) => {
    if (role === 'DEPT_HEAD') return 'text-purple-600 bg-purple-500/8 border-purple-500/15';
    if (role === 'EMPLOYEE') return 'text-emerald-600 bg-emerald-500/8 border-emerald-500/15';
    if (role === 'ADMIN') return 'text-amber-600 bg-amber-500/8 border-amber-500/15';
    return 'text-cyan-600 bg-cyan-500/8 border-cyan-500/15';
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
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2 font-display">
          <Users size={24} className="text-purple-600" />
          Team Members
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest bg-slate-100 border border-slate-200 px-3 py-1 rounded-xl">
            {members.length} members
          </span>
        </h1>
      </div>

      {members.length === 0 ? (
        <div className="premium-glass p-12 text-center bg-white/70 border-slate-200/50 shadow-sm max-w-lg mx-auto">
          <Users size={48} className="mx-auto mb-3 text-slate-400" />
          <h2 className="text-lg font-bold text-slate-800 mb-1 font-display">Alone in Queue</h2>
          <p className="text-xs text-slate-500 leading-relaxed">No team members found in this department. Ask the system administrator to assign employees.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((member) => (
            <div key={member.id} className="premium-glass p-5 bg-white/70 border border-slate-200/55 hover:border-purple-500/25 transition-all duration-300 shadow-sm">
              <div className="flex items-center gap-3.5 mb-4">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-sm font-black bg-gradient-to-br from-purple-500/10 to-cyan-500/10 border border-purple-500/15 text-purple-700">
                  {member.name?.charAt(0)?.toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate">{member.name}</p>
                  <p className="text-[10px] text-slate-400 font-semibold truncate">{member.email}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3.5 border-t border-slate-100">
                <div className="flex items-center gap-1.5">
                  <Award size={14} className="text-amber-500" />
                  <span className="text-xs font-black text-slate-700">{member.personalHonorScore || 0}</span>
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">pts</span>
                </div>
                <span className={`text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg border ${getRoleStyle(member.role)}`}>
                  {member.role?.replace('_', ' ')}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
