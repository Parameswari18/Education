import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  // session / registry
  getSession, saveSession, clearSession,
  getUsersRegistry, findUserByCredential, registerUser, updateUserInRegistry,
  // per-user data
  getProfile, saveProfile,
  getEnrolled, enrollCourse, unenrollCourse,
  getProgress, updateLessonProgress, getCourseProgress,
  getQuizScores, saveQuizScore,
  getCertificates, saveCertificate,
  getTheme, saveTheme,
  getFavorites, toggleFavorite,
  getNotifications, addNotification, markNotificationRead, markAllNotificationsRead,
  // custom courses
  getCustomCourses, addCustomCourse, updateCustomCourse, deleteCustomCourse,
} from '../utils/localStorage';
import { allBuiltInCourses, defaultUser } from '../data/courses';
import { recordUserLogin, recordUserLogout, logUserActivity } from '../utils/adminStorage';

const AppContext = createContext(null);

export const TOAST_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  INFO: 'info',
  WARNING: 'warning',
};

// ─── seed the default demo account once ──────────────────────
const seedDefaultUser = () => {
  const registry = getUsersRegistry();
  const exists = registry.find((u) => u.username === defaultUser.username);
  if (!exists) {
    const { user } = registerUser({
      username: defaultUser.username,
      email: defaultUser.email,
      password: defaultUser.password,
      name: defaultUser.name,
    });
    if (user) {
      // patch extra fields
      updateUserInRegistry({ ...user, skills: defaultUser.skills, interests: defaultUser.interests, bio: defaultUser.bio });
    }
  }
};

