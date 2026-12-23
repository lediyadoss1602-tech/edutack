import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { EduTrackProvider, useEduTrack } from './context/EduTrackContext.jsx';
import { AdminLayout } from './components/AdminLayout.jsx';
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
  const { currentUser } = useEduTrack();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    if (currentUser.role === 'teacher') return <Navigate to="/teacher/dashboard" replace />;
    if (currentUser.role === 'student') return <Navigate to="/student/dashboard" replace />;
    return <Navigate to="/admin/dashboard/profile" replace />;
  }
  return children;
}

function DefaultRedirect() {
  const { currentUser } = useEduTrack();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role === 'teacher') return <Navigate to="/teacher/dashboard" replace />;
  if (currentUser.role === 'student') return <Navigate to="/student/dashboard" replace />;
  return <Navigate to="/admin/dashboard/profile" replace />;
}

export default function App() {
  return (
    <EduTrackProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<DefaultRedirect />} />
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
