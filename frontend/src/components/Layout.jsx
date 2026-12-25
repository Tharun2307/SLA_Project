import { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { authApi } from '@/services/api';
import {
  LayoutDashboard, Ticket, ListTodo, Trophy, Users, Settings, Building2,
  ClipboardList, UserCog, LogOut, Menu, X, ChevronRight, Sparkles, Bell, KeyRound, AlertCircle, CheckCircle2
} from 'lucide-react';

const roleConfig = {
  USER: {
    label: 'Student / Faculty',
    color: 'text-cyan-600 glow-text-user',
    bgColor: 'bg-cyan-500/8',
    borderColor: 'border-cyan-500/15',
    accentClass: 'glass-glow-user',
    navItems: [
      { to: '/user', icon: LayoutDashboard, label: 'Dashboard', end: true },
      { to: '/user/raise-ticket', icon: Ticket, label: 'Raise Ticket' },
      { to: '/user/my-tickets', icon: ListTodo, label: 'My Tickets' },
      { to: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
    ],
  },
  EMPLOYEE: {
    label: 'Employee',
    color: 'text-emerald-600 glow-text-employee',
    bgColor: 'bg-emerald-500/8',
    borderColor: 'border-emerald-500/15',
    accentClass: 'glass-glow-employee',
    navItems: [
      { to: '/employee', icon: LayoutDashboard, label: 'Dashboard', end: true },
      { to: '/employee/assigned', icon: ClipboardList, label: 'My Assignments' },
      { to: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
    ],
  },
  DEPT_HEAD: {
    label: 'Department Head',
    color: 'text-purple-600 glow-text-head',
    bgColor: 'bg-purple-500/8',
    borderColor: 'border-purple-500/15',
    accentClass: 'glass-glow-head',
    navItems: [
      { to: '/head', icon: LayoutDashboard, label: 'Dashboard', end: true },
      { to: '/head/unassigned', icon: ClipboardList, label: 'Unassigned Tickets' },
      { to: '/head/team', icon: Users, label: 'Team' },
      { to: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
    ],
  },
  ADMIN: {
    label: 'Administrator',
    color: 'text-amber-600 glow-text-admin',
    bgColor: 'bg-amber-500/8',
    borderColor: 'border-amber-500/15',
    accentClass: 'glass-glow-admin',
    navItems: [
      { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
      { to: '/admin/users', icon: UserCog, label: 'User Management' },
      { to: '/admin/departments', icon: Building2, label: 'Departments' },
      { to: '/admin/settings', icon: Settings, label: 'Settings' },
      { to: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
    ],
  },
};

export default function Layout() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Notifications State
  const [notiOpen, setNotiOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  // Change Password Modal State
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);

  const config = roleConfig[user?.role] || roleConfig.USER;

  // Initialize notifications from localStorage
  useEffect(() => {
    if (!user) return;
    const saved = localStorage.getItem(`notifications_${user.id}`);
    if (saved) {
      setNotifications(JSON.parse(saved));
    } else {
      const defaults = {
        ADMIN: [
          { id: 1, text: '🔒 Security Alert: New administrator registered.', read: false, time: '5m ago' },
          { id: 2, text: '⚙️ SLA parameters updated for IT department.', read: false, time: '1h ago' },
          { id: 3, text: '📈 User registration increased by 15% this week.', read: true, time: '1d ago' },
        ],
        DEPT_HEAD: [
          { id: 1, text: '📥 New Ticket: Room 204 AC malfunctioning.', read: false, time: '2m ago' },
          { id: 2, text: '⏰ SLA Warning: Ticket #1023 is close to breaching deadline.', read: false, time: '15m ago' },
          { id: 3, text: '👥 Member update: John Doe resolved ticket #1020.', read: true, time: '2h ago' },
        ],
        EMPLOYEE: [
          { id: 1, text: '⚡ New Assignment: WiFi connection failure in Block A.', read: false, time: '10m ago' },
          { id: 2, text: '⭐ Score Update: You earned +10 points for ticket #1012.', read: false, time: '1h ago' },
          { id: 3, text: '⏰ SLA Warning: Resolve ticket #1009 within 30 minutes.', read: true, time: '3h ago' },
        ],
        USER: [
          { id: 1, text: '🎉 Resolved: Your ticket for classroom repair is solved.', read: false, time: '10m ago' },
          { id: 2, text: '🟢 Progress update: Your electrical ticket is in progress.', read: false, time: '2h ago' },
          { id: 3, text: '🏆 Leaderboard update: IT department took the 1st place stand!', read: true, time: '5h ago' },
        ]
      };
      const initial = defaults[user.role] || defaults.USER;
      setNotifications(initial);
      localStorage.setItem(`notifications_${user.id}`, JSON.stringify(initial));
    }
  }, [user]);

  const saveNotifications = (newNotis) => {
    setNotifications(newNotis);
    if (user) {
      localStorage.setItem(`notifications_${user.id}`, JSON.stringify(newNotis));
    }
  };

  const handleMarkAsRead = (id) => {
    const updated = notifications.map(n => n.id === id ? { ...n, read: true } : n);
    saveNotifications(updated);
  };

  const handleDismiss = (id, e) => {
    e.stopPropagation();
    const updated = notifications.filter(n => n.id !== id);
    saveNotifications(updated);
  };

  const handleClearAll = () => {
    saveNotifications([]);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdError('');
    setPwdSuccess('');

    if (newPassword !== confirmPassword) {
      setPwdError("New passwords don't match");
      return;
    }

    setPwdLoading(true);
    try {
      await authApi.changePassword({ oldPassword, newPassword });
      setPwdSuccess('Password changed successfully!');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordModalOpen(false), 2000);
    } catch (err) {
      setPwdError(err.response?.data?.error || 'Failed to change password');
    } finally {
      setPwdLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-[#f8fafc] relative">
      {/* Background Glow Blobs */}
      <div className="glow-blob top-0 left-0 bg-indigo-500/4" />
      <div className="glow-blob bottom-0 right-0 bg-cyan-500/4" />

      {/* Sidebar */}
      <aside
        className="h-full shrink-0 transition-all duration-300 flex flex-col relative z-20 md:m-4 md:mr-0"
        style={{
          width: sidebarOpen ? '16rem' : '5.5rem',
        }}
      >
        <div className="h-full w-full premium-glass flex flex-col overflow-hidden border border-slate-200/50 bg-white/70 relative shadow-sm">
          {/* Top indicator glow */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-indigo-500 to-cyan-500 opacity-60" />

          {/* Logo */}
          <div className="p-5 flex items-center gap-3 border-b border-slate-100 shrink-0">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-black shrink-0 bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-md shadow-indigo-500/15 text-white">
              🎮
            </div>
            {sidebarOpen && (
              <div className="animate-fade-in truncate">
                <h1 className="text-sm font-black text-slate-800 tracking-tight font-display">CampusTickets</h1>
                <p className="text-[10px] text-indigo-600 font-extrabold uppercase tracking-widest flex items-center gap-1">
                  <Sparkles size={10} /> Active Hub
                </p>
              </div>
            )}
          </div>

          {/* Role Badge & Profile Details */}
          {sidebarOpen && (
            <div className={`mx-4 mt-4 px-3.5 py-2.5 rounded-xl ${config.bgColor} border ${config.borderColor} shrink-0 transition-all`}>
              <div className="flex items-center justify-between">
                <p className={`text-[10px] font-bold uppercase tracking-wider ${config.color.split(' ')[0]}`}>{config.label}</p>
                {typeof user?.personalHonorScore === 'number' && (
                  <span className="text-[9px] font-extrabold bg-amber-500/10 text-amber-700 px-2 py-0.5 rounded-md flex items-center gap-0.5 shadow-sm border border-amber-500/15">
                    ⭐ {user.personalHonorScore}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-700 font-bold truncate mt-1">{user?.name}</p>
              <button
                onClick={() => {
                  setPwdError('');
                  setPwdSuccess('');
                  setPasswordModalOpen(true);
                }}
                className="text-[9px] text-indigo-600 hover:text-indigo-700 font-bold underline mt-1.5 flex items-center gap-1 cursor-pointer transition-colors"
              >
                <KeyRound size={10} /> Change Password
              </button>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 px-3 mt-6 space-y-1 overflow-y-auto">
            {config.navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative
                  ${isActive
                    ? `${config.bgColor} ${config.color.split(' ')[0]} border-l-2 border-indigo-500 pl-2 font-bold shadow-sm`
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-500/5 border-l-2 border-transparent'
                  }`
                }
              >
                <item.icon size={18} className="shrink-0" />
                {sidebarOpen && (
                  <span className="text-xs font-bold tracking-wide truncate">{item.label}</span>
                )}
                {sidebarOpen && (
                  <ChevronRight size={12} className="ml-auto opacity-0 group-hover:opacity-60 transition-opacity text-slate-400 group-hover:text-slate-700" />
                )}
              </NavLink>
            ))}
          </nav>

          {/* Bottom: Logout */}
          <div className="p-3 border-t border-slate-100 shrink-0">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-3 rounded-xl text-slate-500 hover:text-red-650 hover:bg-red-500/5 transition-all duration-200 w-full cursor-pointer"
            >
              <LogOut size={18} className="shrink-0" />
              {sidebarOpen && <span className="text-xs font-bold tracking-wide">Logout</span>}
            </button>
          </div>
        </div>

        {/* Toggle Button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute -right-3 top-7 w-6 h-6 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors z-30 cursor-pointer shadow-sm"
        >
          {sidebarOpen ? <X size={10} /> : <Menu size={10} />}
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="h-full flex-1 flex flex-col overflow-hidden relative z-10">
        {/* Header */}
        <header className="sticky top-0 z-35 flex items-center justify-between shrink-0 px-6 md:px-12 py-4 bg-white/70 backdrop-blur-md border-b border-slate-100">
          <div>
            <h2 className="text-md font-extrabold text-slate-800 tracking-tight">
              Welcome back, <span className={`${config.color.split(' ')[0]}`}>{user?.name}</span>
            </h2>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>
          
          <div className="flex items-center gap-4 relative">
            {/* Notification bell Popover toggle */}
            <button
              onClick={() => setNotiOpen(!notiOpen)}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer relative border ${
                notiOpen 
                  ? 'bg-slate-200 border-slate-300 text-slate-800 shadow-inner' 
                  : 'bg-slate-100 border-slate-200/50 text-slate-400 hover:text-slate-700'
              }`}
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-indigo-600 shadow-md shadow-indigo-600/30 animate-pulse-glow" />
              )}
            </button>

            {/* Notification Popover Drawer */}
            {notiOpen && (
              <>
                {/* Backdrop click closer */}
                <div className="fixed inset-0 z-40" onClick={() => setNotiOpen(false)} />
                <div className="absolute right-0 top-12 w-80 premium-glass border border-slate-200 bg-white shadow-xl z-50 p-4 animate-slide-up rounded-2xl">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                    <p className="text-xs font-bold text-slate-800 font-display flex items-center gap-1.5">
                      <Bell size={14} className="text-indigo-600" /> Notifications
                      {unreadCount > 0 && (
                        <span className="bg-indigo-600/10 text-indigo-700 px-2 py-0.5 rounded-full text-[9px] font-black">
                          {unreadCount} NEW
                        </span>
                      )}
                    </p>
                    {notifications.length > 0 && (
                      <button
                        onClick={handleClearAll}
                        className="text-[9px] text-slate-405 hover:text-red-650 font-bold uppercase transition-colors"
                      >
                        Clear All
                      </button>
                    )}
                  </div>

                  <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                    {notifications.length === 0 ? (
                      <div className="text-center py-8 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                        No notifications
                      </div>
                    ) : (
                      notifications.map((noti) => (
                        <div
                          key={noti.id}
                          onClick={() => handleMarkAsRead(noti.id)}
                          className={`p-3 rounded-xl border text-[11px] leading-relaxed transition-all cursor-pointer relative group flex justify-between gap-2 ${
                            noti.read 
                              ? 'bg-slate-50/50 border-slate-100 text-slate-450' 
                              : 'bg-indigo-50/20 border-indigo-50/40 text-indigo-955 font-semibold'
                          }`}
                        >
                          <div>
                            <p>{noti.text}</p>
                            <span className="text-[9px] text-slate-400 mt-1 block font-normal">{noti.time}</span>
                          </div>
                          <button
                            onClick={(e) => handleDismiss(noti.id, e)}
                            className="text-slate-455 hover:text-red-505 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Role Badge */}
            <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider ${config.bgColor} ${config.color.split(' ')[0]} border ${config.borderColor}`}>
              {user?.role?.replace('_', ' ')}
            </div>
          </div>
        </header>

        {/* Page Content (Scrollable Container) */}
        <div className="flex-1 overflow-y-auto px-6 md:px-12 py-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </div>
      </main>

      {/* Change Password Modal */}
      {passwordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-fade-in">
          <div className="premium-glass p-8 w-full max-w-md mx-4 bg-white border-indigo-500/20 shadow-2xl relative animate-slide-up">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-indigo-500 to-cyan-500" />
            
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-md font-bold text-slate-800 flex items-center gap-2 font-display">
                <KeyRound size={18} className="text-indigo-650" />
                Change Password
              </h3>
              <button 
                onClick={() => setPasswordModalOpen(false)} 
                className="text-slate-400 hover:text-slate-700 cursor-pointer transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {pwdError && (
              <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/8 border border-red-500/15 flex items-center gap-2 text-red-700 text-xs font-bold animate-shake">
                <AlertCircle size={16} />
                {pwdError}
              </div>
            )}
            {pwdSuccess && (
              <div className="mb-4 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/15 flex items-center gap-2 text-emerald-705 text-xs font-bold animate-slide-up">
                <CheckCircle2 size={16} />
                {pwdSuccess}
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">Current Password</label>
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="premium-input border-slate-200"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  required
                  minLength={6}
                  className="premium-input border-slate-200"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  required
                  className="premium-input border-slate-200"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(false)}
                  className="flex-1 premium-btn premium-btn-secondary py-2.5 text-xs border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pwdLoading}
                  className="flex-1 premium-btn premium-btn-primary py-2.5 text-xs font-bold"
                >
                  {pwdLoading ? 'Saving...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
