import React from 'react';
import { Link } from 'react-router-dom';
import { FiHeart } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { courses } from '../data/courses';
import CourseCard from '../components/CourseCard';

export default function Favorites() {
  const { favorites } = useAuth();
  const favCourses = courses.filter((c) => favorites.includes(c.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Favorites</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{favCourses.length} saved courses</p>
      </div>

      {favCourses.length === 0 ? (
        <div className="text-center py-20">
          <FiHeart size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No favorites yet</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Click the heart icon on any course to save it here</p>
          <Link to="/student/courses" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors">
            Browse Courses
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {favCourses.map((course) => <CourseCard key={course.id} course={course} />)}
        </div>
      )}
    </div>
  );
}
