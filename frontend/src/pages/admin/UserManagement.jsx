import { useState, useEffect } from 'react';
import { adminApi, departmentApi } from '@/services/api';
import { UserCog, Plus, Trash2, CheckCircle, ShieldAlert } from 'lucide-react';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Form states
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('EMPLOYEE');
  const [departmentId, setDepartmentId] = useState('');

  const fetchData = async () => {
    try {
      const [usersRes, deptRes] = await Promise.all([
        adminApi.getUsers(),
        departmentApi.getAll(),
      ]);
      setUsers(usersRes.data);
      setDepartments(deptRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateRole = async (userId, newRole, currentDeptId) => {
    try {
      await adminApi.updateUserRole(userId, {
        role: newRole,
        departmentId: newRole === 'USER' || newRole === 'ADMIN' ? null : currentDeptId,
      });
      setSuccessMsg('User details updated!');
      fetchData();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to update user');
      setTimeout(() => setErrorMsg(''), 3000);
    }
  };

  const handleAssignDept = async (userId, currentRole, newDeptId) => {
    try {
      await adminApi.updateUserRole(userId, {
        role: currentRole,
        departmentId: newDeptId || null,
      });
      setSuccessMsg('User department updated!');
      fetchData();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to update department');
      setTimeout(() => setErrorMsg(''), 3000);
    }
  };

  const handleRegisterStaff = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    try {
      await adminApi.registerStaff({
        email,
        role,
        departmentId: role === 'USER' || role === 'ADMIN' ? null : departmentId,
      });
      setSuccessMsg(`Registered staff email: ${email}`);
      setEmail('');
      setDepartmentId('');
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to register staff');
      setTimeout(() => setErrorMsg(''), 4000);
    }
  };

  const getRoleStyle = (role) => {
    if (role === 'ADMIN') return 'text-amber-600 bg-amber-500/8 border-amber-500/15';
    if (role === 'DEPT_HEAD') return 'text-purple-600 bg-purple-500/8 border-purple-500/15';
    if (role === 'EMPLOYEE') return 'text-emerald-600 bg-emerald-500/8 border-emerald-500/15';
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
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2 font-display">
          <UserCog size={24} className="text-amber-600" />
          User Management
        </h1>
      </div>

      {successMsg && (
        <div className="px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/15 flex items-center gap-2 text-emerald-705 text-xs font-bold animate-slide-up">
          <CheckCircle size={16} />
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="px-4 py-3 rounded-xl bg-red-500/8 border border-red-500/15 flex items-center gap-2 text-red-700 text-xs font-bold animate-shake">
          <ShieldAlert size={16} />
          {errorMsg}
        </div>
      )}

      {/* Staff Registration Card */}
      <div className="premium-glass p-6 border-slate-200/50 bg-white/70 shadow-sm relative overflow-hidden">
        <h2 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2 font-display">
          <Plus size={18} className="text-amber-600" />
          Register Staff / Change Access
        </h2>
        <form onSubmit={handleRegisterStaff} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="md:col-span-2">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">Staff Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@campus.edu"
              required
              className="premium-input border-slate-200"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">Assign Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="premium-input border-slate-200 bg-white text-slate-800"
            >
              <option value="EMPLOYEE">Employee</option>
              <option value="DEPT_HEAD">Department Head</option>
              <option value="ADMIN">Administrator</option>
            </select>
          </div>

          {role !== 'ADMIN' && (
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">Department</label>
              <select
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                required
                className="premium-input border-slate-200 bg-white text-slate-800"
              >
                <option value="">Select department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="md:col-start-4">
            <button type="submit" className="w-full premium-btn premium-btn-primary py-2.5 text-xs">
              Add Account
            </button>
          </div>
        </form>
      </div>

      {/* Users Table */}
      <div className="premium-table-container">
        <table className="premium-table">
          <thead>
            <tr>
              <th>User Name / Email</th>
              <th>Current Role</th>
              <th>Assigned Department</th>
              <th>Honor Score</th>
              <th>Access Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>
                  <p className="text-xs font-bold text-slate-800 leading-snug">{u.name}</p>
                  <p className="text-[10px] text-slate-450 mt-1 font-semibold">{u.email}</p>
                </td>
                <td>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border ${getRoleStyle(u.role)}`}>
                    {u.role.replace('_', ' ')}
                  </span>
                </td>
                <td>
                  {u.role === 'ADMIN' || u.role === 'USER' ? (
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">None</span>
                  ) : (
                    <select
                      value={u.departmentId || ''}
                      onChange={(e) => handleAssignDept(u.id, u.role, e.target.value)}
                      className="premium-input border-slate-200 bg-white text-slate-800 py-1.5 px-2 text-[10px] font-bold max-w-[150px]"
                    >
                      <option value="">No Department</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  )}
                </td>
                <td className="text-xs font-black text-slate-700 font-display">
                  {u.personalHonorScore || 0} pts
                </td>
                <td>
                  <select
                    value={u.role}
                    onChange={(e) => handleUpdateRole(u.id, e.target.value, u.departmentId)}
                    className="premium-input border-slate-200 bg-white text-slate-800 py-1.5 px-2 text-[10px] font-bold max-w-[150px]"
                  >
                    <option value="USER">Student</option>
                    <option value="EMPLOYEE">Employee</option>
                    <option value="DEPT_HEAD">Department Head</option>
                    <option value="ADMIN">Administrator</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
