import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiStar, FiUsers, FiClock, FiHeart, FiPlay,
  FiVideo, FiCheckCircle, FiAward, FiBarChart2, FiBook,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { getLevelColor, truncate } from '../utils/helpers';

const ACCENT = {
  'English':          { bar: 'bg-emerald-500', btn: 'bg-emerald-600 hover:bg-emerald-700', light: 'bg-emerald-50 dark:bg-emerald-900/20', badge: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300' },
  'Maths':            { bar: 'bg-blue-500',    btn: 'bg-blue-600 hover:bg-blue-700',       light: 'bg-blue-50 dark:bg-blue-900/20',       badge: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' },
  'Computer Science': { bar: 'bg-violet-500',  btn: 'bg-violet-600 hover:bg-violet-700',   light: 'bg-violet-50 dark:bg-violet-900/20',   badge: 'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300' },
  'Data Science':     { bar: 'bg-orange-500',  btn: 'bg-orange-600 hover:bg-orange-700',   light: 'bg-orange-50 dark:bg-orange-900/20',   badge: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300' },
  'Web Development':  { bar: 'bg-cyan-500',    btn: 'bg-cyan-600 hover:bg-cyan-700',       light: 'bg-cyan-50 dark:bg-cyan-900/20',       badge: 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300' },
};
const DEFAULT_ACCENT = { bar: 'bg-gray-500', btn: 'bg-gray-600 hover:bg-gray-700', light: 'bg-gray-50 dark:bg-gray-800', badge: 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300' };

export default function CourseCard({ course }) {
  const { enrolledCourses, favorites, handleEnroll, handleToggleFavorite, getCourseProg, handleLessonComplete, quizScores, certificates } = useAuth();
  const [enrolling, setEnrolling] = useState(false);

  const isEnrolled  = enrolledCourses.includes(course.id);
  const isFav       = favorites.includes(course.id);
  const progress    = getCourseProg(course.id);
  const pct         = progress?.percentage ?? 0;
  const doneLessons = progress?.completedLessons?.length ?? 0;
  const totalLessons = course.lessons?.length ?? 0;
  const quizScore   = quizScores[course.id];
  const hasCert     = certificates?.some((c) => c.courseId === course.id);
  const isComplete  = pct === 100;
  const accent      = ACCENT[course.subject] ?? DEFAULT_ACCENT;

  const onEnroll = () => {
    setEnrolling(true);
    handleEnroll(course.id, course.title);
    setTimeout(() => setEnrolling(false), 600);
  };

  const onMarkDone = () => {
    if (!isEnrolled || totalLessons === 0) return;
    const next = course.lessons.find((l) => !progress?.completedLessons?.includes(l.id));
    if (next) handleLessonComplete(course.id, next.id, totalLessons, course.title);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all duration-300 group flex flex-col">

      {/* Thumbnail */}
      <div className="relative overflow-hidden h-44 flex-shrink-0">
        <img
          src={course.thumbnail}
          alt={course.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => { e.target.src = 'https://via.placeholder.com/400x250/6366f1/ffffff?text=' + encodeURIComponent(course.subject); }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

        {/* Level badge */}
        <div className="absolute top-3 left-3">
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full shadow ${getLevelColor(course.level)}`}>{course.level}</span>
        </div>

        {/* Favourite */}
        <button
          onClick={(e) => { e.preventDefault(); handleToggleFavorite(course.id, course.title); }}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-sm shadow transition-all ${isFav ? 'bg-red-500 text-white' : 'bg-white/80 text-gray-600 hover:bg-red-50 hover:text-red-500'}`}
        >
          <FiHeart size={14} fill={isFav ? 'currentColor' : 'none'} />
        </button>

        {/* Complete badge */}
        {isComplete && (
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-green-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
            <FiCheckCircle size={11} /> Completed
          </div>
        )}

        {/* Progress overlay */}
        {isEnrolled && pct > 0 && !isComplete && (
          <div className="absolute bottom-0 left-0 right-0 px-3 pb-2">
            <div className="flex justify-between text-white text-xs mb-1">
              <span>{doneLessons}/{totalLessons} lessons</span>
              <span className="font-bold">{pct}%</span>
            </div>
            <div className="w-full bg-white/30 rounded-full h-1.5">
              <div className={`${accent.bar} h-1.5 rounded-full transition-all duration-500`} style={{ width: pct + '%' }} />
            </div>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col flex-1">

        {/* Badges */}
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${accent.badge}`}>{course.subject}</span>
          {isEnrolled && <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 flex items-center gap-1"><FiCheckCircle size={10} /> Enrolled</span>}
          {hasCert    && <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 flex items-center gap-1"><FiAward size={10} /> Certified</span>}
        </div>

        <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-1 line-clamp-2">{course.title}</h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 line-clamp-2">{truncate(course.description, 90)}</p>

        {/* Meta */}
        <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mb-1">
          <span className="flex items-center gap-1"><FiStar className="text-yellow-400" size={11} fill="currentColor" />{course.rating}</span>
          <span className="flex items-center gap-1"><FiUsers size={11} />{course.students?.toLocaleString()}</span>
          <span className="flex items-center gap-1"><FiClock size={11} />{course.duration}</span>
          <span className="flex items-center gap-1"><FiBook size={11} />{totalLessons} lessons</span>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">By <span className="font-semibold text-gray-700 dark:text-gray-300">{course.instructor}</span></p>

        {/* Progress bar (enrolled) */}
        {isEnrolled && (
          <div className={`${accent.light} rounded-xl p-3 mb-3`}>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-gray-700 dark:text-gray-300">Progress</span>
              <span className={isComplete ? 'text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-400'}>{pct}%</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div className={`${isComplete ? 'bg-green-500' : accent.bar} h-2 rounded-full transition-all duration-700`} style={{ width: pct + '%' }} />
            </div>
            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
              <span>{doneLessons} of {totalLessons} lessons done</span>
              {quizScore && <span className="text-purple-600 dark:text-purple-400 font-semibold">Quiz: {quizScore.percentage}%</span>}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-auto space-y-2">
          {!isEnrolled ? (
            <div className="flex gap-2">
              <button
                onClick={onEnroll}
                disabled={enrolling}
                className={`flex-1 flex items-center justify-center gap-1.5 ${accent.btn} text-white text-xs font-bold py-2.5 rounded-xl transition-all disabled:opacity-60`}
              >
                {enrolling
                  ? <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <FiPlay size={12} />}
                {enrolling ? 'Enrolling...' : 'Start Learning'}
              </button>
              <Link
                to={'/student/course/' + course.id}
                className="px-3 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-xs font-bold rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-1"
              >
                <FiVideo size={12} /> Watch Video
              </Link>
            </div>
          ) : (
            <>
              <Link
                to={'/student/course/' + course.id}
                className={`flex items-center justify-center gap-1.5 w-full ${accent.btn} text-white text-xs font-bold py-2.5 rounded-xl transition-colors`}
              >
                <FiPlay size={12} />
                {isComplete ? 'Review Course' : pct > 0 ? 'Continue Learning' : 'Start Learning'}
              </Link>
              <div className="grid grid-cols-3 gap-1.5">
                <Link
                  to={'/student/course/' + course.id}
                  className="flex items-center justify-center gap-1 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400 text-xs font-semibold py-2 rounded-xl transition-colors border border-red-200 dark:border-red-800"
                >
                  <FiVideo size={11} /> Video
                </Link>
                <Link
                  to={'/student/quiz/' + course.id}
                  className="flex items-center justify-center gap-1 bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/40 text-purple-600 dark:text-purple-400 text-xs font-semibold py-2 rounded-xl transition-colors border border-purple-200 dark:border-purple-800"
                >
                  <FiBarChart2 size={11} /> {quizScore ? quizScore.percentage + '%' : 'Quiz'}
                </Link>
                {isComplete ? (
                  <Link
                    to={'/student/certificate/' + course.id}
                    className="flex items-center justify-center gap-1 bg-yellow-50 dark:bg-yellow-900/20 hover:bg-yellow-100 dark:hover:bg-yellow-900/40 text-yellow-600 dark:text-yellow-400 text-xs font-semibold py-2 rounded-xl transition-colors border border-yellow-200 dark:border-yellow-800"
                  >
                    <FiAward size={11} /> Cert
                  </Link>
                ) : (
                  <button
                    onClick={onMarkDone}
                    disabled={doneLessons >= totalLessons}
                    className="flex items-center justify-center gap-1 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/40 text-green-600 dark:text-green-400 text-xs font-semibold py-2 rounded-xl transition-colors border border-green-200 dark:border-green-800 disabled:opacity-40"
                  >
                    <FiCheckCircle size={11} /> Done
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
