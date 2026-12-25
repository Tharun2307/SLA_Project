import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { ticketApi, departmentApi } from '@/services/api';
import { formatDate } from '@/lib/utils';
import { ClipboardList, UserPlus, CheckCircle } from 'lucide-react';

export default function UnassignedTickets() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const deptRes = await departmentApi.getAll();

        // Find department name from user's departmentId
        const myDept = deptRes.data.find(d => d.id === user.departmentId);
        if (myDept) {
          const ticketsRes = await ticketApi.getUnassigned(myDept.name);
          setTickets(ticketsRes.data);
        }

        // Fetch employees in department
        if (user.departmentId) {
          const membersRes = await departmentApi.getMembers(user.departmentId);
          const deptEmployees = membersRes.data.filter(
            u => u.role === 'EMPLOYEE' || u.role === 'DEPT_HEAD'
          );
          setEmployees(deptEmployees);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.departmentId]);

  const handleAssign = async (ticketId) => {
    if (!selectedEmployee) return;
    try {
      await ticketApi.assign(ticketId, { assignedToUserId: selectedEmployee });
      setTickets(prev => prev.filter(t => t.id !== ticketId));
      setAssigning(null);
      setSelectedEmployee('');
      setSuccessMsg('Ticket assigned successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const getPriorityStyle = (priority) => {
    if (priority === 'HIGH') return 'text-rose-600 bg-rose-500/8 border border-rose-500/15 shadow-sm';
    if (priority === 'MEDIUM') return 'text-amber-600 bg-amber-500/8 border border-amber-500/15';
    return 'text-emerald-600 bg-emerald-500/8 border border-emerald-500/15';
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
          <ClipboardList size={24} className="text-purple-600" />
          Unassigned Tickets
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest bg-slate-100 border border-slate-200 px-3 py-1 rounded-xl">
            {tickets.length} available
          </span>
        </h1>
      </div>

      {successMsg && (
        <div className="px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/15 flex items-center gap-2 text-emerald-750 text-xs font-bold animate-slide-up">
          <CheckCircle size={16} />
          {successMsg}
        </div>
      )}

      {tickets.length === 0 ? (
        <div className="premium-glass p-12 text-center bg-white/70 border-slate-200/50 shadow-sm max-w-lg mx-auto">
          <CheckCircle size={48} className="mx-auto mb-3 text-emerald-650" />
          <h2 className="text-lg font-bold text-slate-800 mb-1 font-display">All Clean! 🎉</h2>
          <p className="text-xs text-slate-500 leading-relaxed">No unassigned tickets in your department queue.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => (
            <div key={ticket.id} className="premium-glass p-6 bg-white/70 border-slate-200/50 hover:border-slate-300 transition-all duration-300 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <h3 className="text-sm font-bold text-slate-850 font-display">{ticket.title}</h3>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-lg uppercase tracking-wider ${getPriorityStyle(ticket.priority)}`}>
                      {ticket.priority}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-3 leading-relaxed">{ticket.description}</p>
                  <div className="flex gap-4 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    <span>Raised: {formatDate(ticket.createdAt)}</span>
                    <span className="text-slate-300">•</span>
                    <span>Deadline: {formatDate(ticket.slaDeadline)}</span>
                  </div>
                </div>

                <div className="shrink-0 flex items-center">
                  {assigning === ticket.id ? (
                    <div className="flex items-center gap-2 flex-wrap">
                      <select
                        value={selectedEmployee}
                        onChange={(e) => setSelectedEmployee(e.target.value)}
                        className="premium-input border-slate-200 bg-white text-slate-800 py-2 px-3 text-xs w-44"
                      >
                        <option value="">Select employee</option>
                        {employees.map((emp) => (
                          <option key={emp.id} value={emp.id}>
                            {emp.name} ({emp.role.replace('_', ' ')})
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleAssign(ticket.id)}
                        disabled={!selectedEmployee}
                        className="premium-btn premium-btn-primary py-2 px-4 text-xs"
                      >
                        Assign
                      </button>
                      <button
                        onClick={() => { setAssigning(null); setSelectedEmployee(''); }}
                        className="premium-btn premium-btn-secondary py-2 px-4 text-xs border-slate-200"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setAssigning(ticket.id)}
                      className="premium-btn premium-btn-secondary py-2 px-4 text-xs border-slate-200 flex items-center gap-1.5 hover:border-purple-500/30 text-purple-600 font-bold shadow-sm"
                    >
                      <UserPlus size={14} />
                      Assign Task
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
