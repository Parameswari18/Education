import React from 'react';
import { Link } from 'react-router-dom';
import { FiAward, FiDownload, FiCalendar } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { courses } from '../data/courses';
import { formatDate } from '../utils/helpers';

export default function Certificates() {
  const { certificates, quizScores } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Certificates</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{certificates.length} certificates earned</p>
      </div>

      {certificates.length === 0 ? (
        <div className="text-center py-20">
          <FiAward size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No certificates yet</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Complete a course and pass the quiz to earn your certificate</p>
          <Link to="/student/courses" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors">
            Start Learning
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {certificates.map((cert) => {
            const course = courses.find((c) => c.id === cert.courseId);
            const quiz = quizScores[cert.courseId];
            return (
              <div key={cert.id} className="certificate-bg rounded-2xl p-0.5 shadow-lg">
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
                      <FiAward className="text-white" size={22} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wide mb-1">Certificate of Completion</p>
                      <h3 className="font-bold text-gray-900 dark:text-white text-sm truncate">{cert.courseName}</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{cert.studentName}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <FiCalendar size={10} /> {formatDate(cert.completionDate)}
                        </span>
                        {quiz && <span className="text-green-600 dark:text-green-400">Score: {quiz.percentage}%</span>}
                      </div>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 font-mono">{cert.id}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Link
                      to={`/student/certificate/${cert.courseId}`}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold py-2 rounded-lg transition-colors"
                    >
                      <FiAward size={12} /> View
                    </Link>
                    <Link
                      to={`/student/certificate/${cert.courseId}`}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 text-xs font-semibold py-2 rounded-lg transition-colors"
                    >
                      <FiDownload size={12} /> Download
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
