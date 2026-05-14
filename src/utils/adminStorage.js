// ─────────────────────────────────────────────────────────────
// Admin LocalStorage utilities — Enhanced
// Credentials: Admin@gmail.com / admin123
// ─────────────────────────────────────────────────────────────
import {
  getUsersRegistry,
  getEnrolled,
  getProgress,
  getQuizScores,
  getCertificates,
  getCustomCourses,
  getNotifications,
} from './localStorage';

const get = (key) => {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; }
  catch { return null; }
};
const set = (key, val) => {
  try { localStorage.setItem(key, JSON.stringify(val)); }
  catch (e) { console.error('AdminStorage:', e); }
};
const remove = (key) => localStorage.removeItem(key);

// ── Keys ──────────────────────────────────────────────────────
const ADMIN_KEY         = 'edutrack_admins';
const ADMIN_SESSION     = 'edutrack_admin_session';
const ACTIVITY_KEY      = 'edutrack_admin_activity';
const USER_ACTIVITY_KEY = 'edutrack_user_activity';   // user-side actions
const ONLINE_KEY        = 'edutrack_online_users';    // currently online users
const LOGIN_HIST_KEY    = (uid) => `edutrack_login_hist_${uid}`;

// ── Default admins ────────────────────────────────────────────
const DEFAULT_ADMINS = [
  {
    id: 'admin_1',
    username: 'Admin',
    email: 'Admin@gmail.com',
    password: 'admin123',
    name: 'Super Admin',
    role: 'superadmin',
    phone: '+1 (555) 000-0001',
    department: 'Administration',
    joinDate: '2024-01-01T00:00:00.000Z',
    lastLogin: null,
  },
  {
    id: 'admin_2',
    username: 'staff1',
    email: 'staff@edutrack.com',
    password: 'staff123',
    name: 'Sarah Johnson',
    role: 'staff',
    phone: '+1 (555) 000-0002',
    department: 'Content',
    joinDate: '2024-02-15T00:00:00.000Z',
    lastLogin: null,
  },
  {
    id: 'admin_3',
    username: 'staff2',
    email: 'moderator@edutrack.com',
    password: 'mod123',
    name: 'David Chen',
    role: 'moderator',
    phone: '+1 (555) 000-0003',
    department: 'Support',
    joinDate: '2024-03-10T00:00:00.000Z',
    lastLogin: null,
  },
];

export const seedAdmins = () => {
  if (!get(ADMIN_KEY)) set(ADMIN_KEY, DEFAULT_ADMINS);
};

// ── Admin CRUD ────────────────────────────────────────────────
export const getAdmins = () => get(ADMIN_KEY) || DEFAULT_ADMINS;
export const saveAdmins = (list) => set(ADMIN_KEY, list);

export const findAdmin = (usernameOrEmail, password) =>
  getAdmins().find(
    (a) => (a.username === usernameOrEmail || a.email === usernameOrEmail) && a.password === password
  ) || null;

export const addAdmin = (data) => {
  const admins = getAdmins();
  if (admins.find((a) => a.username === data.username || a.email === data.email))
    return { success: false, error: 'Username or email already taken' };
  const newAdmin = { id: 'admin_' + Date.now(), ...data, joinDate: new Date().toISOString(), lastLogin: null };
  admins.push(newAdmin);
  saveAdmins(admins);
  return { success: true, admin: newAdmin };
};

export const updateAdmin = (updated) => {
  saveAdmins(getAdmins().map((a) => (a.id === updated.id ? { ...a, ...updated } : a)));
};

export const deleteAdmin = (id) => saveAdmins(getAdmins().filter((a) => a.id !== id));

// ── Admin session ─────────────────────────────────────────────
export const getAdminSession = () => get(ADMIN_SESSION);
export const saveAdminSession = (adminId) => set(ADMIN_SESSION, adminId);
export const clearAdminSession = () => remove(ADMIN_SESSION);

