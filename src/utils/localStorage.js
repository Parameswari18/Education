// ─────────────────────────────────────────────────────────────
// Local Storage utility — multi-user, per-user data isolation
// All user-specific keys are namespaced by userId so each
// account's data is completely separate.
// ─────────────────────────────────────────────────────────────

// ── Generic helpers ──────────────────────────────────────────
const get = (key) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch {
    return null;
  }
};
const set = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('LocalStorage error:', e);
  }
};
const remove = (key) => localStorage.removeItem(key);

// ── Per-user key builder ──────────────────────────────────────
const uk = (uid, suffix) => `edutrack_u${uid}_${suffix}`;

// ── Global keys (not per-user) ────────────────────────────────
const GLOBAL = {
  USERS_REGISTRY: 'edutrack_users',   // array of { id, username, email, passwordHash }
  SESSION:        'edutrack_session', // currently logged-in userId
  THEME:          'edutrack_theme',   // theme is global (device preference)
};

// ── Users registry ────────────────────────────────────────────
export const getUsersRegistry = () => get(GLOBAL.USERS_REGISTRY) || [];
export const saveUsersRegistry = (users) => set(GLOBAL.USERS_REGISTRY, users);

export const findUserByCredential = (usernameOrEmail, password) => {
  const users = getUsersRegistry();
  return users.find(
    (u) =>
      (u.username === usernameOrEmail || u.email === usernameOrEmail) &&
      u.password === password   // plain-text for demo; hash in production
  ) || null;
};

export const registerUser = (userData) => {
  const users = getUsersRegistry();
  // Check duplicate username / email
  const exists = users.find(
    (u) => u.username === userData.username || u.email === userData.email
  );
  if (exists) return { success: false, error: 'Username or email already taken' };

  const newUser = {
    id: Date.now(),
    username: userData.username,
    email: userData.email,
    password: userData.password,
    name: userData.name,
    avatar: null,
    skills: [],
    interests: [],
    bio: '',
    joinDate: new Date().toISOString(),
  };
  users.push(newUser);
  saveUsersRegistry(users);
  return { success: true, user: newUser };
};

export const updateUserInRegistry = (updatedUser) => {
  const users = getUsersRegistry().map((u) =>
    u.id === updatedUser.id ? { ...u, ...updatedUser } : u
  );
  saveUsersRegistry(users);
};

// ── Session (who is logged in) ────────────────────────────────
export const getSession = () => get(GLOBAL.SESSION);
export const saveSession = (userId) => set(GLOBAL.SESSION, userId);
export const clearSession = () => remove(GLOBAL.SESSION);

// ── Profile (per-user) ────────────────────────────────────────
export const getProfile = (uid) => get(uk(uid, 'profile'));
export const saveProfile = (uid, profile) => set(uk(uid, 'profile'), profile);

// ── Enrolled courses (per-user) ───────────────────────────────
export const getEnrolled = (uid) => get(uk(uid, 'enrolled')) || [];
export const saveEnrolled = (uid, courses) => set(uk(uid, 'enrolled'), courses);
export const enrollCourse = (uid, courseId) => {
  const enrolled = getEnrolled(uid);
  if (!enrolled.includes(courseId)) {
    enrolled.push(courseId);
    saveEnrolled(uid, enrolled);
  }
};
export const unenrollCourse = (uid, courseId) => {
  saveEnrolled(uid, getEnrolled(uid).filter((id) => id !== courseId));
};

// ── Progress (per-user) ───────────────────────────────────────
export const getProgress = (uid) => get(uk(uid, 'progress')) || {};
export const saveProgress = (uid, progress) => set(uk(uid, 'progress'), progress);
export const getCourseProgress = (uid, courseId) => {
  const progress = getProgress(uid);
  return progress[courseId] || { completedLessons: [], percentage: 0 };
};
export const updateLessonProgress = (uid, courseId, lessonId, totalLessons) => {
  const progress = getProgress(uid);
  if (!progress[courseId]) progress[courseId] = { completedLessons: [], percentage: 0 };
  const cp = progress[courseId];
  if (!cp.completedLessons.includes(lessonId)) cp.completedLessons.push(lessonId);
  cp.percentage = Math.round((cp.completedLessons.length / totalLessons) * 100);
  saveProgress(uid, progress);
  return cp;
};

// ── Quiz scores (per-user) ────────────────────────────────────
export const getQuizScores = (uid) => get(uk(uid, 'quiz_scores')) || {};
export const saveQuizScore = (uid, courseId, score, total) => {
  const scores = getQuizScores(uid);
  scores[courseId] = {
    score,
    total,
    percentage: Math.round((score / total) * 100),
    date: new Date().toISOString(),
  };
  set(uk(uid, 'quiz_scores'), scores);
};

// ── Certificates (per-user) ───────────────────────────────────
export const getCertificates = (uid) => get(uk(uid, 'certificates')) || [];
export const saveCertificate = (uid, certificate) => {
  const certs = getCertificates(uid);
  if (!certs.find((c) => c.courseId === certificate.courseId)) {
    certs.push(certificate);
    set(uk(uid, 'certificates'), certs);
  }
};

// ── Favorites (per-user) ──────────────────────────────────────
export const getFavorites = (uid) => get(uk(uid, 'favorites')) || [];
export const saveFavorites = (uid, favs) => set(uk(uid, 'favorites'), favs);
export const toggleFavorite = (uid, courseId) => {
  const favs = getFavorites(uid);
  const idx = favs.indexOf(courseId);
  if (idx === -1) favs.push(courseId); else favs.splice(idx, 1);
  saveFavorites(uid, favs);
  return [...favs];
};

// ── Notifications (per-user) ──────────────────────────────────
export const getNotifications = (uid) => get(uk(uid, 'notifications')) || [];
export const addNotification = (uid, notification) => {
  const list = getNotifications(uid);
  list.unshift({ id: Date.now(), read: false, timestamp: new Date().toISOString(), ...notification });
  set(uk(uid, 'notifications'), list.slice(0, 20));
};
export const markNotificationRead = (uid, id) => {
  const list = getNotifications(uid).map((n) => n.id === id ? { ...n, read: true } : n);
  set(uk(uid, 'notifications'), list);
};
export const markAllNotificationsRead = (uid) => {
  const list = getNotifications(uid).map((n) => ({ ...n, read: true }));
  set(uk(uid, 'notifications'), list);
};

// ── Custom courses (per-user) ─────────────────────────────────
// Each user can create unlimited custom subjects & courses.
// Stored as an array of course objects (same shape as built-in courses).
export const getCustomCourses = (uid) => get(uk(uid, 'custom_courses')) || [];
export const saveCustomCourses = (uid, courses) => set(uk(uid, 'custom_courses'), courses);
export const addCustomCourse = (uid, course) => {
  const courses = getCustomCourses(uid);
  courses.push(course);
  saveCustomCourses(uid, courses);
  return course;
};
export const updateCustomCourse = (uid, updatedCourse) => {
  const courses = getCustomCourses(uid).map((c) =>
    c.id === updatedCourse.id ? updatedCourse : c
  );
  saveCustomCourses(uid, courses);
};
export const deleteCustomCourse = (uid, courseId) => {
  saveCustomCourses(uid, getCustomCourses(uid).filter((c) => c.id !== courseId));
};

// ── Theme (global / device) ───────────────────────────────────
export const getTheme = () => get(GLOBAL.THEME) || 'light';
export const saveTheme = (theme) => set(GLOBAL.THEME, theme);
