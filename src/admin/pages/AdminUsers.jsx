import React, { useState, useEffect, useMemo } from 'react';
import { FiSearch, FiEye, FiRefreshCw, FiAward, FiX, FiCalendar, FiMail, FiUser, FiClock } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { getInitials, getAvatarColor, formatDate } from '../../utils/helpers';
import { allBuiltInCourses } from '../../data/courses';

function UserModal({ user, onClose }) {
  const [tab, setTab] = useState('overview');
  if (!user) return null;
  const rc = (id) => allBuiltInCourses.find((c) => String(c.id) === String(id));

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center gap-4 px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg ${getAvatarColor(user.name)}`}>{getInitials(user.name)}</div>
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-white text-lg truncate">{user.name}</h2>
            <p className="text-blue-200 text-sm">@{user.username} · {user.email}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10"><FiX size={20} /></button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
          {['overview', 'courses', 'quizzes', 'certs', 'history'].map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-1 py-3 text-xs font-semibold capitalize transition-colors ${tab === t ? 'text-blue-600 border-b-2 border-blue-600 bg-white dark:bg-gray-900' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}>
              {t}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {tab === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                {[['Enrolled', user.stats.enrolledCount, 'text-blue-600'], ['Completed', user.stats.completedCount, 'text-green-600'], ['Certs', user.stats.certificateCount, 'text-purple-600'], ['Quizzes', user.stats.quizCount, 'text-orange-600'], ['Avg Progress', user.stats.avgProgress + '%', 'text-teal-600'], ['Avg Quiz', user.stats.quizCount > 0 ? user.stats.avgQuiz + '%' : 'N/A', 'text-pink-600']].map(([l, v, c]) => (
                  <div key={l} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-center">
                    <p className={`text-xl font-bold ${c}`}>{v}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{l}</p>
                  </div>
                ))}
              </div>
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 space-y-2">
                {[[FiUser, 'Name', user.name], [FiMail, 'Email', user.email], [FiCalendar, 'Joined', formatDate(user.joinDate)], [FiClock, 'Last Seen', formatDate(user.stats.lastSeen)]].map(([Icon, l, v]) => (
                  <div key={l} className="flex items-center gap-3">
                    <Icon className="text-gray-400" size={14} />
                    <span className="text-xs text-gray-500 dark:text-gray-400 w-20">{l}</span>
                    <span className="text-sm text-gray-800 dark:text-gray-200 font-medium">{v}</span>
                  </div>
                ))}
              </div>
              {user.skills?.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Skills</p>
                  <div className="flex flex-wrap gap-2">
                    {user.skills.map((s) => <span key={s} className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs px-2.5 py-1 rounded-full">{s}</span>)}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'courses' && (
            <div className="space-y-3">
              {user.enrolled.length === 0
                ? <p className="text-center py-8 text-gray-400 text-sm">No courses enrolled</p>
                : user.enrolled.map((cid) => {
                    const course = rc(cid);
                    const prog = user.progress[cid] || { percentage: 0, completedLessons: [] };
                    return (
                      <div key={cid} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white text-sm">{course?.title || 'Course #' + cid}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{course?.category} · {course?.instructor}</p>
                          </div>
                          <span className={`text-xs font-bold px-2 py-1 rounded-full ${prog.percentage === 100 ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' : prog.percentage > 0 ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'}`}>
                            {prog.percentage === 100 ? 'Done' : prog.percentage + '%'}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                          <div className={`h-1.5 rounded-full progress-bar ${prog.percentage === 100 ? 'bg-green-500' : 'bg-blue-500'}`} style={{ width: prog.percentage + '%' }} />
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{prog.completedLessons?.length || 0}/{course?.lessons?.length || '?'} lessons</p>
                      </div>
                    );
                  })}
            </div>
          )}

          {tab === 'quizzes' && (
            <div className="space-y-3">
              {Object.keys(user.quizScores).length === 0
                ? <p className="text-center py-8 text-gray-400 text-sm">No quiz scores yet</p>
                : Object.entries(user.quizScores).map(([cid, score]) => {
                    const course = rc(cid);
                    return (
                      <div key={cid} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 flex items-center gap-4">
                        <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-lg font-bold flex-shrink-0 ${score.percentage >= 80 ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' : score.percentage >= 60 ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'}`}>
                          {score.percentage}%
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-900 dark:text-white text-sm truncate">{course?.title || 'Course #' + cid}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{score.score}/{score.total} correct · {formatDate(score.date)}</p>
                        </div>
                      </div>
                    );
                  })}
            </div>
          )}

          {tab === 'certs' && (
            <div className="space-y-3">
              {user.certificates.length === 0
                ? <p className="text-center py-8 text-gray-400 text-sm">No certificates yet</p>
                : user.certificates.map((cert) => (
                    <div key={cert.id} className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 border border-purple-200 dark:border-purple-700 rounded-xl p-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
                          <FiAward className="text-white" size={18} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-900 dark:text-white text-sm">{cert.courseName}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Issued: {formatDate(cert.completionDate)}</p>
                          <p className="text-xs font-mono text-purple-600 dark:text-purple-400 mt-1">{cert.id}</p>
                        </div>
                      </div>
                    </div>
                  ))}
            </div>
          )}

          {tab === 'history' && (
            <div className="space-y-2">
              {user.loginHistory.length === 0
                ? <p className="text-center py-8 text-gray-400 text-sm">No login history recorded</p>
                : user.loginHistory.map((h) => (
                    <div key={h.id} className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800 rounded-xl px-4 py-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-gray-800 dark:text-gray-200 font-medium">{h.action}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(h.timestamp).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminUsers() {
  const { fetchAllUsers } = useAuth();
  const [users, setUsers]     = useState([]);
  const [search, setSearch]   = useState('');
  const [sort, setSort]       = useState('joined_desc');
  const [filter, setFilter]   = useState('all');
  const [selected, setSelected] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const PER = 10;

  const load = () => setUsers(fetchAllUsers());
  useEffect(() => { load(); }, []);

  const refresh = async () => {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 400));
    load();
    setRefreshing(false);
  };

  const filtered = useMemo(() => {
    let list = [...users];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((u) => u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }
    if (filter === 'enrolled')     list = list.filter((u) => u.stats.enrolledCount > 0);
    if (filter === 'not_enrolled') list = list.filter((u) => u.stats.enrolledCount === 0);
    if (filter === 'certified')    list = list.filter((u) => u.stats.certificateCount > 0);
    list.sort((a, b) => {
      if (sort === 'name_asc')      return a.name.localeCompare(b.name);
      if (sort === 'name_desc')     return b.name.localeCompare(a.name);
      if (sort === 'joined_asc')    return new Date(a.joinDate) - new Date(b.joinDate);
      if (sort === 'enrolled_desc') return b.stats.enrolledCount - a.stats.enrolledCount;
      if (sort === 'progress_desc') return b.stats.avgProgress - a.stats.avgProgress;
      if (sort === 'quiz_desc')     return b.stats.avgQuiz - a.stats.avgQuiz;
      return new Date(b.joinDate) - new Date(a.joinDate);
    });
    return list;
  }, [users, search, sort, filter]);

  useEffect(() => setPage(1), [search, sort, filter]);
  const totalPages = Math.ceil(filtered.length / PER);
  const paginated  = filtered.slice((page - 1) * PER, page * PER);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Users</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">{users.length} registered users</p>
        </div>
        <button onClick={refresh} className={`flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${refreshing ? 'opacity-60' : ''}`}>
          <FiRefreshCw size={14} className={refreshing ? 'loader' : ''} /> Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[['Total Users', users.length, 'text-blue-600 dark:text-blue-400', 'bg-blue-50 dark:bg-blue-900/20'], ['Active Learners', users.filter((u) => u.stats.enrolledCount > 0).length, 'text-green-600 dark:text-green-400', 'bg-green-50 dark:bg-green-900/20'], ['Certified', users.filter((u) => u.stats.certificateCount > 0).length, 'text-purple-600 dark:text-purple-400', 'bg-purple-50 dark:bg-purple-900/20'], ['Quiz Takers', users.filter((u) => u.stats.quizCount > 0).length, 'text-orange-600 dark:text-orange-400', 'bg-orange-50 dark:bg-orange-900/20']].map(([l, v, c, bg]) => (
          <div key={l} className={`${bg} rounded-xl p-4 border border-gray-200 dark:border-gray-700`}>
            <p className={`text-2xl font-black ${c}`}>{v}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{l}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input type="text" placeholder="Search by name, username, email..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="all">All Users</option>
          <option value="enrolled">Enrolled</option>
          <option value="not_enrolled">Not Enrolled</option>
          <option value="certified">Certified</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="joined_desc">Newest First</option>
          <option value="joined_asc">Oldest First</option>
          <option value="name_asc">Name A–Z</option>
          <option value="name_desc">Name Z–A</option>
          <option value="enrolled_desc">Most Enrolled</option>
          <option value="progress_desc">Best Progress</option>
          <option value="quiz_desc">Best Quiz</option>
        </select>
      </div>

      <p className="text-sm text-gray-500 dark:text-gray-400">Showing {paginated.length} of {filtered.length} users</p>

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                {['User', 'Email', 'Joined', 'Enrolled', 'Progress', 'Quiz', 'Certs', 'Action'].map((h) => (
                  <th key={h} className="text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {paginated.length === 0
                ? <tr><td colSpan={8} className="text-center py-12 text-gray-400 dark:text-gray-500">No users found</td></tr>
                : paginated.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0 ${getAvatarColor(u.name)}`}>{getInitials(u.name)}</div>
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white text-sm">{u.name}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">@{u.username}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400 max-w-[160px] truncate">{u.email}</td>
                      <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">{formatDate(u.joinDate)}</td>
                      <td className="px-4 py-3 text-sm font-bold text-blue-600 dark:text-blue-400">{u.stats.enrolledCount}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                            <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: u.stats.avgProgress + '%' }} />
                          </div>
                          <span className="text-xs text-gray-600 dark:text-gray-400">{u.stats.avgProgress}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-sm font-bold ${u.stats.avgQuiz >= 80 ? 'text-green-600 dark:text-green-400' : u.stats.avgQuiz >= 60 ? 'text-yellow-600 dark:text-yellow-400' : u.stats.quizCount === 0 ? 'text-gray-400' : 'text-red-600 dark:text-red-400'}`}>
                          {u.stats.quizCount > 0 ? u.stats.avgQuiz + '%' : '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm font-bold text-purple-600 dark:text-purple-400">{u.stats.certificateCount}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => setSelected(u)}
                          className="flex items-center gap-1.5 bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-600 dark:text-blue-400 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors">
                          <FiEye size={12} /> View
                        </button>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500 dark:text-gray-400">Page {page} of {totalPages}</p>
          <div className="flex gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
              className="px-4 py-2 text-sm font-medium bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              Previous
            </button>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="px-4 py-2 text-sm font-medium bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              Next
            </button>
          </div>
        </div>
      )}

      {selected && <UserModal user={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