// ── Online users tracking ─────────────────────────────────────
// When a student logs in, their session is recorded here.
// We consider a user "online" if their heartbeat is < 5 min old.
export const getOnlineUsers = () => get(ONLINE_KEY) || {};

export const markUserOnline = (userId, userName) => {
  const online = getOnlineUsers();
  online[userId] = { userId, userName, lastSeen: new Date().toISOString() };
  set(ONLINE_KEY, online);
};

export const markUserOffline = (userId) => {
  const online = getOnlineUsers();
  delete online[userId];
  set(ONLINE_KEY, online);
};

// Returns users seen in last N minutes
export const getCurrentlyOnlineUsers = (withinMinutes = 10) => {
  const online = getOnlineUsers();
  const cutoff = Date.now() - withinMinutes * 60 * 1000;
  return Object.values(online).filter(
    (u) => new Date(u.lastSeen).getTime() > cutoff
  );
};

// ── User login/logout history ─────────────────────────────────
export const getUserLoginHistory = (uid) => get(LOGIN_HIST_KEY(uid)) || [];

export const recordUserLogin = (uid, name) => {
  const hist = getUserLoginHistory(uid);
  hist.unshift({
    id: Date.now(),
    userId: uid,
    name,
    action: 'LOGIN',
    timestamp: new Date().toISOString(),
  });
  set(LOGIN_HIST_KEY(uid), hist.slice(0, 100));
  markUserOnline(uid, name);
};

export const recordUserLogout = (uid, name) => {
  const hist = getUserLoginHistory(uid);
  hist.unshift({
    id: Date.now(),
    userId: uid,
    name,
    action: 'LOGOUT',
    timestamp: new Date().toISOString(),
  });
  set(LOGIN_HIST_KEY(uid), hist.slice(0, 100));
  markUserOffline(uid);
};

// Get all users' login history combined
export const getAllLoginHistory = () => {
  const users = getUsersRegistry();
  const all = [];
  users.forEach((u) => {
    const hist = getUserLoginHistory(u.id);
    hist.forEach((h) => all.push({ ...h, userName: u.name, userEmail: u.email }));
  });
  return all.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
};

// ── User activity tracking ────────────────────────────────────
// Records what users do: enroll, complete lesson, take quiz, etc.
export const getUserActivityLog = () => get(USER_ACTIVITY_KEY) || [];

export const logUserActivity = (userId, userName, action, detail = '') => {
  const log = getUserActivityLog();
  log.unshift({
    id: Date.now(),
    userId,
    userName,
    action,
    detail,
    timestamp: new Date().toISOString(),
  });
  set(USER_ACTIVITY_KEY, log.slice(0, 500));
};

// ── Admin activity log ────────────────────────────────────────
export const getActivityLog = () => get(ACTIVITY_KEY) || [];

export const logActivity = (adminId, adminName, action, detail = '') => {
  const log = getActivityLog();
  log.unshift({ id: Date.now(), adminId, adminName, action, detail, timestamp: new Date().toISOString() });
  set(ACTIVITY_KEY, log.slice(0, 200));
};

