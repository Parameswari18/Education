import React, { useState } from 'react';
import {
  FiX, FiUser, FiMail, FiBook, FiAward, FiBarChart2,
  FiCheckCircle, FiCalendar, FiStar, FiHelpCircle,
} from 'react-icons/fi';
import { courses as builtInCourses } from '../../data/courses';
import { formatDate, getInitials, getAvatarColor, getScoreColor } from '../../utils/helpers';

// Resolve course name from id (built-in or custom)
const resolveCourse = (courseId, customCourses = []) => {
  const all = [...builtInCourses, ...customCourses];
  return all.find((c) => String(c.id) === String(courseId));
};

export default function UserDetailModal({ user, onClose }) {
  const [tab, setTab] = useState('overview');

  if (!user) return null;

  const tabs = [
    { key: 'overview',  label: 'Overview',     icon: FiUser },
    { key: 'courses',   label: 'Courses',       icon: FiBook },
    { key: 'quiz',      label: 'Quiz Scores',   icon: FiHelpCircle },
    { key: 'certs',     label: 'Certificates',  icon: FiAward },
  ];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center gap-4 px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-600 to-indigo-600">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg ${getAvatarColor(user.name)}`}>
            {getInitials(user.name)}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-white text-lg truncate">{user.name}</h2>
            <p className="text-blue-200 text-sm">@{user.username} · {user.email}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors">
            <FiX size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setTab(key)}
              className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium transition-colors flex-1 justify-center ${
                tab === key
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-white dark:bg-gray-900'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}>
              <Icon size={14} /> <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">

          {/* ── Overview ── */}
          {tab === 'overview' && (
            <div className="space-y-5">
              {/* Stats grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { label: 'Enrolled',    value: user.stats.enrolledCount,    color: 'bg-blue-500' },
                  { label: 'Completed',   value: user.stats.completedCount,   color: 'bg-green-500' },
                  { label: 'Certificates',value: user.stats.certificateCount, color: 'bg-purple-500' },
                  { label: 'Quizzes',     value: user.stats.quizCount,        color: 'bg-orange-500' },
                  { label: 'Avg Progress',value: `${user.stats.avgProgress}%`,color: 'bg-teal-500' },
                  { label: 'Avg Quiz',    value: user.stats.quizCount > 0 ? `${user.stats.avgQuiz}%` : 'N/A', color: 'bg-pink-500' },
                ].map(({ label, value, color }) => (
                  <div key={label} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-center">
                    <p className={`text-xl font-bold text-gray-900 dark:text-white`}>{value}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
                  </div>
                ))}
              </div>

              {/* Profile info */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 space-y-3">
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Profile Details</h3>
                {[
                  { icon: FiUser,     label: 'Full Name',  value: user.name },
                  { icon: FiMail,     label: 'Email',      value: user.email },
                  { icon: FiCalendar, label: 'Joined',     value: formatDate(user.joinDate) },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-3">
                    <Icon className="text-gray-400 flex-shrink-0" size={15} />
                    <span className="text-xs text-gray-500 dark:text-gray-400 w-20 flex-shrink-0">{label}</span>
                    <span className="text-sm text-gray-800 dark:text-gray-200 font-medium">{value}</span>
                  </div>
                ))}
              </div>

              {/* Skills */}
              {user.skills?.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Skills</p>
                  <div className="flex flex-wrap gap-2">
                    {user.skills.map((s) => (
                      <span key={s} className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs px-2.5 py-1 rounded-full">{s}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Interests */}
              {user.interests?.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Learning Interests</p>
                  <div className="flex flex-wrap gap-2">
                    {user.interests.map((i) => (
                      <span key={i} className="bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs px-2.5 py-1 rounded-full">{i}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── Courses ── */}
          {tab === 'courses' && (
            <div className="space-y-3">
              {user.enrolled.length === 0 ? (
                <div className="text-center py-10 text-gray-400 dark:text-gray-500">
                  <FiBook size={36} className="mx-auto mb-2 opacity-40" />
                  <p>No courses enrolled yet</p>
                </div>
              ) : (
                user.enrolled.map((courseId) => {
                  const course = resolveCourse(courseId, user.customCourses);
                  const prog = user.progress[courseId] || { percentage: 0, completedLessons: [] };
                  return (
                    <div key={courseId} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-900 dark:text-white text-sm truncate">
                            {course?.title || `Course #${courseId}`}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            {course?.category || 'Custom'} · {course?.instructor || 'N/A'}
                          </p>
                        </div>
                        <span className={`text-xs font-bold px-2 py-1 rounded-full flex-shrink-0 ${
                          prog.percentage === 100
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                            : prog.percentage > 0
                            ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                            : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                        }`}>
                          {prog.percentage === 100 ? '✓ Done' : `${prog.percentage}%`}
                        </span>
                      </div>
                      {/* Progress bar */}
                      <div className="mt-3">
                        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                          <span>{prog.completedLessons?.length || 0}/{course?.lessons?.length || '?'} lessons</span>
                          <span>{prog.percentage}%</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                          <div className={`h-1.5 rounded-full progress-bar ${prog.percentage === 100 ? 'bg-green-500' : 'bg-blue-500'}`}
                            style={{ width: `${prog.percentage}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* ── Quiz Scores ── */}
          {tab === 'quiz' && (
            <div className="space-y-3">
              {Object.keys(user.quizScores).length === 0 ? (
                <div className="text-center py-10 text-gray-400 dark:text-gray-500">
                  <FiHelpCircle size={36} className="mx-auto mb-2 opacity-40" />
                  <p>No quiz scores yet</p>
                </div>
              ) : (
                Object.entries(user.quizScores).map(([courseId, score]) => {
                  const course = resolveCourse(courseId, user.customCourses);
                  return (
                    <div key={courseId} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-lg font-bold flex-shrink-0 ${
                        score.percentage >= 80 ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                        : score.percentage >= 60 ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300'
                        : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                      }`}>
                        {score.percentage}%
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 dark:text-white text-sm truncate">
                          {course?.title || `Course #${courseId}`}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                          {score.score}/{score.total} correct · {formatDate(score.date)}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* ── Certificates ── */}
          {tab === 'certs' && (
            <div className="space-y-3">
              {user.certificates.length === 0 ? (
                <div className="text-center py-10 text-gray-400 dark:text-gray-500">
                  <FiAward size={36} className="mx-auto mb-2 opacity-40" />
                  <p>No certificates earned yet</p>
                </div>
              ) : (
                user.certificates.map((cert) => (
                  <div key={cert.id} className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 border border-purple-200 dark:border-purple-700 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
                        <FiAward className="text-white" size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 dark:text-white text-sm">{cert.courseName}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                          Issued: {formatDate(cert.completionDate)}
                        </p>
                        <p className="text-xs font-mono text-purple-600 dark:text-purple-400 mt-1">{cert.id}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
