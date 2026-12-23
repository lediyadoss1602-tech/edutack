import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getInitialStoreData } from '../data/seedData.js';
import { computeStudentAttendance } from '../utils/dateUtils.js';

const STORAGE_KEY = 'edutrack_store_v2';
const AUTH_KEY = 'edutrack_auth_v2';

const EduTrackContext = createContext(null);

function loadStoredData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = getInitialStoreData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    return {
      ...getInitialStoreData(),
      ...parsed,
    };
  } catch {
    return getInitialStoreData();
  }
}

function loadStoredAuth() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function EduTrackProvider({ children }) {
  const [data, setData] = useState(loadStoredData);
  const [currentUser, setCurrentUser] = useState(loadStoredAuth);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Handle storage quota issues silently
    }
  }, [data]);

  const showToast = useCallback((message, tone = 'success') => {
    setToast({ id: Date.now(), message, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Email-based authentication for Admin, Teacher, and Student
  const loginWithEmail = useCallback(
    (role, email, password, fullName = '') => {
      const cleanInput = (email || '').trim().toLowerCase();
      const cleanPass = (password || '').trim();

      if (!cleanInput) {
        return { ok: false, error: 'Please enter your email address.' };
      }
      if (role !== 'teacher' && role !== 'student' && !cleanInput.includes('@')) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      if (!cleanPass || cleanPass.length < 4) {
        return { ok: false, error: 'Password must be at least 4 characters.' };
      }

      if (role === 'admin') {
        if (!data.adminAccount) {
          // First-time setup: create the Admin account with any email ID
          const derivedName =
            fullName.trim() ||
            cleanInput
              .split('@')[0]
              .replace(/[._-]+/g, ' ')
              .replace(/\b\w/g, (c) => c.toUpperCase());
          const newAdmin = {
            id: 'ADM-001',
            name: derivedName,
            email: cleanInput,
            password: cleanPass,
            designation: 'Administrator',
            phone: '',
            office: 'Administrative Office',
          };
          const session = {
            role: 'admin',
            id: newAdmin.id,
            name: newAdmin.name,
            email: newAdmin.email,
            designation: newAdmin.designation,
          };
          setData((prev) => ({ ...prev, adminAccount: newAdmin }));
          setCurrentUser(session);
          localStorage.setItem(AUTH_KEY, JSON.stringify(session));
          showToast(`Welcome, ${newAdmin.name}. Your admin workspace is ready.`);
          return { ok: true, user: session };
        }

        if (data.adminAccount.email.toLowerCase() !== cleanInput) {
          return {
            ok: false,
            error: `No admin account matches "${cleanInput}". Registered admin email is ${data.adminAccount.email}.`,
          };
        }

        if (data.adminAccount.password !== cleanPass) {
          return {
            ok: false,
            error: `Incorrect password for admin account ${data.adminAccount.email}.`,
          };
        }

        const session = {
          role: 'admin',
          id: data.adminAccount.id,
          name: data.adminAccount.name,
          email: data.adminAccount.email,
          designation: data.adminAccount.designation,
        };
        setCurrentUser(session);
        localStorage.setItem(AUTH_KEY, JSON.stringify(session));
        return { ok: true, user: session };
      }

      if (role === 'teacher') {
        if (data.teachers.length === 0) {
          return {
            ok: false,
            error: 'No teacher accounts exist in this browser yet. Sign in as Admin to add teachers first.',
          };
        }
        const teacherRecord = data.teachers.find(
          (t) =>
            t.email.toLowerCase() === cleanInput ||
            t.teacherId.toLowerCase() === cleanInput
        );
        if (!teacherRecord) {
          return {
            ok: false,
            error: `No teacher found with "${cleanInput}" in this browser. Check the spelling in Admin → Teacher Management.`,
          };
        }
        const expectedPass = (teacherRecord.password || 'teacher123').trim();
        if (expectedPass !== cleanPass) {
          return {
            ok: false,
            error: `Incorrect password for ${teacherRecord.email}. Sign in as Admin → Teacher Management and click Send Login (or View) to check or reset this password.`,
          };
        }
        const session = {
          role: 'teacher',
          id: teacherRecord.id,
          teacherId: teacherRecord.teacherId,
          name: teacherRecord.name,
          email: teacherRecord.email,
          department: teacherRecord.department,
          designation: teacherRecord.designation,
        };
        setCurrentUser(session);
        localStorage.setItem(AUTH_KEY, JSON.stringify(session));
        return { ok: true, user: session };
      }

      if (role === 'student') {
        if (data.students.length === 0) {
          return {
            ok: false,
            error: 'No student accounts exist in this browser yet. Sign in as a Teacher to add students first.',
          };
        }
        const studentRecord = data.students.find(
          (s) =>
            s.email.toLowerCase() === cleanInput ||
            s.registerNumber.toLowerCase() === cleanInput
        );
        if (!studentRecord) {
          return {
            ok: false,
            error: `No student found with "${cleanInput}" in this browser. Check the spelling in the Teacher Portal.`,
          };
        }
        const expectedPass = (studentRecord.password || 'student123').trim();
        if (expectedPass !== cleanPass) {
          return {
            ok: false,
            error: `Incorrect password for ${studentRecord.email}. Sign in as a Teacher and click Send Login (or View) to check or update it.`,
          };
        }
        const session = {
          role: 'student',
          id: studentRecord.id,
          registerNumber: studentRecord.registerNumber,
          name: studentRecord.name,
          email: studentRecord.email,
          department: studentRecord.department,
          year: studentRecord.year,
          section: studentRecord.section,
        };
        setCurrentUser(session);
        localStorage.setItem(AUTH_KEY, JSON.stringify(session));
        return { ok: true, user: session };
      }

      return { ok: false, error: 'Unsupported role selected.' };
    },
    [data.adminAccount, data.teachers, data.students, showToast]
  );

  // Unified login: detects Admin, Teacher, or Student automatically from Email ID
  const loginAutoByEmail = useCallback(
    (email, password) => {
      const cleanInput = (email || '').trim().toLowerCase();
      const cleanPass = (password || '').trim();
      if (!cleanInput) {
        return { ok: false, error: 'Please enter your email address.' };
      }
      if (!cleanPass || cleanPass.length < 4) {
        return { ok: false, error: 'Password must be at least 4 characters.' };
      }

      // 1. Exact password match checks (if same email is used for both Admin & Teacher, check Teacher tab hint too)
      const adminMatchesEmail =
        data.adminAccount &&
        data.adminAccount.email.toLowerCase() === cleanInput;
      const teacherRecord = data.teachers.find(
        (t) =>
          t.email.toLowerCase() === cleanInput ||
          t.teacherId.toLowerCase() === cleanInput
      );
      const studentRecord = data.students.find(
        (s) =>
          s.email.toLowerCase() === cleanInput ||
          s.registerNumber.toLowerCase() === cleanInput
      );

      if (adminMatchesEmail && data.adminAccount.password === cleanPass) {
        return loginWithEmail('admin', email, password);
      }

      if (
        teacherRecord &&
        (teacherRecord.password || 'teacher123').trim() === cleanPass
      ) {
        return loginWithEmail('teacher', email, password);
      }

      if (
        studentRecord &&
        (studentRecord.password || 'student123').trim() === cleanPass
      ) {
        return loginWithEmail('student', email, password);
      }

      // 2. Give specific password-mismatch feedback when the email exists
      if (teacherRecord) {
        return {
          ok: false,
          error: `Incorrect password for teacher ${teacherRecord.email}. Sign in as Admin → Teacher Management to view or reset it.`,
        };
      }
      if (studentRecord) {
        return {
          ok: false,
          error: `Incorrect password for student ${studentRecord.email}. Sign in as a Teacher to view or reset it.`,
        };
      }
      if (adminMatchesEmail) {
        return {
          ok: false,
          error: `Incorrect password for admin account ${data.adminAccount.email}.`,
        };
      }

      // 3. If no admin exists yet, create admin with the entered email ID
      if (!data.adminAccount) {
        return loginWithEmail('admin', email, password);
      }

      return {
        ok: false,
        error: `No account found for "${cleanInput}" in this browser. If you added this teacher on another device, open the app on that same browser.`,
      };
    },
    [data.adminAccount, data.teachers, data.students, loginWithEmail]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    localStorage.setItem(AUTH_KEY, JSON.stringify(null));
  }, []);

  const updateAdminProfile = useCallback(
    (updates) => {
      setData((prev) => {
        const nextAdmin = {
          ...(prev.adminAccount || {}),
          ...updates,
        };
        if (currentUser?.role === 'admin') {
          const nextSession = {
            ...currentUser,
            name: nextAdmin.name,
            email: nextAdmin.email,
            designation: nextAdmin.designation,
          };
          setCurrentUser(nextSession);
          localStorage.setItem(AUTH_KEY, JSON.stringify(nextSession));
        }
        return {
          ...prev,
          adminAccount: nextAdmin,
        };
      });
      showToast('Updated administrator profile.');
    },
    [currentUser, showToast]
  );

  // Students CRUD
  const addStudent = useCallback(
    (payload) => {
      const regUpper = payload.registerNumber.trim().toUpperCase();
      const emailLower = payload.email.trim().toLowerCase();
      if (data.students.some((s) => s.registerNumber.toUpperCase() === regUpper)) {
        return { ok: false, error: `Register number ${regUpper} already exists.` };
      }
      if (data.students.some((s) => s.email.toLowerCase() === emailLower)) {
        return { ok: false, error: `Email ID ${emailLower} is already registered to another student.` };
      }
      const newStudent = {
        ...payload,
        id: `s-${Date.now()}`,
        registerNumber: regUpper,
        email: emailLower,
        year: Number(payload.year),
        section: payload.section.trim().toUpperCase(),
        password: (payload.password || '').trim() || 'student123',
        marks: payload.marks || [],
      };
      setData((prev) => ({
        ...prev,
        students: [newStudent, ...prev.students],
      }));
      showToast(`Added student ${newStudent.name}. Login email: ${newStudent.email}`);
      return { ok: true, student: newStudent };
    },
    [data.students, showToast]
  );

  const updateStudent = useCallback(
    (id, updates) => {
      const regUpper = updates.registerNumber.trim().toUpperCase();
      const emailLower = updates.email.trim().toLowerCase();
      if (data.students.some((s) => s.id !== id && s.registerNumber.toUpperCase() === regUpper)) {
        return { ok: false, error: `Register number ${regUpper} is already assigned to another student.` };
      }
      if (data.students.some((s) => s.id !== id && s.email.toLowerCase() === emailLower)) {
        return { ok: false, error: `Email ID ${emailLower} is already assigned to another student.` };
      }
      setData((prev) => ({
        ...prev,
        students: prev.students.map((s) =>
          s.id === id
            ? {
                ...s,
                ...updates,
                registerNumber: regUpper,
                email: emailLower,
                year: Number(updates.year),
                section: updates.section.trim().toUpperCase(),
                password: (updates.password || '').trim() || s.password || 'student123',
              }
            : s
        ),
      }));
      showToast(`Updated student record for ${updates.name}.`);
      return { ok: true };
    },
    [data.students, showToast]
  );

  const deleteStudent = useCallback(
    (id) => {
      const target = data.students.find((s) => s.id === id);
      setData((prev) => {
        const nextAttendance = {};
        Object.keys(prev.attendance).forEach((date) => {
          const dayMap = { ...prev.attendance[date] };
          delete dayMap[id];
          if (Object.keys(dayMap).length > 0) {
            nextAttendance[date] = dayMap;
          }
        });
        return {
          ...prev,
          students: prev.students.filter((s) => s.id !== id),
          attendance: nextAttendance,
        };
      });
      showToast(`Deleted student ${target?.name || 'record'}.`);
    },
    [data.students, showToast]
  );

  const updateStudentMarks = useCallback(
    (studentId, marksList) => {
      const target = data.students.find((s) => s.id === studentId);
      setData((prev) => ({
        ...prev,
        students: prev.students.map((s) =>
          s.id === studentId ? { ...s, marks: marksList } : s
        ),
      }));
      showToast(`Saved marks for ${target?.name || 'student'}.`);
      return { ok: true };
    },
    [data.students, showToast]
  );

  const markStudentInviteSent = useCallback((id, channel) => {
    setData((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === id
          ? {
              ...s,
              inviteSentAt: new Date().toISOString(),
              inviteChannel: channel,
            }
          : s
      ),
    }));
  }, []);

  // Teachers CRUD
  const addTeacher = useCallback(
    (payload) => {
      const tidUpper = payload.teacherId.trim().toUpperCase();
      const emailLower = payload.email.trim().toLowerCase();
      if (data.teachers.some((t) => t.teacherId.toUpperCase() === tidUpper)) {
        return { ok: false, error: `Teacher ID ${tidUpper} already exists.` };
      }
      if (data.teachers.some((t) => t.email.toLowerCase() === emailLower)) {
        return { ok: false, error: `Email ID ${emailLower} is already registered to another teacher.` };
      }
      const newTeacher = {
        ...payload,
        id: `t-${Date.now()}`,
        teacherId: tidUpper,
        email: emailLower,
        password: (payload.password || '').trim() || 'teacher123',
      };
      setData((prev) => ({
        ...prev,
        teachers: [newTeacher, ...prev.teachers],
      }));
      showToast(`Added teacher ${newTeacher.name}. Login email: ${newTeacher.email}`);
      return { ok: true, teacher: newTeacher };
    },
    [data.teachers, showToast]
  );

  const updateTeacher = useCallback(
    (id, updates) => {
      const tidUpper = updates.teacherId.trim().toUpperCase();
      const emailLower = updates.email.trim().toLowerCase();
      if (data.teachers.some((t) => t.id !== id && t.teacherId.toUpperCase() === tidUpper)) {
        return { ok: false, error: `Teacher ID ${tidUpper} is already in use.` };
      }
      if (data.teachers.some((t) => t.id !== id && t.email.toLowerCase() === emailLower)) {
        return { ok: false, error: `Email ID ${emailLower} is already registered to another teacher.` };
      }
      setData((prev) => {
        const previousTeacher = prev.teachers.find((t) => t.id === id);
        return {
          ...prev,
          teachers: prev.teachers.map((t) =>
            t.id === id
              ? {
                  ...t,
                  ...updates,
                  teacherId: tidUpper,
                  email: emailLower,
                  password: (updates.password || '').trim() || t.password || 'teacher123',
                }
              : t
          ),
          teacherReports: prev.teacherReports.map((r) =>
            r.teacherId === previousTeacher?.teacherId
              ? {
                  ...r,
                  teacherId: tidUpper,
                  teacherName: updates.name,
                  department: updates.department,
                }
              : r
          ),
        };
      });
      showToast(`Updated faculty record for ${updates.name}.`);
      return { ok: true };
    },
    [data.teachers, showToast]
  );

  const deleteTeacher = useCallback(
    (id) => {
      const target = data.teachers.find((t) => t.id === id);
      setData((prev) => ({
        ...prev,
        teachers: prev.teachers.filter((t) => t.id !== id),
      }));
      showToast(`Removed faculty member ${target?.name || 'record'}.`);
    },
    [data.teachers, showToast]
  );

  const markTeacherInviteSent = useCallback((id, channel) => {
    setData((prev) => ({
      ...prev,
      teachers: prev.teachers.map((t) =>
        t.id === id
          ? {
              ...t,
              inviteSentAt: new Date().toISOString(),
              inviteChannel: channel,
            }
          : t
      ),
    }));
  }, []);

  // Departments CRUD
  const addDepartment = useCallback(
    (payload) => {
      const codeUpper = payload.code.trim().toUpperCase();
      if (data.departments.some((d) => d.code.toUpperCase() === codeUpper)) {
        return { ok: false, error: `Department code ${codeUpper} already exists.` };
      }
      const newDept = {
        ...payload,
        id: `dept-${codeUpper.toLowerCase().replace(/[^a-z0-9]/g, '')}-${Date.now()}`,
        code: codeUpper,
        established: Number(payload.established) || new Date().getFullYear(),
        intake: Number(payload.intake) || 60,
      };
      setData((prev) => ({
        ...prev,
        departments: [...prev.departments, newDept],
      }));
      showToast(`Created department ${newDept.name} (${newDept.code}).`);
      return { ok: true, department: newDept };
    },
    [data.departments, showToast]
  );

  const updateDepartment = useCallback(
    (id, updates) => {
      const codeUpper = updates.code.trim().toUpperCase();
      const existing = data.departments.find((d) => d.id === id);
      if (!existing) return { ok: false, error: 'Department not found.' };
      if (data.departments.some((d) => d.id !== id && d.code.toUpperCase() === codeUpper)) {
        return { ok: false, error: `Department code ${codeUpper} already exists.` };
      }
      const oldCode = existing.code;
      setData((prev) => ({
        ...prev,
        departments: prev.departments.map((d) =>
          d.id === id
            ? {
                ...d,
                ...updates,
                code: codeUpper,
                established: Number(updates.established) || d.established,
                intake: Number(updates.intake) || d.intake,
              }
            : d
        ),
        students:
          oldCode !== codeUpper
            ? prev.students.map((s) =>
                s.department === oldCode ? { ...s, department: codeUpper } : s
              )
            : prev.students,
        teachers:
          oldCode !== codeUpper
            ? prev.teachers.map((t) =>
                t.department === oldCode ? { ...t, department: codeUpper } : t
              )
            : prev.teachers,
        teacherReports:
          oldCode !== codeUpper
            ? prev.teacherReports.map((r) =>
                r.department === oldCode ? { ...r, department: codeUpper } : r
              )
            : prev.teacherReports,
      }));
      showToast(`Updated department ${updates.name} (${codeUpper}).`);
      return { ok: true };
    },
    [data.departments, showToast]
  );

  const deleteDepartment = useCallback(
    (id) => {
      const target = data.departments.find((d) => d.id === id);
      setData((prev) => ({
        ...prev,
        departments: prev.departments.filter((d) => d.id !== id),
      }));
      showToast(`Deleted department ${target?.code || ''}.`);
    },
    [data.departments, showToast]
  );

  // Teacher Daily Reports CRUD
  const addTeacherReport = useCallback(
    (payload) => {
      const completed = Array.isArray(payload.tasksCompleted)
        ? payload.tasksCompleted.filter((item) => item.trim() !== '')
        : [];
      const pending = Array.isArray(payload.pendingTasks)
        ? payload.pendingTasks.filter((item) => item.trim() !== '')
        : [];
      const totalAssigned = Math.max(
        Number(payload.tasksAssigned) || 0,
        completed.length + pending.length
      );
      const newReport = {
        ...payload,
        id: `rep-${Date.now()}`,
        tasksCompleted: completed,
        pendingTasks: pending,
        tasksAssigned: totalAssigned,
      };
      setData((prev) => ({
        ...prev,
        teacherReports: [newReport, ...prev.teacherReports],
      }));
      showToast(`Submitted daily work report for ${newReport.teacherName}.`);
      return { ok: true, report: newReport };
    },
    [showToast]
  );

  const deleteTeacherReport = useCallback(
    (id) => {
      setData((prev) => ({
        ...prev,
        teacherReports: prev.teacherReports.filter((r) => r.id !== id),
      }));
      showToast('Deleted teacher daily report.');
    },
    [showToast]
  );

  // Attendance batch save
  const saveAttendanceBatch = useCallback(
    (date, statusMap) => {
      setData((prev) => ({
        ...prev,
        attendance: {
          ...prev.attendance,
          [date]: {
            ...(prev.attendance[date] || {}),
            ...statusMap,
          },
        },
      }));
      showToast(`Saved attendance records for ${date}.`);
    },
    [showToast]
  );

  const getStudentAttendanceStats = useCallback(
    (studentId, startDate = null, endDate = null) =>
      computeStudentAttendance(studentId, data.attendance, startDate, endDate),
    [data.attendance]
  );

  const getDepartmentByIdOrCode = useCallback(
    (identifier) => {
      if (!identifier) return null;
      const lower = identifier.toLowerCase();
      return (
        data.departments.find(
          (d) => d.id.toLowerCase() === lower || d.code.toLowerCase() === lower
        ) || null
      );
    },
    [data.departments]
  );

  const value = {
    college: data.college,
    adminAccount: data.adminAccount,
    departments: data.departments,
    teachers: data.teachers,
    students: data.students,
    attendance: data.attendance,
    teacherReports: data.teacherReports,
    currentUser,
    toast,
    showToast,
    login: loginWithEmail,
    loginAutoByEmail,
    logout,
    updateAdminProfile,
    addStudent,
    updateStudent,
    deleteStudent,
    updateStudentMarks,
    markStudentInviteSent,
    addTeacher,
    updateTeacher,
    deleteTeacher,
    markTeacherInviteSent,
    addDepartment,
    updateDepartment,
    deleteDepartment,
    addTeacherReport,
    deleteTeacherReport,
    saveAttendanceBatch,
    getStudentAttendanceStats,
    getDepartmentByIdOrCode,
  };

  return (
    <EduTrackContext.Provider value={value}>
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed right-5 bottom-5 z-50 animate-scale-in rounded-lg border px-4 py-3 text-sm font-medium shadow-lg"
          style={{
            backgroundColor: toast.tone === 'error' ? '#FEF2F2' : '#0F2137',
            borderColor: toast.tone === 'error' ? '#FECACA' : '#23466E',
            color: toast.tone === 'error' ? '#991B1B' : '#FFFFFF',
          }}
        >
          {toast.message}
        </div>
      )}
    </EduTrackContext.Provider>
  );
}

export function useEduTrack() {
  const ctx = useContext(EduTrackContext);
  if (!ctx) {
    throw new Error('useEduTrack must be used within EduTrackProvider');
  }
  return ctx;
}
