import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  FiHome, FiBook, FiUser, FiAward, FiHeart,
  FiLogOut, FiX, FiBarChart2,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { getInitials, getAvatarColor } from '../utils/helpers';

const studentNav = [
  { to: '/student/dashboard',    icon: FiHome,      label: 'Dashboard'    },
  { to: '/student/courses',      icon: FiBook,      label: 'Courses'      },
  { to: '/student/my-learning',  icon: FiBarChart2, label: 'My Learning'  },
  { to: '/student/favorites',    icon: FiHeart,     label: 'Favorites'    },
  { to: '/student/certificates', icon: FiAward,     label: 'Certificates' },
  { to: '/student/profile',      icon: FiUser,      label: 'Profile'      },
];

export default function Sidebar() {
  const { authUser, logout, sidebarOpen, setSidebarOpen, enrolledCourses } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
    setSidebarOpen(false);
  };

  return (
    <>
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 z-40 transform transition-transform duration-300 ease-in-out pt-16
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto lg:pt-0`}>

        <button onClick={() => setSidebarOpen(false)}
          className="absolute top-4 right-4 p-1 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 lg:hidden">
          <FiX size={18} />
        </button>

        {/* User info */}
        <div className="px-4 py-5 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${getAvatarColor(authUser?.name)}`}>
              {getInitials(authUser?.name)}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-gray-900 dark:text-white text-sm truncate">{authUser?.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{authUser?.email}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
              <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${Math.min(((enrolledCourses || []).length / 6) * 100, 100)}%` }} />
            </div>
            <span className="text-xs text-gray-500 dark:text-gray-400">{(enrolledCourses || []).length} courses</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="px-3 py-4 flex-1">
          <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider px-3 mb-2">Menu</p>
          <ul className="space-y-1">
            {studentNav.map(({ to, icon: Icon, label }) => (
              <li key={to}>
                <NavLink to={to} onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`
                  }>
                  <Icon size={18} /> {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t border-gray-200 dark:border-gray-700">
          <button onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 w-full transition-colors">
            <FiLogOut size={18} /> Logout
          </button>
        </div>
      </aside>
    </>
  );
}
