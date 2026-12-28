import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { COLLEGE_INFO, INITIAL_DEPARTMENTS } from '../data/seedData.js';
import { computeStudentAttendance } from '../utils/dateUtils.js';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient.js';

const MAX_ACTIVITIES = 50;
const EduTrackContext = createContext(null);

function mapCollegeRow(row) {
  if (!row) return COLLEGE_INFO;
  return {
    id: row.id || 'default',
    name: row.name || COLLEGE_INFO.name,
    shortName: row.short_name || COLLEGE_INFO.shortName,
    affiliation: row.affiliation || '',
    address: row.address || '',
    academicYear: row.academic_year || '2026-2027',
  };
}

function mapDeptRow(row) {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    hod: row.hod || '',
    block: row.block || '',
    established: Number(row.established) || 2000,
    intake: Number(row.intake) || 60,
    email: row.email || '',
    description: row.description || '',
  };
}

function mapAdminRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    email: row.email,
    designation: row.designation || 'Administrator',
    phone: row.phone || '',
    office: row.office || 'Administrative Office',
  };
}

function mapTeacherRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    teacherId: row.teacher_id,
    name: row.name,
    email: row.email,
    department: row.department,
    designation: row.designation || 'Assistant Professor',
    subject: row.subject || '',
    phone: row.phone || '',
    qualification: row.qualification || '',
    experience: row.experience || '',
    joiningDate: row.joining_date || '',
    address: row.address || '',
    inviteSentAt: row.invite_sent_at || null,
    inviteChannel: row.invite_channel || null,
    createdAt: row.created_at || null,
    updatedAt: row.updated_at || null,
  };
}

function mapStudentRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    registerNumber: row.register_number,
    name: row.name,
    email: row.email,
    department: row.department,
    year: Number(row.year) || 1,
    section: row.section || 'A',
    phone: row.phone || '',
    gender: row.gender || 'Male',
    dob: row.dob || '',
    address: row.address || '',
    marks: Array.isArray(row.marks) ? row.marks : [],
    marksUpdatedAt: row.marks_updated_at || null,
    inviteSentAt: row.invite_sent_at || null,
    inviteChannel: row.invite_channel || null,
    createdAt: row.created_at || null,
    updatedAt: row.updated_at || null,
  };
}

function mapReportRow(row) {
  return {
    id: row.id,
    teacherId: row.teacher_id,
    teacherUserId: row.teacher_user_id || null,
    teacherName: row.teacher_name,
    department: row.department,
    reportDate: row.report_date,
    tasksAssigned: Number(row.tasks_assigned) || 0,
    tasksCompleted: Array.isArray(row.tasks_completed) ? row.tasks_completed : [],
    pendingTasks: Array.isArray(row.pending_tasks) ? row.pending_tasks : [],
    workDescription: row.work_description || '',
    remarks: row.remarks || '',
    createdAt: row.created_at || null,
  };
}

function mapActivityRow(row) {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    description: row.description,
    department: row.department || '',
    year: row.year ? Number(row.year) : null,
    date: row.activity_date,
    timestamp: row.created_at,
    meta: row.meta || null,
  };
}

function groupAttendanceRows(rows) {
  const map = {};
  for (const row of rows || []) {
    const date = row.attendance_date;
    const studentId = row.student_id;
    const status = row.status;
    const subject = (row.subject || '').trim();
    if (!date || !studentId || !status) continue;
    if (!map[date]) map[date] = {};
    if (subject) {
      const existing = map[date][studentId];
      if (existing && typeof existing === 'object') {
        existing[subject] = status;
      } else {
        map[date][studentId] = { [subject]: status };
      }
    } else {
      map[date][studentId] = status;
    }
  }
  return map;
}

async function invokeAuthFunction(body, accessToken = null) {
  if (!supabase) return { ok: false, error: 'Supabase is not configured.' };
  const headers = {};
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }
  const { data, error } = await supabase.functions.invoke('edutrack-auth', {
    body,
    headers,
  });
  if (error) {
    let msg = error.message || 'Request failed.';
    if (error.context) {
      try {
        const parsed = await error.context.json();
        if (parsed?.error) msg = parsed.error;
      } catch {
        // Keep generic message
      }
    }
    return { ok: false, error: msg };
  }
  if (data?.error) {
    return { ok: false, error: data.error };
  }
  return { ok: true, ...data };
}

