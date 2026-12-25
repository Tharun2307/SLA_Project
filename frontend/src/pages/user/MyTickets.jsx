import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { ticketApi } from '@/services/api';
import { formatDate } from '@/lib/utils';
import { ListTodo, Search } from 'lucide-react';

export default function MyTickets() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  useEffect(() => {
    ticketApi.getByUser(user.id)
      .then((res) => setTickets(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user.id]);

  const filtered = tickets
    .filter(t => filterStatus === 'ALL' || t.status === filterStatus)
    .filter(t =>
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.description.toLowerCase().includes(search.toLowerCase())
    );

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
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2 font-display">
          <ListTodo size={24} className="text-cyan-600" />
          My Tickets
        </h1>
        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl">
          {filtered.length} {filtered.length === 1 ? 'ticket' : 'tickets'} filtered
        </span>
      </div>

      {/* Filters */}
      <div className="flex gap-4 flex-wrap items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tickets..."
            className="premium-input pl-11 py-2 text-xs border-slate-200"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                filterStatus === status
                  ? 'bg-cyan-500/10 text-cyan-700 border border-cyan-500/15 font-bold shadow-sm'
                  : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50 hover:text-slate-700'
              }`}
            >
              {status.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Tickets Table */}
      <div className="premium-table-container">
        <table className="premium-table">
          <thead>
            <tr>
              <th>Title / Description</th>
              <th>Category</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Created Date</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-12 text-slate-400 font-bold text-xs uppercase tracking-wider">
                  No tickets found matching your query
                </td>
              </tr>
            ) : (
              filtered.map((ticket) => (
                <tr key={ticket.id}>
                  <td>
                    <p className="text-xs font-bold text-slate-800 leading-snug">{ticket.title}</p>
                    <p className="text-[10px] text-slate-500 mt-1 font-semibold max-w-sm truncate">{ticket.description}</p>
                  </td>
                  <td>
                    <span className="text-[10px] font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg uppercase tracking-wider">
                      {ticket.category}
                    </span>
                  </td>
                  <td>
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-wider ${getPriorityStyle(ticket.priority)}`}>
                      {ticket.priority}
                    </span>
                  </td>
                  <td>
                    <span className={getStatusStyle(ticket.status)}>
                      {ticket.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="text-[10px] text-slate-500 font-semibold">
                    {formatDate(ticket.createdAt)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