export function AppProvider({ children }) {
  const [user, setUser]                   = useState(null);
  const [isLoading, setIsLoading]         = useState(true);
  const [theme, setThemeState]            = useState('light');
  const [enrolledCourses, setEnrolled]    = useState([]);
  const [progress, setProgress]           = useState({});
  const [quizScores, setQuizScores]       = useState({});
  const [certificates, setCertificates]   = useState([]);
  const [favorites, setFavorites]         = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [customCourses, setCustomCourses] = useState([]);
  const [toasts, setToasts]               = useState([]);
  const [sidebarOpen, setSidebarOpen]     = useState(false);

  // ── boot ──────────────────────────────────────────────────
  useEffect(() => {
    seedDefaultUser();
    const savedTheme = getTheme();
    applyTheme(savedTheme);
    setThemeState(savedTheme);

    const uid = getSession();
    if (uid) {
      const registry = getUsersRegistry();
      const found = registry.find((u) => u.id === uid);
      if (found) {
        setUser(found);
        loadUserData(found.id);
      }
    }
    setIsLoading(false);
  }, []);

  // ── helpers ───────────────────────────────────────────────
  const applyTheme = (t) => {
    if (t === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  };

  const loadUserData = (uid) => {
    setEnrolled(getEnrolled(uid));
    setProgress(getProgress(uid));
    setQuizScores(getQuizScores(uid));
    setCertificates(getCertificates(uid));
    setFavorites(getFavorites(uid));
    setNotifications(getNotifications(uid));
    setCustomCourses(getCustomCourses(uid));
  };

  // ── auth ──────────────────────────────────────────────────
  const login = async (credentials) => {
    const { username, password } = credentials;
    const found = findUserByCredential(username, password);
    if (!found) return { success: false, error: 'Invalid username or password' };
    saveSession(found.id);
    setUser(found);
    loadUserData(found.id);
    recordUserLogin(found.id, found.name);
    showToast(`Welcome back, ${found.name}!`, TOAST_TYPES.SUCCESS);
    return { success: true };
  };

  const register = async (formData) => {
    const result = registerUser(formData);
    if (!result.success) return result;
    saveSession(result.user.id);
    setUser(result.user);
    loadUserData(result.user.id);
    recordUserLogin(result.user.id, result.user.name);
    showToast(`Account created! Welcome, ${result.user.name}!`, TOAST_TYPES.SUCCESS);
    return { success: true };
  };

  const logout = () => {
    if (user) recordUserLogout(user.id, user.name);
    clearSession();
    setUser(null);
    setEnrolled([]);
    setProgress({});
    setQuizScores({});
    setCertificates([]);
    setFavorites([]);
    setNotifications([]);
    setCustomCourses([]);
    showToast('Logged out successfully', TOAST_TYPES.INFO);
  };

  const updateProfile = (profileData) => {
    const updated = { ...user, ...profileData };
    updateUserInRegistry(updated);
    saveProfile(user.id, updated);
    setUser(updated);
    showToast('Profile updated!', TOAST_TYPES.SUCCESS);
  };

  // ── theme ─────────────────────────────────────────────────
  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setThemeState(next);
    saveTheme(next);
    applyTheme(next);
  };

  // ── enroll ────────────────────────────────────────────────
  const handleEnroll = (courseId, courseName) => {
    enrollCourse(user.id, courseId);
    setEnrolled(getEnrolled(user.id));
    addNotification(user.id, { type: 'enrollment', message: `Enrolled in "${courseName}"`, icon: '📚' });
    setNotifications(getNotifications(user.id));
    logUserActivity(user.id, user.name, 'ENROLL', `Enrolled in "${courseName}"`);
    showToast(`Enrolled in "${courseName}"!`, TOAST_TYPES.SUCCESS);
  };

  const handleUnenroll = (courseId, courseName) => {
    unenrollCourse(user.id, courseId);
    setEnrolled(getEnrolled(user.id));
    showToast(`Unenrolled from "${courseName}"`, TOAST_TYPES.INFO);
  };

  // ── progress ──────────────────────────────────────────────
  const handleLessonComplete = (courseId, lessonId, totalLessons, courseName) => {
    const updated = updateLessonProgress(user.id, courseId, lessonId, totalLessons);
    setProgress(getProgress(user.id));
    if (updated.percentage === 100) {
      addNotification(user.id, { type: 'completion', message: `Completed "${courseName}"! 🎉`, icon: '🏆' });
      setNotifications(getNotifications(user.id));
      logUserActivity(user.id, user.name, 'COMPLETE', `Completed "${courseName}"`);
      showToast(`"${courseName}" completed! 🎉`, TOAST_TYPES.SUCCESS);
    }
    return updated;
  };

  const getCourseProg = (courseId) => getCourseProgress(user?.id, courseId);

  // ── quiz ──────────────────────────────────────────────────
  const handleQuizSubmit = (courseId, score, total, courseName) => {
    saveQuizScore(user.id, courseId, score, total);
    setQuizScores(getQuizScores(user.id));
    const pct = Math.round((score / total) * 100);
    addNotification(user.id, { type: 'quiz', message: `Quiz for "${courseName}" — ${pct}%`, icon: '📝' });
    setNotifications(getNotifications(user.id));
    logUserActivity(user.id, user.name, 'QUIZ', `Scored ${pct}% on "${courseName}"`);
    showToast(`Quiz submitted! ${score}/${total} (${pct}%)`, TOAST_TYPES.SUCCESS);
  };

  // ── certificate ───────────────────────────────────────────
  const handleGenerateCertificate = (courseId, courseName) => {
    const cert = {
      id: 'CERT-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
      courseId,
      courseName,
      studentName: user?.name,
      completionDate: new Date().toISOString(),
      issuedDate: new Date().toISOString(),
    };
    saveCertificate(user.id, cert);
    setCertificates(getCertificates(user.id));
    addNotification(user.id, { type: 'certificate', message: `Certificate for "${courseName}"!`, icon: '🎓' });
    setNotifications(getNotifications(user.id));
    showToast('Certificate generated!', TOAST_TYPES.SUCCESS);
    return cert;
  };

  // ── favorites ─────────────────────────────────────────────
  const handleToggleFavorite = (courseId, courseName) => {
    const updated = toggleFavorite(user.id, courseId);
    setFavorites(updated);
    const isFav = updated.includes(courseId);
    showToast(isFav ? `Added "${courseName}" to favorites` : `Removed "${courseName}" from favorites`, TOAST_TYPES.INFO);
  };

  // ── notifications ─────────────────────────────────────────
  const handleMarkNotificationRead = (id) => {
    markNotificationRead(user.id, id);
    setNotifications(getNotifications(user.id));
  };
  const handleMarkAllRead = () => {
    markAllNotificationsRead(user.id);
    setNotifications(getNotifications(user.id));
  };

  // ── custom courses ────────────────────────────────────────
  // allCourses = built-in + this user's custom courses
  const allCourses = [...allBuiltInCourses, ...customCourses];

  const handleAddCustomCourse = (courseData) => {
    // Build a full course object with a unique id
    const newCourse = {
      ...courseData,
      id: `custom_${user.id}_${Date.now()}`,
      isCustom: true,
      createdBy: user.id,
      rating: 0,
      students: 0,
      thumbnail: courseData.thumbnail || '',
      lessons: courseData.lessons || [],
      quiz: courseData.quiz || { id: Date.now(), questions: [] },
    };
    addCustomCourse(user.id, newCourse);
    setCustomCourses(getCustomCourses(user.id));
    showToast(`Course "${newCourse.title}" created!`, TOAST_TYPES.SUCCESS);
    return newCourse;
  };

  const handleUpdateCustomCourse = (updatedCourse) => {
    updateCustomCourse(user.id, updatedCourse);
    setCustomCourses(getCustomCourses(user.id));
    showToast('Course updated!', TOAST_TYPES.SUCCESS);
  };

  const handleDeleteCustomCourse = (courseId, courseName) => {
    deleteCustomCourse(user.id, courseId);
    setCustomCourses(getCustomCourses(user.id));
    showToast(`"${courseName}" deleted`, TOAST_TYPES.INFO);
  };

  // ── toasts ────────────────────────────────────────────────
  const showToast = useCallback((message, type = TOAST_TYPES.INFO) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  const removeToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const value = {
    user, isLoading, login, register, logout, updateProfile,
    theme, toggleTheme,
    enrolledCourses, handleEnroll, handleUnenroll,
    progress, getCourseProg, handleLessonComplete,
    quizScores, handleQuizSubmit,
    certificates, handleGenerateCertificate,
    favorites, handleToggleFavorite,
    notifications, handleMarkNotificationRead, handleMarkAllRead,
    // courses
    allCourses, customCourses,
    handleAddCustomCourse, handleUpdateCustomCourse, handleDeleteCustomCourse,
    // ui
    toasts, removeToast, showToast,
    sidebarOpen, setSidebarOpen,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
