import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  FiPlay, FiVideo, FiCheckCircle, FiCircle, FiArrowLeft,
  FiBook, FiAward, FiLock, FiChevronRight, FiChevronDown,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { courses, allBuiltInCourses } from '../data/courses';
import ProgressBar from '../components/ProgressBar';
import { getLevelColor } from '../utils/helpers';

export default function CourseLearning() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { enrolledCourses, handleEnroll, getCourseProg, handleLessonComplete, quizScores, certificates } = useAuth();

  const course = allBuiltInCourses.find((c) => String(c.id) === String(id));
  const [activeLesson, setActiveLesson] = useState(null);
  const [showVideo, setShowVideo] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const isEnrolled = enrolledCourses.includes(course?.id);
  const progress = getCourseProg(course?.id);
  const quizScore = quizScores[course?.id];
  const hasCert = certificates.some((c) => c.courseId === course?.id);

  useEffect(() => {
    if (course && course.lessons.length > 0 && !activeLesson) {
      setActiveLesson(course.lessons[0]);
    }
  }, [course]);

  if (!course) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 dark:text-gray-400">Course not found.</p>
        <Link to="/student/courses" className="text-blue-600 hover:underline mt-2 inline-block">
          Back to courses
        </Link>
      </div>
    );
  }

  const isLessonCompleted = (lessonId) =>
    progress.completedLessons?.includes(lessonId);

  const handleStartLesson = (lesson) => {
    setActiveLesson(lesson);
    setShowVideo(false);
  };

  const handleMarkComplete = () => {
    if (!activeLesson) return;
    handleLessonComplete(course.id, activeLesson.id, course.lessons.length, course.title);
  };

  const handleWatchVideo = () => {
    setShowVideo(true);
  };

  const currentLessonIndex = course.lessons.findIndex((l) => l.id === activeLesson?.id);
  const nextLesson = course.lessons[currentLessonIndex + 1];
  const prevLesson = course.lessons[currentLessonIndex - 1];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <FiArrowLeft size={18} />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white truncate">{course.title}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{course.instructor}</p>
        </div>
        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${getLevelColor(course.level)}`}>
          {course.level}
        </span>
      </div>

      {/* Progress bar */}
      <ProgressBar percentage={progress.percentage} />

      {/* Not enrolled banner */}
      {!isEnrolled && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-xl p-4 flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-yellow-800 dark:text-yellow-200 text-sm">Enroll to unlock all lessons</p>
            <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-0.5">You're previewing this course</p>
          </div>
          <button
            onClick={() => handleEnroll(course.id, course.title)}
            className="bg-yellow-500 hover:bg-yellow-600 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors flex-shrink-0"
          >
            Enroll Now
          </button>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Lesson sidebar */}
        <div className={`${sidebarCollapsed ? 'lg:w-12' : 'lg:w-72'} flex-shrink-0 transition-all duration-300`}>
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="w-full flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              {!sidebarCollapsed && (
                <span className="font-semibold text-gray-900 dark:text-white text-sm">
                  Lessons ({course.lessons.length})
                </span>
              )}
              <FiChevronRight
                className={`text-gray-500 transition-transform ${sidebarCollapsed ? '' : 'rotate-180'}`}
                size={16}
              />
            </button>
            {!sidebarCollapsed && (
              <div className="divide-y divide-gray-100 dark:divide-gray-700">
                {course.lessons.map((lesson, index) => {
                  const completed = isLessonCompleted(lesson.id);
                  const isActive = activeLesson?.id === lesson.id;
                  const locked = !isEnrolled && index > 0;

                  return (
                    <button
                      key={lesson.id}
                      onClick={() => !locked && handleStartLesson(lesson)}
                      disabled={locked}
                      className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-colors ${
                        isActive
                          ? 'bg-blue-50 dark:bg-blue-900/20'
                          : locked
                          ? 'opacity-50 cursor-not-allowed'
                          : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                      }`}
                    >
                      <div className="flex-shrink-0 mt-0.5">
                        {locked ? (
                          <FiLock className="text-gray-400" size={16} />
                        ) : completed ? (
                          <FiCheckCircle className="text-green-500" size={16} />
                        ) : (
                          <FiCircle className={isActive ? 'text-blue-500' : 'text-gray-400'} size={16} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className={`text-sm font-medium truncate ${
                          isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-800 dark:text-gray-200'
                        }`}>
                          {index + 1}. {lesson.title}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{lesson.duration}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick actions */}
          {!sidebarCollapsed && isEnrolled && (
            <div className="mt-4 space-y-2">
              <Link
                to={`/student/quiz/${course.id}`}
                className="flex items-center gap-2 w-full bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
              >
                <FiBook size={15} />
                {quizScore ? 'Retake Quiz' : 'Take Quiz'}
                {quizScore && (
                  <span className="ml-auto text-xs bg-white/20 px-2 py-0.5 rounded-full">
                    {quizScore.percentage}%
                  </span>
                )}
              </Link>
              {progress.percentage === 100 && (
                <Link
                  to={`/student/certificate/${course.id}`}
                  className="flex items-center gap-2 w-full bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
                >
                  <FiAward size={15} />
                  {hasCert ? 'View Certificate' : 'Get Certificate'}
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Main content area */}
        <div className="flex-1 min-w-0">
          {activeLesson ? (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              {/* Lesson header */}
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-bold text-gray-900 dark:text-white">{activeLesson.title}</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{activeLesson.duration}</p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    onClick={handleWatchVideo}
                    className="flex items-center gap-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors"
                  >
                    <FiVideo size={13} /> Watch Video
                  </button>
                  {isEnrolled && !isLessonCompleted(activeLesson.id) && (
                    <button
                      onClick={handleMarkComplete}
                      className="flex items-center gap-1.5 bg-green-500 hover:bg-green-600 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors"
                    >
                      <FiCheckCircle size={13} /> Mark Done
                    </button>
                  )}
                  {isLessonCompleted(activeLesson.id) && (
                    <span className="flex items-center gap-1.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-semibold px-3 py-2 rounded-lg">
                      <FiCheckCircle size={13} /> Completed
                    </span>
                  )}
                </div>
              </div>

              {/* Video player */}
              {showVideo && (
                <div className="px-6 pt-4">
                  <div className="video-container rounded-xl overflow-hidden bg-black">
                    <iframe
                      src={`https://www.youtube.com/embed/${activeLesson.videoId}?autoplay=1`}
                      title={activeLesson.title}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <button
                    onClick={() => setShowVideo(false)}
                    className="mt-2 text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                  >
                    Hide video
                  </button>
                </div>
              )}

              {/* Lesson content */}
              <div className="px-6 py-4">
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <pre className="whitespace-pre-wrap font-sans text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                    {activeLesson.content}
                  </pre>
                </div>
              </div>

              {/* Navigation */}
              <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <button
                  onClick={() => prevLesson && handleStartLesson(prevLesson)}
                  disabled={!prevLesson}
                  className="flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400 disabled:opacity-40 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  <FiArrowLeft size={15} />
                  Previous
                </button>
                {nextLesson ? (
                  <button
                    onClick={() => handleStartLesson(nextLesson)}
                    disabled={!isEnrolled && currentLessonIndex >= 0}
                    className="flex items-center gap-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-40"
                  >
                    Next Lesson
                    <FiChevronRight size={15} />
                  </button>
                ) : (
                  isEnrolled && (
                    <Link
                      to={`/student/quiz/${course.id}`}
                      className="flex items-center gap-2 text-sm font-medium bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                      Take Quiz
                      <FiChevronRight size={15} />
                    </Link>
                  )
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-12 text-center">
              <FiPlay size={40} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
              <p className="text-gray-500 dark:text-gray-400">Select a lesson to start learning</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
