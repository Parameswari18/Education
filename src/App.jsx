import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// ── Shared ────────────────────────────────────────────────────
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import AdminProtectedRoute from './admin/AdminProtectedRoute';
import AdminLayout from './admin/AdminLayout';

// ── Unified Login ─────────────────────────────────────────────
import UnifiedLogin from './pages/UnifiedLogin';

// ── Student pages ─────────────────────────────────────────────
import Dashboard from './pages/Dashboard';
import Courses from './pages/Courses';
import CourseLearning from './pages/CourseLearning';
import MyLearning from './pages/MyLearning';
import Favorites from './pages/Favorites';
import Quiz from './pages/Quiz';
import Certificate from './pages/Certificate';
import Certificates from './pages/Certificates';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

// ── Admin pages ───────────────────────────────────────────────
import AdminDashboard from './admin/pages/AdminDashboard';
import AdminUsers from './admin/pages/AdminUsers';
import AdminCourses from './admin/pages/AdminCourses';
import AdminQuizzes from './admin/pages/AdminQuizzes';
import AdminCerts from './admin/pages/AdminCerts';
import AdminStaff from './admin/pages/AdminStaff';
import AdminActivity from './admin/pages/AdminActivity';

// ── Route wrappers ────────────────────────────────────────────
function StudentPage({ children }) {
  return (
    <ProtectedRoute>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}

function AdminPage({ children }) {
  return (
    <AdminProtectedRoute>
      <AdminLayout>{children}</AdminLayout>
    </AdminProtectedRoute>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* ── Public ── */}
          <Route path="/login"  element={<UnifiedLogin />} />
          <Route path="/"       element={<Navigate to="/login" replace />} />

          {/* ── Student routes (/student/*) ── */}
          <Route path="/student/dashboard"       element={<StudentPage><Dashboard /></StudentPage>} />
          <Route path="/student/courses"         element={<StudentPage><Courses /></StudentPage>} />
          <Route path="/student/course/:id"      element={<StudentPage><CourseLearning /></StudentPage>} />
          <Route path="/student/my-learning"     element={<StudentPage><MyLearning /></StudentPage>} />
          <Route path="/student/favorites"       element={<StudentPage><Favorites /></StudentPage>} />
          <Route path="/student/quiz/:id"        element={<StudentPage><Quiz /></StudentPage>} />
          <Route path="/student/certificate/:id" element={<StudentPage><Certificate /></StudentPage>} />
          <Route path="/student/certificates"    element={<StudentPage><Certificates /></StudentPage>} />
          <Route path="/student/profile"         element={<StudentPage><Profile /></StudentPage>} />

          {/* ── Admin routes (/admin/*) ── */}
          <Route path="/admin/dashboard" element={<AdminPage><AdminDashboard /></AdminPage>} />
          <Route path="/admin/users"     element={<AdminPage><AdminUsers /></AdminPage>} />
          <Route path="/admin/courses"   element={<AdminPage><AdminCourses /></AdminPage>} />
          <Route path="/admin/quizzes"   element={<AdminPage><AdminQuizzes /></AdminPage>} />
          <Route path="/admin/certs"     element={<AdminPage><AdminCerts /></AdminPage>} />
          <Route path="/admin/staff"     element={<AdminPage><AdminStaff /></AdminPage>} />
          <Route path="/admin/activity"  element={<AdminPage><AdminActivity /></AdminPage>} />

          {/* ── Legacy redirects ── */}
          <Route path="/dashboard"   element={<Navigate to="/student/dashboard" replace />} />
          <Route path="/courses"     element={<Navigate to="/student/courses" replace />} />
          <Route path="/admin"       element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/login" element={<Navigate to="/login" replace />} />

          {/* ── 404 ── */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
