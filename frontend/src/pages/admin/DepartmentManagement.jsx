import { useState, useEffect } from 'react';
import { departmentApi } from '@/services/api';
import { Building2, Plus, RefreshCw, Trophy, Zap, AlertTriangle } from 'lucide-react';

export default function DepartmentManagement() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [success, setSuccess] = useState('');

  const fetchDepts = async () => {
    try {
      const res = await departmentApi.getAll();
      setDepartments(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepts();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSuccess('');
    try {
      await departmentApi.create({ name: name.toUpperCase() });
      setName('');
      setSuccess('Department registered!');
      fetchDepts();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error(err);
    }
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
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2 font-display">
          <Building2 size={24} className="text-amber-600" />
          Department Settings
        </h1>
      </div>

      {success && (
        <div className="px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/15 text-emerald-705 text-xs font-bold animate-slide-up">
          ✓ {success}
        </div>
      )}

      {/* Registration */}
      <div className="premium-glass p-6 border-slate-200/50 bg-white/70 shadow-sm relative overflow-hidden">
        <h2 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2 font-display">
          <Plus size={18} className="text-amber-600" />
          Create New Department
        </h2>
        <form onSubmit={handleCreate} className="flex gap-4 items-end flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">Department Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. IT, SECURITY, HOUSEKEEPING"
              required
              className="premium-input border-slate-200"
            />
          </div>
          <button type="submit" className="premium-btn premium-btn-primary py-2.5 text-xs">
            Register Department
          </button>
        </form>
      </div>

      {/* List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {departments.map((dept) => (
          <div key={dept.id} className="premium-glass p-6 bg-white/70 border-slate-200/50 hover:border-slate-350 transition-all duration-300 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/10 to-cyan-500/10 border border-indigo-500/15 flex items-center justify-center text-indigo-700">
                  🏢
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">{dept.name}</h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Global Unit ID</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 my-5">
                <div className="text-center p-3 rounded-xl bg-slate-100/50 border border-slate-200/30">
                  <Trophy size={14} className="mx-auto mb-1 text-amber-500" />
                  <p className="text-sm font-black text-slate-700 font-display">{dept.honorScore}</p>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Score</p>
                </div>
                <div className="text-center p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                  <Zap size={14} className="mx-auto mb-1 text-emerald-600" />
                  <p className="text-sm font-black text-emerald-600 font-display">{dept.totalRewards}</p>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Rewards</p>
                </div>
                <div className="text-center p-3 rounded-xl bg-rose-500/5 border border-rose-500/10">
                  <AlertTriangle size={14} className="mx-auto mb-1 text-rose-600" />
                  <p className="text-sm font-black text-rose-600 font-display">{dept.totalPenalties}</p>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Breaches</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
