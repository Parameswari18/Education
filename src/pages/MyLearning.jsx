import React from 'react';
import { Link } from 'react-router-dom';
import { FiBook, FiAward, FiPlay, FiCheckCircle } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { courses } from '../data/courses';
import ProgressBar from '../components/ProgressBar';

export default function MyLearning() {
  const { enrolledCourses, progress, quizScores, certificates } = useAuth();

  const enrolledData = courses.filter((c) => enrolledCourses.includes(c.id));
  const completed = enrolledData.filter((c) => progress[c.id]?.percentage === 100);
  const inProgress = enrolledData.filter((c) => {
    const p = progress[c.id]?.percentage || 0;
    return p > 0 && p < 100;
  });
  const notStarted = enrolledData.filter((c) => !progress[c.id] || progress[c.id].percentage === 0);

  const Section = ({ title, items, icon: Icon, color }) => (
    items.length > 0 && (
      <div>
        <div className={`flex items-center gap-2 mb-3`}>
          <Icon className={color} size={18} />
          <h2 className="font-bold text-gray-900 dark:text-white">{title} ({items.length})</h2>
        </div>
        <div className="space-y-3">
          {items.map((course) => {
            const prog = progress[course.id] || { percentage: 0, completedLessons: [] };
            const quiz = quizScores[course.id];
            const cert = certificates.find((c) => c.courseId === course.id);
            return (
              <div key={course.id} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 flex gap-4">
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="w-20 h-14 rounded-xl object-cover flex-shrink-0"
                  onError={(e) => { e.target.src = `https://via.placeholder.com/80x56/3b82f6/fff?text=${course.subject[0]}`; }}
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm truncate">{course.title}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{course.instructor}</p>
                  <ProgressBar percentage={prog.percentage} showLabel={false} height="h-1.5" />
                  <div className="flex items-center gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400">
                    <span>{prog.completedLessons?.length || 0}/{course.lessons.length} lessons</span>
                    {quiz && <span className="text-purple-600 dark:text-purple-400">Quiz: {quiz.percentage}%</span>}
                    {cert && <span className="text-green-600 dark:text-green-400 flex items-center gap-1"><FiAward size={10} /> Certified</span>}
                  </div>
                </div>
                <div className="flex flex-col gap-2 flex-shrink-0">
                  <Link
                    to={`/student/course/${course.id}`}
                    className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <FiPlay size={11} /> {prog.percentage === 100 ? 'Review' : 'Continue'}
                  </Link>
                  {prog.percentage === 100 && !cert && (
                    <Link
                      to={`/student/certificate/${course.id}`}
                      className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <FiAward size={11} /> Certificate
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    )
  );

  if (enrolledData.length === 0) {
    return (
      <div className="text-center py-20">
        <FiBook size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No courses yet</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">Enroll in a course to start learning</p>
        <Link to="/student/courses" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors">
          Browse Courses
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Learning</h1>
      <Section title="In Progress" items={inProgress} icon={FiPlay} color="text-blue-500" />
      <Section title="Not Started" items={notStarted} icon={FiBook} color="text-gray-500" />
      <Section title="Completed" items={completed} icon={FiCheckCircle} color="text-green-500" />
    </div>
  );
}