// ── Aggregate all user data ───────────────────────────────────
export const getAllUsersData = () => {
  const users = getUsersRegistry();
  const onlineMap = getOnlineUsers();

  return users.map((user) => {
    const enrolled      = getEnrolled(user.id);
    const progress      = getProgress(user.id);
    const quizScores    = getQuizScores(user.id);
    const certificates  = getCertificates(user.id);
    const customCourses = getCustomCourses(user.id);
    const loginHistory  = getUserLoginHistory(user.id);

    const progressValues = Object.values(progress);
    const quizValues     = Object.values(quizScores);

    const avgProgress = progressValues.length
      ? Math.round(progressValues.reduce((s, p) => s + (p.percentage || 0), 0) / progressValues.length)
      : 0;
    const avgQuiz = quizValues.length
      ? Math.round(quizValues.reduce((s, q) => s + (q.percentage || 0), 0) / quizValues.length)
      : 0;
    const completedCount = progressValues.filter((p) => p.percentage === 100).length;

    // Check if online (seen in last 10 min)
    const onlineEntry = onlineMap[user.id];
    const isOnline = onlineEntry
      ? (Date.now() - new Date(onlineEntry.lastSeen).getTime()) < 10 * 60 * 1000
      : false;

    const lastLogin = loginHistory.find((h) => h.action === 'LOGIN');
    const lastLogout = loginHistory.find((h) => h.action === 'LOGOUT');

    return {
      ...user,
      enrolled,
      progress,
      quizScores,
      certificates,
      customCourses,
      loginHistory,
      isOnline,
      lastLoginTime: lastLogin?.timestamp || null,
      lastLogoutTime: lastLogout?.timestamp || null,
      stats: {
        enrolledCount: enrolled.length,
        completedCount,
        certificateCount: certificates.length,
        quizCount: quizValues.length,
        avgProgress,
        avgQuiz,
        customCourseCount: customCourses.length,
        lastSeen: loginHistory[0]?.timestamp || user.joinDate,
        totalLoginCount: loginHistory.filter((h) => h.action === 'LOGIN').length,
      },
    };
  });
};

// ── Platform-wide stats ───────────────────────────────────────
export const getPlatformStats = () => {
  const users = getUsersRegistry();
  let totalEnrolled = 0, totalCerts = 0, totalQuizzes = 0, totalCustom = 0, totalCompleted = 0;
  users.forEach((u) => {
    totalEnrolled  += getEnrolled(u.id).length;
    totalCerts     += getCertificates(u.id).length;
    totalQuizzes   += Object.keys(getQuizScores(u.id)).length;
    totalCustom    += getCustomCourses(u.id).length;
    totalCompleted += Object.values(getProgress(u.id)).filter((p) => p.percentage === 100).length;
  });

  const onlineNow = getCurrentlyOnlineUsers(10).length;

  return {
    totalUsers: users.length,
    totalEnrolled,
    totalCerts,
    totalQuizzes,
    totalCustomCourses: totalCustom,
    totalCompleted,
    totalAdmins: getAdmins().length,
    onlineNow,
  };
};

// ── Learning analytics ────────────────────────────────────────
export const getLearningAnalytics = () => {
  const users = getAllUsersData();

  // Subject distribution
  const subjectEnrollment = {};
  users.forEach((u) => {
    u.enrolled.forEach((courseId) => {
      // We'll resolve subject in the component
      const key = String(courseId);
      subjectEnrollment[key] = (subjectEnrollment[key] || 0) + 1;
    });
  });

  // Quiz score distribution
  const scoreRanges = { '0-40': 0, '41-60': 0, '61-80': 0, '81-100': 0 };
  users.forEach((u) => {
    Object.values(u.quizScores).forEach((s) => {
      if (s.percentage <= 40)      scoreRanges['0-40']++;
      else if (s.percentage <= 60) scoreRanges['41-60']++;
      else if (s.percentage <= 80) scoreRanges['61-80']++;
      else                         scoreRanges['81-100']++;
    });
  });

  // Progress distribution
  const progressRanges = { 'Not Started': 0, 'In Progress': 0, 'Completed': 0 };
  users.forEach((u) => {
    u.enrolled.forEach((courseId) => {
      const prog = u.progress[courseId]?.percentage || 0;
      if (prog === 0)        progressRanges['Not Started']++;
      else if (prog < 100)   progressRanges['In Progress']++;
      else                   progressRanges['Completed']++;
    });
  });

  // Monthly registrations (last 6 months)
  const monthlyReg = {};
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = d.toLocaleString('default', { month: 'short', year: '2-digit' });
    monthlyReg[key] = 0;
  }
  users.forEach((u) => {
    const d = new Date(u.joinDate);
    const key = d.toLocaleString('default', { month: 'short', year: '2-digit' });
    if (monthlyReg[key] !== undefined) monthlyReg[key]++;
  });

  return { subjectEnrollment, scoreRanges, progressRanges, monthlyReg };
};
