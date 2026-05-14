import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBook, FiAward, FiTrendingUp, FiSearch, FiChevronRight, FiCheckCircle } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { courses, subjects } from '../data/courses';
import CourseCard from '../components/CourseCard';
import ProgressBar from '../components/ProgressBar';
import { getInitials, getAvatarColor } from '../utils/helpers';

export default function Dashboard() {
  const { authUser: user, enrolledCourses, progress, certificates } = useAuth();
  const [search, setSearch]        = useState('');
  const [activeSubject, setActive] = useState('All');

  const completedCount = Object.values(progress).filter((p) => p.percentage === 100).length;
  const totalProgress  = enrolledCourses.length > 0
    ? Math.round(enrolledCourses.reduce((s, id) => s + (progress[id]?.percentage || 0), 0) / enrolledCourses.length)
    : 0;

  const filteredCourses = courses.filter((c) => {
    const q = search.toLowerCase();
    const matchSearch  = !q || c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q);
    const matchSubject = activeSubject === 'All' || c.subject === activeSubject;
    return matchSearch && matchSubject;
  });

  const enrolledData = courses.filter((c) => enrolledCourses.includes(c.id));

  const stats = [
    { label: 'Enrolled',     value: enrolledCourses.length, icon: FiBook,      color: 'bg-blue-500',   bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Completed',    value: completedCount,         icon: FiCheckCircle,color: 'bg-green-500',  bg: 'bg-green-50 dark:bg-green-900/20' },
    { label: 'Certificates', value: certificates.length,    icon: FiAward,      color: 'bg-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
    { label: 'Avg Progress', value: totalProgress + '%',    icon: FiTrendingUp, color: 'bg-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20' },
  ];

  const subjectPills = [
    { label: 'All',              color: 'bg-gray-900 dark:bg-white text-white dark:text-gray-900' },
    { label: 'English',          color: 'bg-emerald-600 text-white' },
    { label: 'Maths',            color: 'bg-blue-600 text-white' },
    { label: 'Computer Science', color: 'bg-violet-600 text-white' },
    { label: 'Data Science',     color: 'bg-orange-600 text-white' },
    { label: 'Web Development',  color: 'bg-cyan-600 text-white' },
  ];

  return (
    <div className="space-y-8">

      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-full flex items-center justify-center text-white text-xl font-bold border-2 border-white/30 ${getAvatarColor(user?.name)}`}>
            {getInitials(user?.name)}
          </div>
          <div>
            <h1 className="text-2xl font-bold">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
            <p className="text-blue-100 text-sm mt-0.5">
              {enrolledCourses.length === 0 ? 'Start your learning journey today' : enrolledCourses.length + ' course' + (enrolledCourses.length > 1 ? 's' : '') + ' in progress'}
            </p>
          </div>
        </div>
        {enrolledCourses.length > 0 && (
          <div className="mt-4">
            <div className="flex justify-between text-sm text-blue-100 mb-1">
              <span>Overall Progress</span><span>{totalProgress}%</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2">
              <div className="bg-white h-2 rounded-full transition-all duration-700" style={{ width: totalProgress + '%' }} />
            </div>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className={`${s.bg} rounded-2xl p-4 border border-gray-200 dark:border-gray-700`}>
              <div className={`w-10 h-10 ${s.color} rounded-xl flex items-center justify-center mb-3`}>
                <Icon className="text-white" size={18} />
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{s.label}</p>
            </div>
          );
        })}
      </div>

      {/* Subject cards */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Browse by Subject</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((sub) => {
            const subCourses   = courses.filter((c) => c.subject === sub.name);
            const enrolledIn   = subCourses.filter((c) => enrolledCourses.includes(c.id)).length;
            const completedIn  = subCourses.filter((c) => progress[c.id]?.percentage === 100).length;
            return (
              <Link
                key={sub.id}
                to="/student/courses"
                className={`bg-gradient-to-br ${sub.color} rounded-2xl p-5 text-white hover:opacity-90 hover:scale-[1.02] transition-all shadow-lg`}
              >
                <div className="text-3xl mb-2">{sub.icon}</div>
                <h3 className="font-bold text-lg">{sub.name}</h3>
                <p className="text-white/80 text-xs mt-1 mb-3">{sub.description}</p>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs bg-white/20 px-2.5 py-1 rounded-full font-semibold">{subCourses.length} courses</span>
                  {enrolledIn > 0  && <span className="text-xs bg-white/20 px-2.5 py-1 rounded-full font-semibold">{enrolledIn} enrolled</span>}
                  {completedIn > 0 && <span className="text-xs bg-white/30 px-2.5 py-1 rounded-full font-semibold">✓ {completedIn} done</span>}
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Continue Learning */}
      {enrolledData.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Continue Learning</h2>
            <Link to="/student/my-learning" className="text-sm text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:underline">
              View all <FiChevronRight size={14} />
            </Link>
          </div>
          <div className="space-y-3">
            {enrolledData.slice(0, 3).map((course) => {
              const prog = progress[course.id] || { percentage: 0 };
              return (
                <Link key={course.id} to={'/student/course/' + course.id}
                  className="flex items-center gap-4 bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
                  <img src={course.thumbnail} alt={course.title}
                    className="w-16 h-12 rounded-lg object-cover flex-shrink-0"
                    onError={(e) => { e.target.src = 'https://via.placeholder.com/64x48/6366f1/fff?text=' + course.subject[0]; }} />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 dark:text-white text-sm truncate">{course.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{course.instructor}</p>
                    <ProgressBar percentage={prog.percentage} showLabel={false} height="h-1.5" />
                  </div>
                  <div className="text-right flex-shrink-0">
                    {prog.percentage === 100
                      ? <span className="text-xs font-bold text-green-600 dark:text-green-400 flex items-center gap-1"><FiCheckCircle size={12} /> Done</span>
                      : <><p className="text-sm font-bold text-blue-600 dark:text-blue-400">{prog.percentage}%</p>
                         <p className="text-xs text-gray-500 dark:text-gray-400">{prog.completedLessons?.length || 0}/{course.lessons.length}</p></>}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Course catalog */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">{enrolledCourses.length === 0 ? 'Start Learning' : 'All Courses'}</h2>
          <Link to="/student/courses" className="text-sm text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:underline">Browse all <FiChevronRight size={14} /></Link>
        </div>

        <div className="relative mb-4">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input type="text" placeholder="Search courses..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        <div className="flex gap-2 mb-5 flex-wrap">
          {subjectPills.map((p) => (
            <button key={p.label} onClick={() => setActive(p.label)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${activeSubject === p.label ? p.color : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>
              {p.label}
            </button>
          ))}
        </div>

        {filteredCourses.length === 0 ? (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            <FiSearch size={40} className="mx-auto mb-3 opacity-40" />
            <p className="font-medium">No courses found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredCourses.slice(0, 6).map((course) => <CourseCard key={course.id} course={course} />)}
          </div>
        )}
      </div>
    </div>
  );
}
