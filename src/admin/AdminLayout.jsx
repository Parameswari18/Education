import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate, Link, useLocation } from 'react-router-dom';
import {
  FiGrid, FiUsers, FiShield, FiActivity, FiLogOut,
  FiMenu, FiX, FiSun, FiMoon, FiChevronDown, FiBook,
  FiBarChart2, FiAward,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { getInitials, getAvatarColor, formatDate } from '../utils/helpers';
import ToastContainer from '../components/Toast';

const navItems = [
  { to: '/admin/dashboard', icon: FiGrid,     label: 'Dashboard'       },
  { to: '/admin/users',     icon: FiUsers,    label: 'Users'           },
  { to: '/admin/courses',   icon: FiBook,     label: 'Courses'         },
  { to: '/admin/quizzes',   icon: FiBarChart2,label: 'Quiz & Progress' },
  { to: '/admin/certs',     icon: FiAward,    label: 'Certificates'    },
  { to: '/admin/staff',     icon: FiShield,   label: 'Staff'           },
  { to: '/admin/activity',  icon: FiActivity, label: 'Activity Log'    },
];

export default function AdminLayout({ children }) {
  const { authUser, logout, theme, toggleTheme, sidebarOpen, setSidebarOpen } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const h = (e) => { if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  useEffect(() => { setSidebarOpen(false); }, [location.pathname]);

  const handleLogout = () => { logout(); navigate('/login'); };

  const currentNav = navItems.find((n) => location.pathname === n.to);
  const pageTitle  = currentNav?.label || 'Admin Panel';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-full w-64 z-40 flex flex-col bg-gradient-to-b from-slate-900 to-slate-950 border-r border-white/5 shadow-2xl transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:z-auto`}>
        {/* Brand */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/8">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0">
            <FiShield className="text-white" size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-black text-white text-base tracking-tight">EduTrack</p>
            <p className="text-blue-400/70 text-xs font-medium">Admin Panel</p>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="text-white/30 hover:text-white lg:hidden p-1">
            <FiX size={18} />
          </button>
        </div>

        {/* Admin profile */}
        <div className="mx-3 my-3 bg-white/5 rounded-2xl p-3 border border-white/8">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0 ${getAvatarColor(authUser?.name)}`}>
              {getInitials(authUser?.name)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-semibold truncate">{authUser?.name}</p>
              <p className="text-slate-400 text-xs truncate">{authUser?.email}</p>
            </div>
          </div>
          <div className="mt-2">
            <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
              {authUser?.role === 'superadmin' ? '⭐ Super Admin' : authUser?.role === 'moderator' ? '🛡 Moderator' : '👤 Staff'}
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest px-3 py-2">Main Menu</p>
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20'
                    : 'text-slate-400 hover:bg-white/8 hover:text-white'
                }`
              }>
              {({ isActive }) => (
                <>
                  <Icon size={17} className={isActive ? 'text-white' : 'text-slate-500 group-hover:text-white'} />
                  <span className="flex-1">{label}</span>
                </>
              )}
            </NavLink>
          ))}
          <div className="pt-3">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest px-3 py-2">External</p>
            <Link to="/student/dashboard" target="_blank"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:bg-white/8 hover:text-white transition-all">
              <FiBook size={17} className="text-slate-500" />
              <span>Student App</span>
              <span className="text-slate-600 text-xs ml-auto">↗</span>
            </Link>
          </div>
        </nav>

        {/* Logout */}
        <div className="px-3 pb-4 pt-2 border-t border-white/8">
          <button onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 w-full transition-all">
            <FiLogOut size={17} /> Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="sticky top-0 z-20 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 px-4 py-3">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors lg:hidden">
              <FiMenu size={20} />
            </button>
            <div className="flex-1 min-w-0">
              <h1 className="font-bold text-gray-900 dark:text-white text-base">{pageTitle}</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block">{formatDate(new Date().toISOString())}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={toggleTheme}
                className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                {theme === 'dark' ? <FiSun size={18} /> : <FiMoon size={18} />}
              </button>
              <div className="relative" ref={profileRef}>
                <button onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold ${getAvatarColor(authUser?.name)}`}>
                    {getInitials(authUser?.name)}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-sm font-semibold text-gray-800 dark:text-white leading-tight">{authUser?.name?.split(' ')[0]}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight capitalize">{authUser?.role}</p>
                  </div>
                  <FiChevronDown size={14} className="text-gray-400 hidden sm:block" />
                </button>
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden animate-slide-in z-50">
                    <div className="px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600">
                      <p className="font-bold text-white text-sm">{authUser?.name}</p>
                      <p className="text-blue-200 text-xs truncate">{authUser?.email}</p>
                    </div>
                    <div className="p-2">
                      <button onClick={handleLogout}
                        className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl w-full transition-colors">
                        <FiLogOut size={14} /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 md:p-6 overflow-auto">
          <div className="max-w-7xl mx-auto animate-fade-in">
            {children}
          </div>
        </main>
      </div>

      <ToastContainer />
    </div>
  );
}
