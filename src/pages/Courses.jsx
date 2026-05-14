import React, { useState, useMemo } from 'react';
import { FiSearch, FiGrid, FiList } from 'react-icons/fi';
import { courses, subjects } from '../data/courses';
import CourseCard from '../components/CourseCard';
import { useAuth } from '../context/AuthContext';

export default function Courses() {
  const { enrolledCourses } = useAuth();
  const [search, setSearch]           = useState('');
  const [activeSubject, setActive]    = useState('All');
  const [level, setLevel]             = useState('All');
  const [view, setView]               = useState('grid');

  const filtered = useMemo(() => courses.filter((c) => {
    const q = search.toLowerCase();
    const matchSearch = !q || c.title.toLowerCase().includes(q) || c.instructor.toLowerCase().includes(q) || c.description.toLowerCase().includes(q);
    const matchSubject = activeSubject === 'All' || c.subject === activeSubject;
    const matchLevel   = level === 'All' || c.level === level;
    return matchSearch && matchSubject && matchLevel;
  }), [search, activeSubject, level]);

  const subjectColors = {
    English:          'bg-emerald-600 text-white shadow-emerald-200 dark:shadow-emerald-900',
    Maths:            'bg-blue-600 text-white shadow-blue-200 dark:shadow-blue-900',
    'Computer Science': 'bg-violet-600 text-white shadow-violet-200 dark:shadow-violet-900',
    'Data Science':   'bg-orange-600 text-white shadow-orange-200 dark:shadow-orange-900',
    'Web Development':'bg-cyan-600 text-white shadow-cyan-200 dark:shadow-cyan-900',
  };
  const inactiveBtn = 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-gray-400';

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Courses</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
            {courses.length} courses · {enrolledCourses.length} enrolled
          </p>
        </div>
        <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
          <button onClick={() => setView('grid')} className={`p-2 rounded-lg transition-colors ${view === 'grid' ? 'bg-white dark:bg-gray-700 shadow text-blue-600' : 'text-gray-500 dark:text-gray-400'}`}>
            <FiGrid size={16} />
          </button>
          <button onClick={() => setView('list')} className={`p-2 rounded-lg transition-colors ${view === 'list' ? 'bg-white dark:bg-gray-700 shadow text-blue-600' : 'text-gray-500 dark:text-gray-400'}`}>
            <FiList size={16} />
          </button>
        </div>
      </div>

      {/* Subject tabs */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setActive('All')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-sm ${activeSubject === 'All' ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 shadow-md' : inactiveBtn}`}
        >
          📚 All
          <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${activeSubject === 'All' ? 'bg-white/20' : 'bg-gray-100 dark:bg-gray-700'}`}>{courses.length}</span>
        </button>
        {subjects.map((sub) => {
          const count = courses.filter((c) => c.subject === sub.name).length;
          const isActive = activeSubject === sub.name;
          return (
            <button
              key={sub.id}
              onClick={() => setActive(sub.name)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-sm ${isActive ? subjectColors[sub.name] + ' shadow-md' : inactiveBtn}`}
            >
              {sub.icon} {sub.name}
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${isActive ? 'bg-white/20' : 'bg-gray-100 dark:bg-gray-700'}`}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* Subject banner */}
      {activeSubject !== 'All' && (() => {
        const sub = subjects.find((s) => s.name === activeSubject);
        return sub ? (
          <div className={`rounded-2xl p-4 bg-gradient-to-r ${sub.color} text-white flex items-center gap-4`}>
            <span className="text-4xl">{sub.icon}</span>
            <div>
              <h2 className="font-bold text-lg">{sub.name}</h2>
              <p className="text-white/80 text-sm">{sub.description}</p>
            </div>
          </div>
        ) : null;
      })()}

      {/* Search + Level */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            placeholder="Search courses, instructors..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {['All', 'Beginner', 'Intermediate', 'Advanced'].map((l) => <option key={l}>{l}</option>)}
        </select>
      </div>

      <p className="text-sm text-gray-500 dark:text-gray-400">{filtered.length} course{filtered.length !== 1 ? 's' : ''} found</p>

      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <FiSearch size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
          <h3 className="font-bold text-gray-900 dark:text-white mb-2">No courses found</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Try a different search or filter</p>
        </div>
      ) : (
        <div className={view === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5' : 'space-y-4'}>
          {filtered.map((course) => <CourseCard key={course.id} course={course} />)}
        </div>
      )}
    </div>
  );
}
