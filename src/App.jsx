import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { EduTrackProvider, useEduTrack } from './context/EduTrackContext.jsx';
import { AdminLayout } from './components/AdminLayout.jsx';
import { WebsitePage } from './pages/WebsitePage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage.jsx';
import { StudentsPage } from './pages/admin/StudentsPage.jsx';
import { TeachersPage } from './pages/admin/TeachersPage.jsx';
import { TeacherReportsPage } from './pages/admin/TeacherReportsPage.jsx';
import { DepartmentsPage } from './pages/admin/DepartmentsPage.jsx';
import { DepartmentDetailPage } from './pages/admin/DepartmentDetailPage.jsx';
import { AttendanceReportsPage } from './pages/admin/AttendanceReportsPage.jsx';
import { TeacherPortalPage } from './pages/teacher/TeacherPortalPage.jsx';
import { StudentPortalPage } from './pages/student/StudentPortalPage.jsx';

function RequireRole({ allowedRoles, children }) {
  const { currentUser, authReady } = useEduTrack();
  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB]">
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-medium text-[#172B4D] shadow-sm">
          Connecting to EduTrack Supabase...
        </div>
      </div>
    );
  }
  if (!currentUser) {
    const loginPath =
      allowedRoles && allowedRoles.length === 1 && allowedRoles[0] === 'admin'
        ? '/login?role=admin'
        : '/login';
    return <Navigate to={loginPath} replace />;
  }
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    if (currentUser.role === 'teacher') return <Navigate to="/teacher/dashboard" replace />;
    if (currentUser.role === 'student') return <Navigate to="/student/dashboard" replace />;
    return <Navigate to="/admin/dashboard/profile" replace />;
  }
  return children;
}

function AdminEntryRedirect() {
  const { currentUser, authReady } = useEduTrack();
  if (!authReady) return null;
  if (currentUser?.role === 'admin') {
    return <Navigate to="/admin/dashboard/profile" replace />;
  }
  return <Navigate to="/login?role=admin" replace />;
}

function DefaultRedirect() {
  const { currentUser } = useEduTrack();
  if (!currentUser) return <Navigate to="/" replace />;
  if (currentUser.role === 'teacher') return <Navigate to="/teacher/dashboard" replace />;
  if (currentUser.role === 'student') return <Navigate to="/student/dashboard" replace />;
  return <Navigate to="/admin/dashboard/profile" replace />;
}

export default function App() {
  return (
    <EduTrackProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<WebsitePage />} />
          <Route path="/admin" element={<AdminEntryRedirect />} />
          <Route path="/admin/login" element={<AdminEntryRedirect />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Admin Dashboard Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <RequireRole allowedRoles={['admin']}>
                <AdminLayout />
              </RequireRole>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="profile" element={<AdminDashboardPage />} />
            <Route path="students" element={<StudentsPage />} />
            <Route path="teachers" element={<TeachersPage />} />
            <Route path="teacher-reports" element={<TeacherReportsPage />} />
            <Route path="departments" element={<DepartmentsPage />} />
            <Route path="departments/:deptId" element={<DepartmentDetailPage />} />
            <Route path="attendance" element={<AttendanceReportsPage />} />
          </Route>

          {/* Teacher Portal Route */}
          <Route
            path="/teacher/dashboard"
            element={
              <RequireRole allowedRoles={['teacher']}>
                <TeacherPortalPage />
              </RequireRole>
            }
          />

          {/* Student Portal Route */}
          <Route
            path="/student/dashboard"
            element={
              <RequireRole allowedRoles={['student']}>
                <StudentPortalPage />
              </RequireRole>
            }
          />

          <Route path="*" element={<DefaultRedirect />} />
        </Routes>
      </BrowserRouter>
    </EduTrackProvider>
  );
}