export function EduTrackProvider({ children }) {
  const [college, setCollege] = useState(COLLEGE_INFO);
  const [departments, setDepartments] = useState(INITIAL_DEPARTMENTS);
  const [adminAccount, setAdminAccount] = useState(null);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [teacherReports, setTeacherReports] = useState([]);
  const [activities, setActivities] = useState([]);

  const [hasAdmin, setHasAdmin] = useState(true);
  const [publicCampusStats, setPublicCampusStats] = useState({
    departments_count: INITIAL_DEPARTMENTS.length,
    teachers_count: 0,
    students_count: 0,
  });

  const [session, setSession] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [dataError, setDataError] = useState(null);
  const [lastSyncedAt, setLastSyncedAt] = useState(() => new Date().toISOString());
  const [toast, setToast] = useState(null);

  const realtimeDebounceRef = useRef(null);

  const showToast = useCallback((message, tone = 'success') => {
    setToast({ id: Date.now(), message, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(timer);
  }, [toast]);

  const clearDataError = useCallback(() => setDataError(null), []);

  // Load public (zero-PII) info for homepage & login screen
  const fetchPublicMeta = useCallback(async () => {
    if (!supabase) return;
    try {
      const [collegeRes, deptRes, hasAdminRes, statsRes] = await Promise.all([
        supabase.from('colleges').select('*').eq('id', 'default').maybeSingle(),
        supabase.from('departments').select('*').order('code', { ascending: true }),
        supabase.rpc('has_any_admin'),
        supabase.rpc('get_public_campus_stats'),
      ]);

      if (collegeRes.data) setCollege(mapCollegeRow(collegeRes.data));
      if (deptRes.data && deptRes.data.length > 0) {
        setDepartments(deptRes.data.map(mapDeptRow));
      }
      if (typeof hasAdminRes.data === 'boolean') {
        setHasAdmin(hasAdminRes.data);
      }
      if (statsRes.data && typeof statsRes.data === 'object') {
        setPublicCampusStats({
          departments_count: Number(statsRes.data.departments_count) || 0,
          teachers_count: Number(statsRes.data.teachers_count) || 0,
          students_count: Number(statsRes.data.students_count) || 0,
        });
      }
    } catch (err) {
      setDataError(err?.message || 'Unable to reach Supabase backend.');
    }
  }, []);

  // Build normalized currentUser session object from Supabase auth session
  const buildUserProfile = useCallback(async (authSession) => {
    if (!supabase || !authSession?.user) {
      setCurrentUser(null);
      setAdminAccount(null);
      setTeachers([]);
      setStudents([]);
      setAttendance({});
      setTeacherReports([]);
      setActivities([]);
      return null;
    }

    const authUser = authSession.user;
    const role = authUser.app_metadata?.role || '';

    if (role === 'admin') {
      const { data: adm } = await supabase
        .from('admins')
        .select('*')
        .eq('user_id', authUser.id)
        .maybeSingle();

      const profile = {
        role: 'admin',
        id: adm?.id || 'ADM-001',
        userId: authUser.id,
        name: adm?.name || authUser.user_metadata?.name || 'Administrator',
        email: adm?.email || authUser.email,
        designation: adm?.designation || 'Administrator',
      };
      setAdminAccount(adm ? mapAdminRow(adm) : {
        id: 'ADM-001',
        userId: authUser.id,
        name: profile.name,
        email: profile.email,
        designation: profile.designation,
      });
      setCurrentUser(profile);
      return profile;
    }

    if (role === 'teacher') {
      const { data: t } = await supabase
        .from('teachers')
        .select('*')
        .eq('user_id', authUser.id)
        .maybeSingle();

      const profile = {
        role: 'teacher',
        id: t?.id || '',
        userId: authUser.id,
        teacherId: t?.teacher_id || '',
        name: t?.name || authUser.user_metadata?.name || 'Teacher',
        email: t?.email || authUser.email,
        department: t?.department || '',
        designation: t?.designation || 'Faculty',
      };
      setCurrentUser(profile);
      return profile;
    }

    if (role === 'student') {
      const { data: s } = await supabase
        .from('students')
        .select('*')
        .eq('user_id', authUser.id)
        .maybeSingle();

      const profile = {
        role: 'student',
        id: s?.id || '',
        userId: authUser.id,
        registerNumber: s?.register_number || '',
        name: s?.name || authUser.user_metadata?.name || 'Student',
        email: s?.email || authUser.email,
        department: s?.department || '',
        year: Number(s?.year) || 1,
        section: s?.section || 'A',
      };
      setCurrentUser(profile);
      return profile;
    }

    setCurrentUser(null);
    return null;
  }, []);

  // Load all RLS-scoped records for the authenticated user
  const fetchAuthorizedData = useCallback(async (authSession, showSpinner = false) => {
    if (!supabase || !authSession?.user) return;
    if (showSpinner) setIsLoading(true);
    setDataError(null);

    try {
      const role = authSession.user.app_metadata?.role || '';

      const queries = [
        supabase.from('colleges').select('*').eq('id', 'default').maybeSingle(),
        supabase.from('departments').select('*').order('code', { ascending: true }),
        supabase.from('students').select('*').order('created_at', { ascending: false }),
        supabase.from('attendance').select('*').order('attendance_date', { ascending: false }),
        supabase.rpc('get_public_campus_stats'),
      ];

      if (role === 'admin' || role === 'teacher') {
        queries.push(
          supabase.from('teachers').select('*').order('created_at', { ascending: false }),
          supabase.from('teacher_reports').select('*').order('report_date', { ascending: false }),
          supabase.from('activities').select('*').order('created_at', { ascending: false }).limit(MAX_ACTIVITIES)
        );
      }

      if (role === 'admin') {
        queries.push(
          supabase.from('admins').select('*').eq('user_id', authSession.user.id).maybeSingle()
        );
      }

      const results = await Promise.all(queries);
      const [collegeRes, deptRes, studentRes, attRes, statsRes, teacherRes, reportRes, actRes, adminRes] = results;

      const firstError =
        collegeRes?.error ||
        deptRes?.error ||
        studentRes?.error ||
        attRes?.error ||
        teacherRes?.error ||
        reportRes?.error ||
        actRes?.error ||
        adminRes?.error;

      if (firstError) {
        setDataError(firstError.message);
      }

      if (collegeRes?.data) setCollege(mapCollegeRow(collegeRes.data));
      if (deptRes?.data) setDepartments(deptRes.data.map(mapDeptRow));
      if (studentRes?.data) setStudents(studentRes.data.map(mapStudentRow));
      if (attRes?.data) setAttendance(groupAttendanceRows(attRes.data));
      if (statsRes?.data && typeof statsRes.data === 'object') {
        setPublicCampusStats({
          departments_count: Number(statsRes.data.departments_count) || 0,
          teachers_count: Number(statsRes.data.teachers_count) || 0,
          students_count: Number(statsRes.data.students_count) || 0,
        });
      }
      if (teacherRes?.data) setTeachers(teacherRes.data.map(mapTeacherRow));
      if (reportRes?.data) setTeacherReports(reportRes.data.map(mapReportRow));
      if (actRes?.data) setActivities(actRes.data.map(mapActivityRow));
      if (adminRes?.data) setAdminAccount(mapAdminRow(adminRes.data));

      setHasAdmin(true);
      setLastSyncedAt(new Date().toISOString());
    } catch (err) {
      setDataError(err?.message || 'Failed to load data from Supabase.');
    } finally {
      if (showSpinner) setIsLoading(false);
    }
  }, []);

  const refreshData = useCallback(async () => {
    await fetchPublicMeta();
    if (session) {
      await fetchAuthorizedData(session, true);
    }
  }, [fetchPublicMeta, fetchAuthorizedData, session]);

  // Initial boot: restore auth session & subscribe to auth state changes
  useEffect(() => {
    let active = true;
    if (!supabase) {
      setDataError('Supabase environment variables are missing. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.');
      setAuthReady(true);
      return;
    }

    (async () => {
      await fetchPublicMeta();
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      const initialSession = data?.session || null;
      setSession(initialSession);
      if (initialSession) {
        await buildUserProfile(initialSession);
        await fetchAuthorizedData(initialSession, true);
      }
      if (active) setAuthReady(true);
    })();

    const { data: authSub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      if (nextSession) {
        buildUserProfile(nextSession).then(() => {
          fetchAuthorizedData(nextSession, false);
        });
      } else {
        setCurrentUser(null);
        setAdminAccount(null);
        setTeachers([]);
        setStudents([]);
        setAttendance({});
        setTeacherReports([]);
        setActivities([]);
        fetchPublicMeta();
      }
    });

    return () => {
      active = false;
      authSub?.subscription?.unsubscribe();
    };
  }, [fetchPublicMeta, buildUserProfile, fetchAuthorizedData]);

  // Real-time Postgres updates across devices and tabs
  useEffect(() => {
    if (!supabase || !session?.user) return;

    const scheduleRefresh = () => {
      if (realtimeDebounceRef.current) clearTimeout(realtimeDebounceRef.current);
      realtimeDebounceRef.current = setTimeout(() => {
        fetchAuthorizedData(session, false);
      }, 250);
    };

    const channel = supabase
      .channel(`edutrack-realtime-${session.user.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'departments' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'teachers' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'students' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'attendance' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'teacher_reports' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'activities' }, scheduleRefresh)
      .subscribe();

    return () => {
      if (realtimeDebounceRef.current) clearTimeout(realtimeDebounceRef.current);
      supabase.removeChannel(channel);
    };
  }, [session, fetchAuthorizedData]);

  const logActivity = useCallback(async ({ type, title, description, department = '', year = null, date = '', meta = null }) => {
    if (!supabase) return;
    const entry = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type,
      title,
      description,
      department: department || '',
      year: year ? Number(year) : null,
      activity_date: date || new Date().toISOString().slice(0, 10),
      meta,
    };
    const { data: inserted } = await supabase.from('activities').insert(entry).select().maybeSingle();
    if (inserted) {
      setActivities((prev) => [mapActivityRow(inserted), ...prev].slice(0, MAX_ACTIVITIES));
    }
  }, []);

  // Auth: Login with role check + first-time admin bootstrap
  const loginWithEmail = useCallback(
    async (role, emailOrId, password, fullName = '') => {
      if (!supabase) return { ok: false, error: 'Supabase is not configured.' };
      const cleanInput = (emailOrId || '').trim();
      const cleanPass = (password || '').trim();

      if (!cleanInput) {
        return { ok: false, error: 'Please enter your email address or ID.' };
      }
      if (!cleanPass || cleanPass.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters.' };
      }

      // First-time Admin setup when no admin exists yet
      if ((role === 'admin' || role === 'auto') && !hasAdmin) {
        if (!cleanInput.includes('@')) {
          return { ok: false, error: 'Please enter a valid email address to create the Admin account.' };
        }
        const boot = await invokeAuthFunction({
          action: 'bootstrap-admin',
          email: cleanInput,
          password: cleanPass,
          name: fullName,
        });
        if (!boot.ok) return boot;

        const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
          email: cleanInput.toLowerCase(),
          password: cleanPass,
        });
        if (signInErr || !signInData?.session) {
          return { ok: false, error: signInErr?.message || 'Admin created, please sign in manually.' };
        }
        setHasAdmin(true);
        setSession(signInData.session);
        const profile = await buildUserProfile(signInData.session);
        await fetchAuthorizedData(signInData.session, true);
        showToast(`Welcome, ${profile.name}. Your EduTrack Supabase workspace is ready.`);
        return { ok: true, user: profile };
      }

      // Resolve Teacher ID / Register Number -> email via Edge Function
      let resolvedEmail = cleanInput.toLowerCase();
      if (!cleanInput.includes('@')) {
        const res = await invokeAuthFunction({
          action: 'resolve-login',
          identifier: cleanInput,
          role,
        });
        if (!res.ok) return res;
        resolvedEmail = res.email;
      }

      const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
        email: resolvedEmail,
        password: cleanPass,
      });

      if (signInErr || !signInData?.session) {
        return { ok: false, error: signInErr?.message || 'Invalid email or password.' };
      }

      const actualRole = signInData.session.user.app_metadata?.role || '';
      if (role !== 'auto' && actualRole && actualRole !== role) {
        await supabase.auth.signOut();
        return {
          ok: false,
          error: `This account is registered as "${actualRole}", not "${role}". Switch to the ${actualRole} tab or use "Any".`,
        };
      }

      setSession(signInData.session);
      const profile = await buildUserProfile(signInData.session);
      await fetchAuthorizedData(signInData.session, true);
      if (!profile) {
        return { ok: false, error: 'Account role metadata is missing. Contact the administrator.' };
      }
      return { ok: true, user: profile };
    },
    [hasAdmin, buildUserProfile, fetchAuthorizedData, showToast]
  );

  const loginAutoByEmail = useCallback(
    async (emailOrId, password) => loginWithEmail('auto', emailOrId, password),
    [loginWithEmail]
  );

  const logout = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setCurrentUser(null);
    setAdminAccount(null);
    setTeachers([]);
    setStudents([]);
    setAttendance({});
    setTeacherReports([]);
    setActivities([]);
  }, []);

  const updateAdminProfile = useCallback(
    async (updates) => {
      if (!supabase || !currentUser?.userId) return { ok: false, error: 'Not signed in.' };
      const { data, error } = await supabase
        .from('admins')
        .update({
          name: updates.name,
          designation: updates.designation,
          phone: updates.phone || '',
          office: updates.office || 'Administrative Office',
        })
        .eq('user_id', currentUser.userId)
        .select()
        .maybeSingle();

      if (error) {
        showToast(error.message, 'error');
        return { ok: false, error: error.message };
      }
      if (data) {
        const mapped = mapAdminRow(data);
        setAdminAccount(mapped);
        setCurrentUser((prev) => (prev ? { ...prev, name: mapped.name, designation: mapped.designation } : prev));
      }
      showToast('Updated administrator profile.');
      return { ok: true };
    },
    [currentUser, showToast]
  );

  // Students CRUD
  const addStudent = useCallback(
    async (payload) => {
      if (!session?.access_token) return { ok: false, error: 'Please sign in first.' };
      const res = await invokeAuthFunction(
        { action: 'create-student', student: payload },
        session.access_token
      );
      if (!res.ok) return res;

      const mapped = {
        ...mapStudentRow(res.student),
        password: (payload.password || '').trim(),
      };
      setStudents((prev) => [mapped, ...prev.filter((s) => s.id !== mapped.id)]);
      await fetchAuthorizedData(session, false);
      showToast(`Added student ${mapped.name}. Login email: ${mapped.email}`);
      return { ok: true, student: mapped };
    },
    [session, fetchAuthorizedData, showToast]
  );

  const updateStudent = useCallback(
    async (id, updates) => {
      if (!supabase || !session?.access_token) return { ok: false, error: 'Please sign in first.' };
      const regUpper = updates.registerNumber.trim().toUpperCase();
      const emailLower = updates.email.trim().toLowerCase();

      const { data, error } = await supabase
        .from('students')
        .update({
          name: updates.name.trim(),
          register_number: regUpper,
          email: emailLower,
          department: updates.department,
          year: Number(updates.year),
          section: updates.section.trim().toUpperCase(),
          phone: updates.phone || '',
          gender: updates.gender || 'Male',
          dob: updates.dob || '',
          address: updates.address || '',
        })
        .eq('id', id)
        .select()
        .maybeSingle();

      if (error) return { ok: false, error: error.message };

      // Optional password reset when explicitly entered (6+ chars)
      if (updates.password && updates.password.trim().length >= 6 && updates.password !== 'student123') {
        const pwRes = await invokeAuthFunction(
          { action: 'update-user-password', targetType: 'student', targetId: id, password: updates.password.trim() },
          session.access_token
        );
        if (!pwRes.ok) {
          showToast(`Details saved, but password update failed: ${pwRes.error}`, 'error');
        }
      }

      if (data) {
        const mapped = mapStudentRow(data);
        setStudents((prev) => prev.map((s) => (s.id === id ? mapped : s)));
      }
      await logActivity({
        type: 'student_updated',
        title: 'Student details updated',
        description: `Updated record for ${updates.name} (${regUpper})`,
        department: updates.department,
        year: Number(updates.year),
        meta: { studentId: id },
      });
      showToast(`Updated student record for ${updates.name}.`);
      return { ok: true };
    },
    [session, logActivity, showToast]
  );

  const deleteStudent = useCallback(
    async (id) => {
      if (!session?.access_token) return { ok: false, error: 'Please sign in first.' };
      const target = students.find((s) => s.id === id);
      const res = await invokeAuthFunction(
        { action: 'delete-managed-user', targetType: 'student', targetId: id },
        session.access_token
      );
      if (!res.ok) {
        showToast(res.error, 'error');
        return res;
      }
      setStudents((prev) => prev.filter((s) => s.id !== id));
      setAttendance((prev) => {
        const next = {};
        Object.keys(prev).forEach((date) => {
          const dayMap = { ...prev[date] };
          delete dayMap[id];
          if (Object.keys(dayMap).length > 0) next[date] = dayMap;
        });
        return next;
      });
      showToast(`Deleted student ${target?.name || 'record'}.`);
      return { ok: true };
    },
    [session, students, showToast]
  );

  const updateStudentMarks = useCallback(
    async (studentId, marksList) => {
      if (!supabase) return { ok: false, error: 'Supabase not configured.' };
      const target = students.find((s) => s.id === studentId);
      const nowISO = new Date().toISOString();
      const { error } = await supabase
        .from('students')
        .update({ marks: marksList, marks_updated_at: nowISO })
        .eq('id', studentId);

      if (error) {
        showToast(error.message, 'error');
        return { ok: false, error: error.message };
      }
      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? { ...s, marks: marksList, marksUpdatedAt: nowISO } : s))
      );
      await logActivity({
        type: 'marks_entered',
        title: 'Student marks updated',
        description: `Saved ${marksList.length} subject${marksList.length === 1 ? '' : 's'} for ${target?.name || 'student'}${target?.registerNumber ? ` (${target.registerNumber})` : ''}`,
        department: target?.department || '',
        year: target?.year || null,
        meta: { studentId },
      });
      showToast(`Saved marks for ${target?.name || 'student'}.`);
      return { ok: true };
    },
    [students, logActivity, showToast]
  );

  const markStudentInviteSent = useCallback(async (id, channel) => {
    if (!supabase) return;
    const nowISO = new Date().toISOString();
    await supabase.from('students').update({ invite_sent_at: nowISO, invite_channel: channel }).eq('id', id);
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, inviteSentAt: nowISO, inviteChannel: channel } : s))
    );
  }, []);

  // Teachers CRUD
  const addTeacher = useCallback(
    async (payload) => {
      if (!session?.access_token) return { ok: false, error: 'Please sign in first.' };
      const res = await invokeAuthFunction(
        { action: 'create-teacher', teacher: payload },
        session.access_token
      );
      if (!res.ok) return res;

      const mapped = {
        ...mapTeacherRow(res.teacher),
        password: (payload.password || '').trim(),
      };
      setTeachers((prev) => [mapped, ...prev.filter((t) => t.id !== mapped.id)]);
      await fetchAuthorizedData(session, false);
      showToast(`Added teacher ${mapped.name}. Login email: ${mapped.email}`);
      return { ok: true, teacher: mapped };
    },
    [session, fetchAuthorizedData, showToast]
  );

  const updateTeacher = useCallback(
    async (id, updates) => {
      if (!supabase || !session?.access_token) return { ok: false, error: 'Please sign in first.' };
      const tidUpper = updates.teacherId.trim().toUpperCase();
      const emailLower = updates.email.trim().toLowerCase();
      const prevTeacher = teachers.find((t) => t.id === id);

      const { data, error } = await supabase
        .from('teachers')
        .update({
          teacher_id: tidUpper,
          name: updates.name.trim(),
          email: emailLower,
          department: updates.department,
          designation: updates.designation || 'Assistant Professor',
          subject: updates.subject || '',
          phone: updates.phone || '',
          qualification: updates.qualification || '',
          experience: updates.experience || '',
          joining_date: updates.joiningDate || '',
          address: updates.address || '',
        })
        .eq('id', id)
        .select()
        .maybeSingle();

      if (error) return { ok: false, error: error.message };

      if (updates.password && updates.password.trim().length >= 6 && updates.password !== 'teacher123') {
        const pwRes = await invokeAuthFunction(
          { action: 'update-user-password', targetType: 'teacher', targetId: id, password: updates.password.trim() },
          session.access_token
        );
        if (!pwRes.ok) {
          showToast(`Details saved, but password update failed: ${pwRes.error}`, 'error');
        }
      }

      if (prevTeacher && prevTeacher.teacherId) {
        await supabase
          .from('teacher_reports')
          .update({
            teacher_id: tidUpper,
            teacher_name: updates.name.trim(),
            department: updates.department,
          })
          .eq('teacher_id', prevTeacher.teacherId);
      }

      if (data) {
        setTeachers((prev) => prev.map((t) => (t.id === id ? mapTeacherRow(data) : t)));
      }
      showToast(`Updated faculty record for ${updates.name}.`);
      return { ok: true };
    },
    [session, teachers, showToast]
  );

  const deleteTeacher = useCallback(
    async (id) => {
      if (!session?.access_token) return { ok: false, error: 'Please sign in first.' };
      const target = teachers.find((t) => t.id === id);
      const res = await invokeAuthFunction(
        { action: 'delete-managed-user', targetType: 'teacher', targetId: id },
        session.access_token
      );
      if (!res.ok) {
        showToast(res.error, 'error');
        return res;
      }
      setTeachers((prev) => prev.filter((t) => t.id !== id));
      showToast(`Removed faculty member ${target?.name || 'record'}.`);
      return { ok: true };
    },
    [session, teachers, showToast]
  );

  const markTeacherInviteSent = useCallback(async (id, channel) => {
    if (!supabase) return;
    const nowISO = new Date().toISOString();
    await supabase.from('teachers').update({ invite_sent_at: nowISO, invite_channel: channel }).eq('id', id);
    setTeachers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, inviteSentAt: nowISO, inviteChannel: channel } : t))
    );
  }, []);

  // Departments CRUD
  const addDepartment = useCallback(
    async (payload) => {
      if (!supabase) return { ok: false, error: 'Supabase not configured.' };
      const codeUpper = payload.code.trim().toUpperCase();
      const row = {
        id: `dept-${codeUpper.toLowerCase().replace(/[^a-z0-9]/g, '')}-${Date.now()}`,
        code: codeUpper,
        name: payload.name.trim(),
        hod: payload.hod || '',
        block: payload.block || '',
        established: Number(payload.established) || new Date().getFullYear(),
        intake: Number(payload.intake) || 60,
        email: payload.email || '',
        description: payload.description || '',
      };
      const { data, error } = await supabase.from('departments').insert(row).select().single();
      if (error) return { ok: false, error: error.message };
      const mapped = mapDeptRow(data);
      setDepartments((prev) => [...prev, mapped]);
      showToast(`Created department ${mapped.name} (${mapped.code}).`);
      return { ok: true, department: mapped };
    },
    [showToast]
  );

  const updateDepartment = useCallback(
    async (id, updates) => {
      if (!supabase) return { ok: false, error: 'Supabase not configured.' };
      const codeUpper = updates.code.trim().toUpperCase();
      const { data, error } = await supabase
        .from('departments')
        .update({
          code: codeUpper,
          name: updates.name.trim(),
          hod: updates.hod || '',
          block: updates.block || '',
          established: Number(updates.established) || 2000,
          intake: Number(updates.intake) || 60,
          email: updates.email || '',
          description: updates.description || '',
        })
        .eq('id', id)
        .select()
        .single();
      if (error) return { ok: false, error: error.message };
      if (data) {
        setDepartments((prev) => prev.map((d) => (d.id === id ? mapDeptRow(data) : d)));
        if (session) await fetchAuthorizedData(session, false);
      }
      showToast(`Updated department ${updates.name} (${codeUpper}).`);
      return { ok: true };
    },
    [session, fetchAuthorizedData, showToast]
  );

  const deleteDepartment = useCallback(
    async (id) => {
      if (!supabase) return;
      const target = departments.find((d) => d.id === id);
      const { error } = await supabase.from('departments').delete().eq('id', id);
      if (error) {
        showToast(error.message, 'error');
        return;
      }
      setDepartments((prev) => prev.filter((d) => d.id !== id));
      showToast(`Deleted department ${target?.code || ''}.`);
    },
    [departments, showToast]
  );

  // Teacher Daily Reports CRUD
  const addTeacherReport = useCallback(
    async (payload) => {
      if (!supabase || !currentUser?.userId) return { ok: false, error: 'Please sign in first.' };
      const completed = Array.isArray(payload.tasksCompleted)
        ? payload.tasksCompleted.filter((item) => item.trim() !== '')
        : [];
      const pending = Array.isArray(payload.pendingTasks)
        ? payload.pendingTasks.filter((item) => item.trim() !== '')
        : [];
      const totalAssigned = Math.max(Number(payload.tasksAssigned) || 0, completed.length + pending.length);

      const matchedTeacher = teachers.find((t) => t.teacherId === payload.teacherId);
      const row = {
        id: `rep-${Date.now()}`,
        teacher_id: payload.teacherId,
        teacher_user_id: matchedTeacher?.userId || currentUser.userId,
        teacher_name: payload.teacherName,
        department: payload.department,
        report_date: payload.reportDate,
        tasks_assigned: totalAssigned,
        tasks_completed: completed,
        pending_tasks: pending,
        work_description: payload.workDescription || '',
        remarks: payload.remarks || '',
      };

      const { data, error } = await supabase.from('teacher_reports').insert(row).select().single();
      if (error) return { ok: false, error: error.message };
      const mapped = mapReportRow(data);
      setTeacherReports((prev) => [mapped, ...prev]);
      await logActivity({
        type: 'report_submitted',
        title: 'Teacher daily report submitted',
        description: `${mapped.teacherName} (${mapped.department}) logged ${completed.length} done, ${pending.length} pending`,
        department: mapped.department,
        date: mapped.reportDate,
        meta: { reportId: mapped.id },
      });
      showToast(`Submitted daily work report for ${mapped.teacherName}.`);
      return { ok: true, report: mapped };
    },
    [currentUser, teachers, logActivity, showToast]
  );

  const deleteTeacherReport = useCallback(
    async (id) => {
      if (!supabase) return;
      const { error } = await supabase.from('teacher_reports').delete().eq('id', id);
      if (error) {
        showToast(error.message, 'error');
        return;
      }
      setTeacherReports((prev) => prev.filter((r) => r.id !== id));
      showToast('Deleted teacher daily report.');
    },
    [showToast]
  );

  // Attendance batch upsert
  const saveAttendanceBatch = useCallback(
    async (date, statusMap) => {
      if (!supabase || !currentUser?.userId) return { ok: false, error: 'Please sign in first.' };
      const ids = Object.keys(statusMap || {});
      if (ids.length === 0) return { ok: true };

      const upsertRows = ids.map((sid) => ({
        attendance_date: date,
        student_id: sid,
        status: statusMap[sid],
        subject: '',
        marked_by: currentUser.userId,
      }));

      const { error } = await supabase
        .from('attendance')
        .upsert(upsertRows, { onConflict: 'attendance_date,student_id,subject' });

      if (error) {
        showToast(error.message, 'error');
        return { ok: false, error: error.message };
      }

      setAttendance((prev) => ({
        ...prev,
        [date]: { ...(prev[date] || {}), ...statusMap },
      }));

      let present = 0;
      let absent = 0;
      let late = 0;
      const involvedDepts = new Set();
      ids.forEach((sid) => {
        const st = statusMap[sid];
        if (st === 'Present') present += 1;
        else if (st === 'Late') late += 1;
        else if (st === 'Absent') absent += 1;
        const found = students.find((s) => s.id === sid);
        if (found?.department) involvedDepts.add(found.department);
      });
      const deptLabel = involvedDepts.size === 1 ? Array.from(involvedDepts)[0] : '';

      await logActivity({
        type: 'attendance_marked',
        title: 'Attendance marked',
        description: `${date}: ${present + late} present${late > 0 ? ` (${late} late)` : ''}, ${absent} absent${deptLabel ? ` · ${deptLabel}` : ''}`,
        department: deptLabel,
        date,
        meta: { count: ids.length, present: present + late, absent, late },
      });
      showToast(`Saved attendance records for ${date}.`);
      return { ok: true };
    },
    [currentUser, students, logActivity, showToast]
  );

  const getStudentAttendanceStats = useCallback(
    (studentId, startDate = null, endDate = null) =>
      computeStudentAttendance(studentId, attendance, startDate, endDate),
    [attendance]
  );

  const getDepartmentByIdOrCode = useCallback(
    (identifier) => {
      if (!identifier) return null;
      const lower = identifier.toLowerCase();
      return (
        departments.find((d) => d.id.toLowerCase() === lower || d.code.toLowerCase() === lower) ||
        null
      );
    },
    [departments]
  );

  const value = {
    college,
    adminAccount,
    hasAdmin,
    publicCampusStats,
    isSupabaseConnected: isSupabaseConfigured,
    departments,
    teachers,
    students,
    attendance,
    teacherReports,
    activities,
    authReady,
    isLoading,
    dataError,
    lastSyncedAt,
    refreshData,
    clearDataError,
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
