// ─────────────────────────────────────────────────────────────
// Unified AuthContext — handles BOTH student and admin login
// Single /login page, role-based redirect & protection
// ─────────────────────────────────────────────────────────────
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  getUsersRegistry, findUserByCredential, registerUser, updateUserInRegistry,
  getEnrolled, enrollCourse, unenrollCourse,
  getProgress, updateLessonProgress, getCourseProgress,
  getQuizScores, saveQuizScore,
  getCertificates, saveCertificate,
  getTheme, saveTheme,
  getFavorites, toggleFavorite,
  getNotifications, addNotification, markNotificationRead, markAllNotificationsRead,
  getCustomCourses, addCustomCourse, updateCustomCourse, deleteCustomCourse,
} from '../utils/localStorage';
import {
  seedAdmins, getAdmins, findAdmin, addAdmin, updateAdmin, deleteAdmin,
  getAllUsersData, getPlatformStats, logActivity, getActivityLog,
  recordUserLogin, recordUserLogout, logUserActivity,
  getCurrentlyOnlineUsers, getAllLoginHistory, getUserActivityLog,
} from '../utils/adminStorage';
import { allBuiltInCourses, defaultUser } from '../data/courses';

// ── LocalStorage keys ─────────────────────────────────────────
const AUTH_KEY = 'edutrack_auth'; // { id, role: 'student'|'admin' }

const getAuth  = () => { try { const v = localStorage.getItem(AUTH_KEY); return v ? JSON.parse(v) : null; } catch { return null; } };
const setAuth  = (v) => localStorage.setItem(AUTH_KEY, JSON.stringify(v));
const clearAuth = () => localStorage.removeItem(AUTH_KEY);

// ── Theme helpers ─────────────────────────────────────────────
const applyTheme = (t) => {
  if (t === 'dark') document.documentElement.classList.add('dark');
  else document.documentElement.classList.remove('dark');
};

// ── Seed demo student ─────────────────────────────────────────
const seedStudent = () => {
  const reg = getUsersRegistry();
  if (!reg.find((u) => u.username === defaultUser.username)) {
    const { user } = registerUser({
      username: defaultUser.username,
      email: defaultUser.email,
      password: defaultUser.password,
      name: defaultUser.name,
    });
    if (user) updateUserInRegistry({ ...user, skills: defaultUser.skills, interests: defaultUser.interests, bio: defaultUser.bio });
  }
};

// ── Toast types ───────────────────────────────────────────────
export const TOAST_TYPES = { SUCCESS: 'success', ERROR: 'error', INFO: 'info', WARNING: 'warning' };

