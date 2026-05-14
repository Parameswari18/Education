import { englishCourses }  from './englishCourses';
import { mathsCourses }    from './mathsCourses';
import { csCourses }       from './csCourses';
import { dataSciCourses }  from './dataSciCourses';
import { webDevCourses }   from './webDevCourses';

export const subjects = [
  { id: 'english', name: 'English',          icon: '📖', color: 'from-emerald-500 to-teal-600',  description: 'Grammar · Spoken English · Vocabulary · Writing Skills' },
  { id: 'maths',   name: 'Maths',            icon: '🔢', color: 'from-blue-500 to-indigo-600',   description: 'Aptitude · Algebra · Geometry · Trigonometry' },
  { id: 'cs',      name: 'Computer Science', icon: '💻', color: 'from-violet-500 to-purple-600', description: 'C Programming · C++ · Java · Python' },
  { id: 'ds',      name: 'Data Science',     icon: '📊', color: 'from-orange-500 to-red-500',    description: 'Data Analysis · Engineering · ML · Visualization' },
  { id: 'web',     name: 'Web Development',  icon: '🌐', color: 'from-cyan-500 to-blue-500',     description: 'HTML · CSS · JavaScript · React.js' },
];

export const categories = ['All', 'English', 'Maths', 'Computer Science', 'Data Science', 'Web Development'];

export const courses = [
  ...englishCourses,
  ...mathsCourses,
  ...csCourses,
  ...dataSciCourses,
  ...webDevCourses,
];

export const allBuiltInCourses = courses;

export const defaultUser = {
  id: 1,
  username: 'student',
  email: 'student@edutrack.com',
  password: 'password123',
  name: 'Alex Student',
  avatar: null,
  skills: ['English', 'Maths', 'Programming'],
  interests: ['Web Development', 'Data Science'],
  bio: 'Passionate learner exploring technology and academics.',
  joinDate: '2024-01-15',
};
