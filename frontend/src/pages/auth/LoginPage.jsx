import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { authApi } from '@/services/api';
import { LogIn, Mail, Lock, AlertCircle, Sparkles, X, CheckCircle2 } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  
  // Login states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Forgot password states
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetPasswordVal, setResetPasswordVal] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await login(email, password);
      const roleRoutes = { USER: '/user', EMPLOYEE: '/employee', DEPT_HEAD: '/head', ADMIN: '/admin' };
      navigate(roleRoutes[data.role] || '/');
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetError('');
    setResetSuccess('');
    setResetLoading(true);

    try {
      await authApi.resetPassword({ email: resetEmail, newPassword: resetPasswordVal });
      setResetSuccess('Password reset successfully! You can now log in.');
      setResetEmail('');
      setResetPasswordVal('');
      setTimeout(() => setResetModalOpen(false), 2500);
    } catch (err) {
      setResetError(err.response?.data?.error || 'Failed to reset password');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#f8fafc] relative overflow-hidden">
      {/* Ambient background decoration */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-indigo-500/5 filter blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] rounded-full bg-cyan-500/5 filter blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10 animate-slide-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center text-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-lg shadow-indigo-500/20 text-white">
            🎮
          </div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight font-display">CampusTickets</h1>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1 flex items-center justify-center gap-1">
            <Sparkles size={12} className="text-indigo-600" /> College Game Hub
          </p>
        </div>

        {/* Login Card */}
        <div className="premium-glass p-8 border border-slate-200/50 bg-white/70 relative overflow-hidden shadow-md">
          {/* Accent line */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-indigo-500 to-cyan-500" />

          <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2 font-display">
            <LogIn size={20} className="text-indigo-600" />
            Sign In
          </h2>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/8 border border-red-500/15 flex items-center gap-2 text-red-700 text-xs font-bold animate-shake">
              <AlertCircle size={16} className="shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@college.edu"
                  required
                  className="premium-input pl-11 border-slate-200"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Password</label>
                <button
                  type="button"
                  onClick={() => {
                    setResetError('');
                    setResetSuccess('');
                    setResetEmail('');
                    setResetPasswordVal('');
                    setResetModalOpen(true);
                  }}
                  className="text-[10px] text-indigo-600 hover:text-indigo-700 font-bold underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="premium-input pl-11 border-slate-200"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full premium-btn premium-btn-primary"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Authenticating...
                </span>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-slate-500 text-xs font-semibold">
            Don't have an account?{' '}
            <Link to="/register" className="text-indigo-600 hover:text-indigo-700 transition-colors font-bold underline underline-offset-4">
              Register here
            </Link>
          </p>
        </div>
      </div>

      {/* Forgot Password Reset Modal */}
      {resetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-fade-in">
          <div className="premium-glass p-8 w-full max-w-md mx-4 bg-white border-indigo-500/20 shadow-2xl relative animate-slide-up">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-indigo-500 to-cyan-500" />
            
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-md font-bold text-slate-800 flex items-center gap-2 font-display">
                <Lock size={18} className="text-indigo-600" />
                Reset Password
              </h3>
              <button 
                onClick={() => setResetModalOpen(false)} 
                className="text-slate-400 hover:text-slate-700 cursor-pointer transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {resetError && (
              <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/8 border border-red-500/15 flex items-center gap-2 text-red-700 text-xs font-bold animate-shake">
                <AlertCircle size={16} />
                {resetError}
              </div>
            )}
            {resetSuccess && (
              <div className="mb-4 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/15 flex items-center gap-2 text-emerald-705 text-xs font-bold animate-slide-up">
                <CheckCircle2 size={16} />
                {resetSuccess}
              </div>
            )}

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">Email Address</label>
                <input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="name@college.edu"
                  required
                  className="premium-input border-slate-200"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">New Password</label>
                <input
                  type="password"
                  value={resetPasswordVal}
                  onChange={(e) => setResetPasswordVal(e.target.value)}
                  placeholder="Min. 6 characters"
                  required
                  minLength={6}
                  className="premium-input border-slate-200"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setResetModalOpen(false)}
                  className="flex-1 premium-btn premium-btn-secondary py-2.5 text-xs border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="flex-1 premium-btn premium-btn-primary py-2.5 text-xs font-bold"
                >
                  {resetLoading ? 'Resetting...' : 'Reset Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