// ── Context ───────────────────────────────────────────────────
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // ── Shared state ──────────────────────────────────────────
  const [authUser, setAuthUser]   = useState(null); // { ...userData, role }
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setThemeState]    = useState('light');
  const [toasts, setToasts]       = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ── Student-specific state ────────────────────────────────
  const [enrolledCourses, setEnrolled]    = useState([]);
  const [progress, setProgress]           = useState({});
  const [quizScores, setQuizScores]       = useState({});
  const [certificates, setCertificates]   = useState([]);
  const [favorites, setFavorites]         = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [customCourses, setCustomCourses] = useState([]);

  // ── Boot ──────────────────────────────────────────────────
  useEffect(() => {
    seedStudent();
    seedAdmins();
    const t = getTheme();
    applyTheme(t);
    setThemeState(t);

    const saved = getAuth();
    if (saved) {
      if (saved.role === 'admin') {
        const found = getAdmins().find((a) => a.id === saved.id);
        if (found) setAuthUser({ ...found, role: 'admin' });
      } else {
        const found = getUsersRegistry().find((u) => u.id === saved.id);
        if (found) {
          setAuthUser({ ...found, role: 'student' });
          loadStudentData(found.id);
        }
      }
    }
    setIsLoading(false);
  }, []);

  const loadStudentData = (uid) => {
    setEnrolled(getEnrolled(uid));
    setProgress(getProgress(uid));
    setQuizScores(getQuizScores(uid));
    setCertificates(getCertificates(uid));
    setFavorites(getFavorites(uid));
    setNotifications(getNotifications(uid));
    setCustomCourses(getCustomCourses(uid));
  };

  // ── Unified login ─────────────────────────────────────────
  const login = async ({ username, password }) => {
    // 1. Try admin first
    const adminFound = findAdmin(username, password);
    if (adminFound) {
      updateAdmin({ ...adminFound, lastLogin: new Date().toISOString() });
      const updated = getAdmins().find((a) => a.id === adminFound.id);
      setAuth({ id: updated.id, role: 'admin' });
      setAuthUser({ ...updated, role: 'admin' });
      logActivity(updated.id, updated.name, 'LOGIN', 'Admin logged in');
      showToast(`Welcome, ${updated.name}!`, TOAST_TYPES.SUCCESS);
      return { success: true, role: 'admin' };
    }

    // 2. Try student
    const studentFound = findUserByCredential(username, password);
    if (studentFound) {
      setAuth({ id: studentFound.id, role: 'student' });
      setAuthUser({ ...studentFound, role: 'student' });
      loadStudentData(studentFound.id);
      recordUserLogin(studentFound.id, studentFound.name);
      showToast(`Welcome back, ${studentFound.name}!`, TOAST_TYPES.SUCCESS);
      return { success: true, role: 'student' };
    }

    return { success: false, error: 'Invalid credentials. Please check your email/username and password.' };
  };

  // ── Register (student only) ───────────────────────────────
  const register = async (formData) => {
    const result = registerUser(formData);
    if (!result.success) return result;
    setAuth({ id: result.user.id, role: 'student' });
    setAuthUser({ ...result.user, role: 'student' });
    loadStudentData(result.user.id);
    recordUserLogin(result.user.id, result.user.name);
    showToast(`Account created! Welcome, ${result.user.name}!`, TOAST_TYPES.SUCCESS);
    return { success: true, role: 'student' };
  };

  // ── Logout ────────────────────────────────────────────────
  const logout = () => {
    if (authUser?.role === 'admin') {
      logActivity(authUser.id, authUser.name, 'LOGOUT', 'Admin logged out');
    } else if (authUser) {
      recordUserLogout(authUser.id, authUser.name);
    }
    clearAuth();
    setAuthUser(null);
    setEnrolled([]); setProgress({}); setQuizScores({});
    setCertificates([]); setFavorites([]); setNotifications([]); setCustomCourses([]);
    showToast('Logged out successfully', TOAST_TYPES.INFO);
  };

  // ── Update profile (student) ──────────────────────────────
  const updateProfile = (profileData) => {
    const updated = { ...authUser, ...profileData };
    updateUserInRegistry(updated);
    setAuthUser(updated);
    showToast('Profile updated!', TOAST_TYPES.SUCCESS);
  };

  // ── Theme ─────────────────────────────────────────────────
  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setThemeState(next); saveTheme(next); applyTheme(next);
  };

  // ── Student: enroll ───────────────────────────────────────
  const handleEnroll = (courseId, courseName) => {
    enrollCourse(authUser.id, courseId);
    setEnrolled(getEnrolled(authUser.id));
    addNotification(authUser.id, { type: 'enrollment', message: `Enrolled in "${courseName}"`, icon: '📚' });
    setNotifications(getNotifications(authUser.id));
    logUserActivity(authUser.id, authUser.name, 'ENROLL', `Enrolled in "${courseName}"`);
    showToast(`Enrolled in "${courseName}"!`, TOAST_TYPES.SUCCESS);
  };

  const handleUnenroll = (courseId, courseName) => {
    unenrollCourse(authUser.id, courseId);
    setEnrolled(getEnrolled(authUser.id));
    showToast(`Unenrolled from "${courseName}"`, TOAST_TYPES.INFO);
  };

  // ── Student: progress ─────────────────────────────────────
  const handleLessonComplete = (courseId, lessonId, totalLessons, courseName) => {
    const updated = updateLessonProgress(authUser.id, courseId, lessonId, totalLessons);
    setProgress(getProgress(authUser.id));
    if (updated.percentage === 100) {
      addNotification(authUser.id, { type: 'completion', message: `Completed "${courseName}"! 🎉`, icon: '🏆' });
      setNotifications(getNotifications(authUser.id));
      logUserActivity(authUser.id, authUser.name, 'COMPLETE', `Completed "${courseName}"`);
      showToast(`"${courseName}" completed! 🎉`, TOAST_TYPES.SUCCESS);
    }
    return updated;
  };

  const getCourseProg = (courseId) => getCourseProgress(authUser?.id, courseId);

  // ── Student: quiz ─────────────────────────────────────────
  const handleQuizSubmit = (courseId, score, total, courseName) => {
    saveQuizScore(authUser.id, courseId, score, total);
    setQuizScores(getQuizScores(authUser.id));
    const pct = Math.round((score / total) * 100);
    addNotification(authUser.id, { type: 'quiz', message: `Quiz for "${courseName}" — ${pct}%`, icon: '📝' });
    setNotifications(getNotifications(authUser.id));
    logUserActivity(authUser.id, authUser.name, 'QUIZ', `Scored ${pct}% on "${courseName}"`);
    showToast(`Quiz submitted! ${score}/${total} (${pct}%)`, TOAST_TYPES.SUCCESS);
  };

  // ── Student: certificate ──────────────────────────────────
  const handleGenerateCertificate = (courseId, courseName) => {
    const cert = {
      id: 'CERT-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
      courseId, courseName,
      studentName: authUser?.name,
      completionDate: new Date().toISOString(),
      issuedDate: new Date().toISOString(),
    };
    saveCertificate(authUser.id, cert);
    setCertificates(getCertificates(authUser.id));
    addNotification(authUser.id, { type: 'certificate', message: `Certificate for "${courseName}"!`, icon: '🎓' });
    setNotifications(getNotifications(authUser.id));
    showToast('Certificate generated!', TOAST_TYPES.SUCCESS);
    return cert;
  };

  // ── Student: favorites ────────────────────────────────────
  const handleToggleFavorite = (courseId, courseName) => {
    const updated = toggleFavorite(authUser.id, courseId);
    setFavorites(updated);
    showToast(updated.includes(courseId) ? `Added "${courseName}" to favorites` : `Removed "${courseName}" from favorites`, TOAST_TYPES.INFO);
  };

  // ── Student: notifications ────────────────────────────────
  const handleMarkNotificationRead = (id) => { markNotificationRead(authUser.id, id); setNotifications(getNotifications(authUser.id)); };
  const handleMarkAllRead = () => { markAllNotificationsRead(authUser.id); setNotifications(getNotifications(authUser.id)); };

  // ── Student: custom courses ───────────────────────────────
  const allCourses = [...allBuiltInCourses, ...customCourses];

  const handleAddCustomCourse = (courseData) => {
    const newCourse = {
      ...courseData,
      id: `custom_${authUser.id}_${Date.now()}`,
      isCustom: true, createdBy: authUser.id,
      rating: 0, students: 0,
      thumbnail: courseData.thumbnail || '',
      lessons: courseData.lessons || [],
      quiz: courseData.quiz || { id: Date.now(), questions: [] },
    };
    addCustomCourse(authUser.id, newCourse);
    setCustomCourses(getCustomCourses(authUser.id));
    showToast(`Course "${newCourse.title}" created!`, TOAST_TYPES.SUCCESS);
    return newCourse;
  };

  const handleUpdateCustomCourse = (updatedCourse) => {
    updateCustomCourse(authUser.id, updatedCourse);
    setCustomCourses(getCustomCourses(authUser.id));
    showToast('Course updated!', TOAST_TYPES.SUCCESS);
  };

  const handleDeleteCustomCourse = (courseId, courseName) => {
    deleteCustomCourse(authUser.id, courseId);
    setCustomCourses(getCustomCourses(authUser.id));
    showToast(`"${courseName}" deleted`, TOAST_TYPES.INFO);
  };

  // ── Admin: data fetchers ──────────────────────────────────
  const fetchAllUsers      = () => getAllUsersData();
  const fetchPlatformStats = () => getPlatformStats();
  const fetchActivityLog   = () => getActivityLog();
  const fetchAdmins        = () => getAdmins();
  const fetchOnlineUsers   = () => getCurrentlyOnlineUsers(10);
  const fetchLoginHistory  = () => getAllLoginHistory();
  const fetchUserActivity  = () => getUserActivityLog();

  const handleAddAdmin = (data) => {
    const res = addAdmin(data);
    if (!res.success) return res;
    logActivity(authUser.id, authUser.name, 'ADD_STAFF', `Added: ${data.name}`);
    showToast('Staff member added!', TOAST_TYPES.SUCCESS);
    return res;
  };

  const handleUpdateAdmin = (updated) => {
    updateAdmin(updated);
    logActivity(authUser.id, authUser.name, 'UPDATE_STAFF', `Updated: ${updated.name}`);
    showToast('Staff updated!', TOAST_TYPES.SUCCESS);
  };

  const handleDeleteAdmin = (id, name) => {
    deleteAdmin(id);
    logActivity(authUser.id, authUser.name, 'DELETE_STAFF', `Deleted: ${name}`);
    showToast(`${name} removed`, TOAST_TYPES.WARNING);
  };

  // ── Toasts ────────────────────────────────────────────────
  const showToast = useCallback((message, type = TOAST_TYPES.INFO) => {
    const id = Date.now() + Math.random();
    setToasts((p) => [...p, { id, message, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 3500);
  }, []);

  const removeToast = (id) => setToasts((p) => p.filter((t) => t.id !== id));

  // ── Convenience getters ───────────────────────────────────
  const isAdmin   = authUser?.role === 'admin';
  const isStudent = authUser?.role === 'student';

  const value = {
    // auth
    authUser, isLoading, isAdmin, isStudent,
    login, register, logout, updateProfile,
    // theme
    theme, toggleTheme,
    // ui
    toasts, removeToast, showToast,
    sidebarOpen, setSidebarOpen,
    // student
    enrolledCourses, handleEnroll, handleUnenroll,
    progress, getCourseProg, handleLessonComplete,
    quizScores, handleQuizSubmit,
    certificates, handleGenerateCertificate,
    favorites, handleToggleFavorite,
    notifications, handleMarkNotificationRead, handleMarkAllRead,
    allCourses, customCourses,
    handleAddCustomCourse, handleUpdateCustomCourse, handleDeleteCustomCourse,
    // admin
    fetchAllUsers, fetchPlatformStats, fetchActivityLog, fetchAdmins,
    fetchOnlineUsers, fetchLoginHistory, fetchUserActivity,
    handleAddAdmin, handleUpdateAdmin, handleDeleteAdmin,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

// ── Backward-compat aliases ───────────────────────────────────
export function useApp() { return useAuth(); }
export function useAdmin() { return useAuth(); }
