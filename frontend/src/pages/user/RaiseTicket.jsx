import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ticketApi } from '@/services/api';
import { Ticket, Send, AlertCircle, CheckCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function RaiseTicket() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await ticketApi.create({ title, description, category, priority });
      setSuccess(true);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#06b6d4', '#8b5cf6', '#10b981'],
      });
      setTimeout(() => navigate('/user/my-tickets'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create ticket');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex items-center justify-center h-96 animate-score-pop">
        <div className="text-center premium-glass p-12 border-emerald-500/20 bg-white/70 shadow-sm max-w-md">
          <CheckCircle size={64} className="text-emerald-500 mx-auto mb-4" />
          <h2 className="text-2xl font-black text-slate-800 mb-2 font-display">Ticket Raised! 🎉</h2>
          <p className="text-xs text-slate-500 leading-relaxed">Your issue has been submitted and auto-routed to the department.</p>
          <p className="text-xs font-bold text-slate-400 mt-4 uppercase tracking-widest animate-pulse">Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="premium-glass p-8 border-slate-200/50 bg-white/70 relative overflow-hidden shadow-sm">
        {/* Glow accent */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 to-indigo-500" />

        <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2 font-display">
          <Ticket size={22} className="text-cyan-600" />
          Raise a New Ticket
        </h2>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/8 border border-red-500/15 flex items-center gap-2 text-red-700 text-xs font-bold animate-shake">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Brief description of the issue"
              required
              className="premium-input border-slate-200"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide detailed information about the issue..."
              required
              rows={4}
              className="premium-input border-slate-200 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="premium-input border-slate-200 bg-white text-slate-800"
              >
                <option value="">Select category</option>
                <option value="IT">🖥️ IT (WiFi, Computers, Software)</option>
                <option value="HOUSEKEEPING">🧹 Housekeeping (Cleaning, Furniture)</option>
                <option value="ELECTRICAL">⚡ Electrical (Power, Lights, Fans)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="premium-input border-slate-200 bg-white text-slate-800"
              >
                <option value="LOW">🟢 Low</option>
                <option value="MEDIUM">🟡 Medium</option>
                <option value="HIGH">🔴 High</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full premium-btn premium-btn-primary mt-2"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Submitting Ticket...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <Send size={16} />
                Submit Ticket
              </span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
