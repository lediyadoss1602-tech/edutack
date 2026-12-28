import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LogOut,
  Plus,
  Eye,
  Pencil,
  Trash2,
  Printer,
  ClipboardList,
  CalendarCheck,
  GraduationCap,
  BookOpen,
  Search,
  Send,
  UserCheck,
  UserX,
  AlertTriangle,
} from 'lucide-react';
import { CollegeCrest } from '../../components/CollegeCrest.jsx';
import { CircularProgress } from '../../components/dashboard/CircularProgress.jsx';
import { useEduTrack } from '../../context/EduTrackContext.jsx';
import {
  TeacherReportFormModal,
  TeacherReportViewModal,
} from '../../components/TeacherReportModals.jsx';
import {
  StudentViewModal,
  StudentFormModal,
} from '../../components/StudentModals.jsx';
import { StudentCredentialsModal } from '../../components/StudentCredentialsModal.jsx';
import { StudentMarksModal } from '../../components/StudentMarksModal.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { PrintHeader, PrintSignatures } from '../../components/PrintHeader.jsx';
import {
  dedupeStudents,
  formatReadableDate,
  getTodayISO,
  getYearLabel,
  triggerScopedPrint,
} from '../../utils/dateUtils.js';

export function TeacherPortalPage() {
  const {
    currentUser,
    logout,
    teachers,
    students,
    attendance,
    teacherReports,
    saveAttendanceBatch,
    deleteStudent,
    getStudentAttendanceStats,
    getDepartmentByIdOrCode,
  } = useEduTrack();
  const navigate = useNavigate();

  const teacher = useMemo(
    () =>
      teachers.find((t) => t.id === currentUser?.id) ||
      teachers.find((t) => t.teacherId === currentUser?.teacherId) ||
      teachers[0],
    [teachers, currentUser]
  );

  const dept = getDepartmentByIdOrCode(teacher?.department);

  const [activeTab, setActiveTab] = useState('students'); // 'students' | 'attendance' | 'marks' | 'reports'

  // Filters (shared year/section controls for neat per-class printing)
  const [searchQuery, setSearchQuery] = useState('');
  const [yearFilter, setYearFilter] = useState('ALL');
  const [sectionFilter, setSectionFilter] = useState('ALL');

  // Modals
  const [submitReportOpen, setSubmitReportOpen] = useState(false);
  const [viewReport, setViewReport] = useState(null);

  const [addStudentOpen, setAddStudentOpen] = useState(false);
  const [editStudent, setEditStudent] = useState(null);
  const [viewStudent, setViewStudent] = useState(null);
  const [deleteStudentTarget, setDeleteStudentTarget] = useState(null);
  const [marksStudent, setMarksStudent] = useState(null);
  const [inviteStudent, setInviteStudent] = useState(null);
  const [inviteIsNew, setInviteIsNew] = useState(false);

  // Attendance editing state
  const [attDate, setAttDate] = useState(getTodayISO());
  const [draftStatuses, setDraftStatuses] = useState({});

  const deptStudents = useMemo(
    () =>
      dedupeStudents(students)
        .filter((s) => s.department === teacher?.department)
        .sort((a, b) => {
          if (a.year !== b.year) return a.year - b.year;
          if (a.section !== b.section) return a.section.localeCompare(b.section);
          return a.registerNumber.localeCompare(b.registerNumber);
        }),
    [students, teacher]
  );

  const todayISO = getTodayISO();

  const teacherMetrics = useMemo(() => {
    const todayMap = attendance[todayISO] || {};
    let present = 0;
    let absent = 0;
    let late = 0;
    let lowAttendance = 0;
    let missingMarks = 0;

    deptStudents.forEach((s) => {
      const st = todayMap[s.id];
      if (st === 'Present') present += 1;
      else if (st === 'Late') {
        late += 1;
        present += 1;
      } else if (st === 'Absent') absent += 1;

      const stats = getStudentAttendanceStats(s.id);
      if (stats.totalWorkingDays > 0 && stats.percentage < 75) lowAttendance += 1;
      if (!Array.isArray(s.marks) || s.marks.length === 0) missingMarks += 1;
    });

    const recorded = present + absent;
    const rate = recorded > 0 ? Math.round((present / recorded) * 1000) / 10 : 0;

    return {
      total: deptStudents.length,
      present,
      absent,
      late,
      recorded,
      rate,
      lowAttendance,
      missingMarks,
      pendingTotal: lowAttendance + missingMarks,
    };
  }, [deptStudents, attendance, todayISO, getStudentAttendanceStats]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return deptStudents.filter((s) => {
      if (yearFilter !== 'ALL' && String(s.year) !== yearFilter) return false;
      if (sectionFilter !== 'ALL' && s.section !== sectionFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.registerNumber.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
      );
    });
  }, [deptStudents, searchQuery, yearFilter, sectionFilter]);

  const myReports = useMemo(
    () =>
      teacherReports
        .filter((r) => r.teacherId === teacher?.teacherId)
        .sort((a, b) => (a.reportDate < b.reportDate ? 1 : -1)),
    [teacherReports, teacher]
  );

  useEffect(() => {
    const map = attendance[attDate] || {};
    const draft = {};
    deptStudents.forEach((s) => {
      draft[s.id] = map[s.id] || 'Present';
    });
    setDraftStatuses(draft);
  }, [attDate, attendance, deptStudents]);

  const handleSaveAttendance = () => {
    const subset = {};
    filteredStudents.forEach((s) => {
      subset[s.id] = draftStatuses[s.id] || 'Present';
    });
    saveAttendanceBatch(attDate, subset);
  };

  const handleMarkAllFiltered = (status) => {
    setDraftStatuses((prev) => {
      const next = { ...prev };
      filteredStudents.forEach((s) => {
        next[s.id] = status;
      });
      return next;
    });
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (!teacher) return null;

  const yearLabel = yearFilter === 'ALL' ? 'All Years' : getYearLabel(yearFilter);
  const sectionLabel = sectionFilter === 'ALL' ? 'All Sections' : `Section ${sectionFilter}`;
  const fullDeptName = dept ? `${dept.name} (${dept.code})` : teacher.department;

  const renderYearSectionBar = (showSearch = true) => (
    <div className="no-print surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
      {showSearch && (
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, register no, or email..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pr-3 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#23466E] focus:bg-white focus:outline-none"
          />
        </div>
      )}
      <select
        value={yearFilter}
        onChange={(e) => setYearFilter(e.target.value)}
        aria-label="Filter by year"
        className="rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-800 transition-colors focus:border-[#23466E] focus:bg-white focus:outline-none sm:w-40"
      >
        <option value="ALL">All Years</option>
        <option value="1">I Year</option>
        <option value="2">II Year</option>
        <option value="3">III Year</option>
        <option value="4">IV Year</option>
      </select>
      <select
        value={sectionFilter}
        onChange={(e) => setSectionFilter(e.target.value)}
        aria-label="Filter by section"
        className="rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-800 transition-colors focus:border-[#23466E] focus:bg-white focus:outline-none sm:w-40"
      >
        <option value="ALL">All Sections</option>
        <option value="A">Section A</option>
        <option value="B">Section B</option>
        <option value="C">Section C</option>
      </select>
    </div>
  );

  const teacherInitials =
    (teacher.name || 'F')
      .replace(/\b(dr|prof|mr|mrs|ms|shri)\.?\s*/gi, '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('') || 'F';

  return (
    <div className="app-shell min-h-screen bg-[#F3F6FA]">
      {/* Top Bar */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200/75 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <CollegeCrest className="h-8 w-8" variant="light" />
            <div>
              <div className="font-display text-base font-bold text-[#0F2137] leading-tight">
                EduTrack
              </div>
              <div className="text-[11px] text-slate-500">
                Faculty Portal · {teacher.department}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <div className="text-sm font-semibold text-[#0F2137]">
                {teacher.name}
              </div>
              <div className="font-mono text-[11px] text-slate-500">
                {teacher.teacherId}
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-7 sm:px-6">
        {/* Unified Navy Faculty Welcome Hero */}
        <section className="no-print hero-navy rounded-2xl p-6 text-white sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4 sm:items-center sm:gap-5">
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 font-display text-lg font-bold text-[#F0D5A0] sm:h-16 sm:w-16 sm:text-xl"
                aria-hidden="true"
              >
                {teacherInitials}
              </div>
              <div>
                <div className="text-xs font-medium text-[#E8CFA0]">
                  {fullDeptName} · {teacher.teacherId}
                </div>
                <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-[28px]">
                  {teacher.name}
                </h1>
                <p className="mt-1 text-sm text-slate-300">
                  {teacher.designation}
                  {teacher.subject ? ` · ${teacher.subject}` : ''}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setSubmitReportOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/15 whitespace-nowrap"
              >
                <ClipboardList className="h-4 w-4" />
                Daily Report
              </button>
              <button
                type="button"
                onClick={() => setAddStudentOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#D8A84E] px-5 py-2.5 text-sm font-semibold text-[#0B192C] transition-colors hover:bg-[#E4B862] whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                Add Student
              </button>
            </div>
          </div>
        </section>

        {/* Smart Overview Cards for Teacher */}
        <section
          aria-label="Department quick overview"
          className="no-print grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
        >
          <button
            type="button"
            onClick={() => setActiveTab('students')}
            className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-gradient-to-br from-[#F4F7FB] to-white p-4 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div>
              <div className="text-xs font-medium text-slate-500">My Students</div>
              <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#0F2137]">
                {teacherMetrics.total}
              </div>
              <div className="text-[11px] text-slate-400">{teacher.department} dept</div>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F2137] text-[#F0D5A0]">
              <GraduationCap className="h-5 w-5" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('attendance')}
            className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-[#ECFDF5] to-white p-4 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div>
              <div className="text-xs font-medium text-[#15803D]">Present Today</div>
              <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#15803D]">
                {teacherMetrics.present}
              </div>
              <div className="text-[11px] text-emerald-700/70">
                {teacherMetrics.late > 0 ? `Incl. ${teacherMetrics.late} late` : formatReadableDate(todayISO)}
              </div>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#15803D] text-white">
              <UserCheck className="h-5 w-5" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('attendance')}
            className="flex items-center justify-between gap-3 rounded-2xl border border-red-200/80 bg-gradient-to-br from-[#FEF2F2] to-white p-4 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div>
              <div className="text-xs font-medium text-[#B91C1C]">Absent Today</div>
              <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#B91C1C]">
                {teacherMetrics.absent}
              </div>
              <div className="text-[11px] text-red-700/70">
                {teacherMetrics.recorded === 0 ? 'Not marked yet' : 'Recorded today'}
              </div>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#B91C1C] text-white">
              <UserX className="h-5 w-5" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('marks')}
            className="flex items-center justify-between gap-3 rounded-2xl border border-amber-200/80 bg-gradient-to-br from-[#FFFBEB] to-white p-4 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div>
              <div className="text-xs font-medium text-[#9A6E1F]">Pending Items</div>
              <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#9A6E1F]">
                {teacherMetrics.pendingTotal}
              </div>
              <div className="text-[11px] text-amber-800/75">
                {teacherMetrics.missingMarks} marks · {teacherMetrics.lowAttendance} &lt;75%
              </div>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D0A049] text-[#0B192C]">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </button>

          <div className="flex items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs">
            <CircularProgress
              percentage={teacherMetrics.rate}
              hasData={teacherMetrics.recorded > 0}
              size={84}
              strokeWidth={8}
              label="Today"
            />
          </div>
        </section>

        {/* Segmented Navigation Tabs */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap rounded-lg border border-slate-200 bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('students')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === 'students'
                  ? 'bg-white text-[#0F2137] shadow-sm'
                  : 'text-slate-600 hover:text-[#0F2137]'
              }`}
            >
              <GraduationCap className="h-4 w-4" />
              Students ({deptStudents.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('attendance')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === 'attendance'
                  ? 'bg-white text-[#0F2137] shadow-sm'
                  : 'text-slate-600 hover:text-[#0F2137]'
              }`}
            >
              <CalendarCheck className="h-4 w-4" />
              Edit Attendance
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('marks')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === 'marks'
                  ? 'bg-white text-[#0F2137] shadow-sm'
                  : 'text-slate-600 hover:text-[#0F2137]'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              Edit Marks
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reports')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === 'reports'
                  ? 'bg-white text-[#0F2137] shadow-sm'
                  : 'text-slate-600 hover:text-[#0F2137]'
              }`}
            >
              <ClipboardList className="h-4 w-4" />
              Daily Reports ({myReports.length})
            </button>
          </div>
        </div>

        {/* STUDENTS TAB (Add, Edit, Filter & Print by Year and Section) */}
        {activeTab === 'students' && (
          <div className="space-y-4">
            {renderYearSectionBar(true)}

            <div className="no-print flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm text-slate-600">
                Showing <span className="font-mono font-semibold text-[#0F2137] tabular-nums">{filteredStudents.length}</span> student{filteredStudents.length === 1 ? '' : 's'}
                <span className="mx-2 text-slate-300">·</span>
                {yearLabel}
                <span className="mx-1.5 text-slate-300">·</span>
                {sectionLabel}
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => triggerScopedPrint(false)}
                  disabled={filteredStudents.length === 0}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-xs hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
                >
                  <Printer className="h-4 w-4" />
                  Print {yearLabel} · {sectionLabel}
                </button>
              </div>
            </div>

            <PrintHeader
              title="Student List (Year & Section Wise)"
              departmentName={fullDeptName}
              metaItems={[
                { label: 'Year', value: yearLabel },
                { label: 'Section', value: sectionLabel },
                { label: 'Students', value: filteredStudents.length },
              ]}
            />

            <div className="print-surface surface-card overflow-hidden">
              <div className="table-scroll overflow-x-auto">
                <table className="print-table w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                      <th className="px-4 py-3 text-center">S.No</th>
                      <th className="px-4 py-3">Reg. No</th>
                      <th className="px-4 py-3">Student Name</th>
                      <th className="px-4 py-3">Year</th>
                      <th className="px-4 py-3">Section</th>
                      <th className="px-4 py-3">Email ID</th>
                      <th className="px-4 py-3">Phone</th>
                      <th className="px-4 py-3 text-right">Attendance %</th>
                      <th className="no-print px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="px-6 py-14 text-center">
                          <GraduationCap className="mx-auto h-9 w-9 text-slate-300" />
                          <div className="mt-3 text-sm font-semibold text-[#0F2137]">
                            {deptStudents.length === 0
                              ? `No students added in ${teacher.department} yet`
                              : 'No students match this Year and Section'}
                          </div>
                          <p className="mt-1 text-xs text-slate-500">
                            {deptStudents.length === 0
                              ? 'Add your first student to begin managing attendance and marks.'
                              : 'Change the Year or Section filter above, or add a new student.'}
                          </p>
                          <button
                            type="button"
                            onClick={() => setAddStudentOpen(true)}
                            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#0F2137] px-4 py-2 text-sm font-medium text-white hover:bg-[#183251]"
                          >
                            <Plus className="h-4 w-4" />
                            Add Student
                          </button>
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((s, idx) => {
                        const stats = getStudentAttendanceStats(s.id);
                        return (
                          <tr key={s.id} className="transition-colors hover:bg-slate-50/80">
                            <td className="px-4 py-3 text-center font-mono text-xs text-slate-500 tabular-nums">
                              {idx + 1}
                            </td>
                            <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0F2137] whitespace-nowrap">
                              {s.registerNumber}
                            </td>
                            <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">
                              {s.name}
                            </td>
                            <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                              {getYearLabel(s.year)}
                            </td>
                            <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                              {s.section}
                            </td>
                            <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                              {s.email}
                            </td>
                            <td className="px-4 py-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                              {s.phone || '—'}
                            </td>
                            <td
                              className={`px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                                stats.totalWorkingDays === 0
                                  ? 'text-slate-400'
                                  : stats.percentage >= 75
                                  ? 'text-[#15803D]'
                                  : stats.percentage >= 65
                                  ? 'text-[#B45309]'
                                  : 'text-[#B91C1C]'
                              }`}
                            >
                              {stats.totalWorkingDays === 0 ? '—' : `${stats.percentage.toFixed(1)}%`}
                            </td>
                            <td className="no-print px-4 py-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setInviteIsNew(false);
                                    setInviteStudent(s);
                                  }}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50/70 text-[#15803D] hover:border-emerald-400 hover:bg-emerald-100"
                                  title="Send login credentials"
                                  aria-label={`Send login details to ${s.name}`}
                                >
                                  <Send className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setViewStudent(s)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-[#23466E] hover:bg-slate-100 hover:text-[#0F2137]"
                                  title="View student profile"
                                  aria-label={`View ${s.name}`}
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setMarksStudent(s)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-[#23466E] hover:bg-slate-100 hover:text-[#0F2137]"
                                  title="Edit marks"
                                  aria-label={`Edit marks for ${s.name}`}
                                >
                                  <BookOpen className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditStudent(s)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-[#23466E] hover:bg-slate-100 hover:text-[#0F2137]"
                                  title="Edit student"
                                  aria-label={`Edit ${s.name}`}
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteStudentTarget(s)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-red-300 hover:bg-red-50 hover:text-[#B91C1C]"
                                  title="Delete student"
                                  aria-label={`Delete ${s.name}`}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <PrintSignatures leftLabel="Class Advisor" rightLabel="Head of Department (HOD)" />
          </div>
        )}

        {/* ATTENDANCE TAB (Mark & Edit Attendance by Year, Section, Date + Print) */}
        {activeTab === 'attendance' && (
          <div className="space-y-4">
            {renderYearSectionBar(false)}

            <PrintHeader
              title="Attendance Register Sheet"
              departmentName={fullDeptName}
              metaItems={[
                { label: 'Date', value: formatReadableDate(attDate) },
                { label: 'Year', value: yearLabel },
                { label: 'Section', value: sectionLabel },
                { label: 'Students', value: filteredStudents.length },
              ]}
            />

            <div className="print-surface surface-card overflow-hidden">
              <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/70 px-5 py-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-sm font-semibold text-[#0F2137]">
                    Attendance Date:
                  </span>
                  <input
                    type="date"
                    value={attDate}
                    onChange={(e) => setAttDate(e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm"
                  />
                  {filteredStudents.length > 0 && (
                    <button
                      type="button"
                      onClick={() => handleMarkAllFiltered('Present')}
                      className="text-xs font-semibold text-[#15803D] hover:underline"
                    >
                      Mark All Present
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => triggerScopedPrint(false)}
                    disabled={filteredStudents.length === 0}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Printer className="h-4 w-4" />
                    Print
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveAttendance}
                    disabled={filteredStudents.length === 0}
                    className="rounded-lg bg-[#0F2137] px-4 py-2 text-sm font-medium text-white hover:bg-[#183251] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Save Attendance
                  </button>
                </div>
              </div>

              {filteredStudents.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <CalendarCheck className="mx-auto h-9 w-9 text-slate-300" />
                  <div className="mt-3 text-sm font-semibold text-[#0F2137]">
                    No students to mark attendance
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Add students in the Students tab or change the Year/Section filter.
                  </p>
                </div>
              ) : (
                <>
                  {/* Interactive Editor for Screen */}
                  <div className="no-print divide-y divide-slate-100">
                    {filteredStudents.map((s) => {
                      const current = draftStatuses[s.id] || 'Present';
                      return (
                        <div
                          key={s.id}
                          className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                        >
                          <div>
                            <div className="font-semibold text-sm text-slate-900">
                              {s.name}
                            </div>
                            <div className="font-mono text-xs text-slate-500">
                              {s.registerNumber} · {getYearLabel(s.year)} – {s.section}
                            </div>
                          </div>
                          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
                            {['Present', 'Absent', 'Late'].map((st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() =>
                                  setDraftStatuses((prev) => ({
                                    ...prev,
                                    [s.id]: st,
                                  }))
                                }
                                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                  current === st
                                    ? st === 'Present'
                                      ? 'bg-[#15803D] text-white'
                                      : st === 'Absent'
                                      ? 'bg-[#B91C1C] text-white'
                                      : 'bg-[#B45309] text-white'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Clean Tabular View for Print */}
                  <table className="print-only print-table w-full text-left text-sm">
                    <thead>
                      <tr>
                        <th>S.No</th>
                        <th>Register No</th>
                        <th>Student Name</th>
                        <th>Year</th>
                        <th>Section</th>
                        <th>Status ({formatReadableDate(attDate)})</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents.map((s, idx) => (
                        <tr key={`att-print-${s.id}`}>
                          <td className="font-mono">{idx + 1}</td>
                          <td className="font-mono">{s.registerNumber}</td>
                          <td>{s.name}</td>
                          <td>{getYearLabel(s.year)}</td>
                          <td>{s.section}</td>
                          <td>{draftStatuses[s.id] || attendance[attDate]?.[s.id] || 'Present'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}
            </div>

            <PrintSignatures leftLabel="Class Advisor" rightLabel="Head of Department (HOD)" />
          </div>
        )}

        {/* MARKS TAB (Edit Marks per Student & Print Marks Sheet by Year/Section) */}
        {activeTab === 'marks' && (
          <div className="space-y-4">
            {renderYearSectionBar(true)}

            <div className="no-print flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm text-slate-600">
                Manage internal &amp; external marks for <strong className="text-[#0F2137]">{yearLabel} · {sectionLabel}</strong>
              </div>
              <button
                type="button"
                onClick={() => triggerScopedPrint(false)}
                disabled={filteredStudents.length === 0}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Printer className="h-4 w-4" />
                Print Marks Summary
              </button>
            </div>

            <PrintHeader
              title="Student Marks Summary Sheet"
              departmentName={fullDeptName}
              metaItems={[
                { label: 'Year', value: yearLabel },
                { label: 'Section', value: sectionLabel },
                { label: 'Students', value: filteredStudents.length },
              ]}
            />

            <div className="print-surface surface-card overflow-hidden">
              <div className="table-scroll overflow-x-auto">
                <table className="print-table w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                      <th className="px-4 py-3 text-center">S.No</th>
                      <th className="px-4 py-3">Reg. No</th>
                      <th className="px-4 py-3">Student Name</th>
                      <th className="px-4 py-3">Year / Sec</th>
                      <th className="px-4 py-3 text-right">Subjects</th>
                      <th className="px-4 py-3 text-right">Total Marks</th>
                      <th className="px-4 py-3 text-right">Average %</th>
                      <th className="no-print px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-6 py-14 text-center text-sm text-slate-500">
                          No students found for the selected Year and Section.
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((s, idx) => {
                        const marks = s.marks || [];
                        const totalMarks = marks.reduce((sum, m) => sum + (Number(m.total) || 0), 0);
                        const avg =
                          marks.length > 0
                            ? Math.round((totalMarks / marks.length) * 10) / 10
                            : 0;
                        return (
                          <tr key={s.id} className="hover:bg-slate-50/80">
                            <td className="px-4 py-3 text-center font-mono text-xs text-slate-500 tabular-nums">
                              {idx + 1}
                            </td>
                            <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0F2137] whitespace-nowrap">
                              {s.registerNumber}
                            </td>
                            <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">
                              {s.name}
                            </td>
                            <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                              {getYearLabel(s.year)} · {s.section}
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-xs text-slate-700 tabular-nums">
                              {marks.length}
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-[#0F2137] tabular-nums">
                              {marks.length > 0 ? totalMarks : '—'}
                            </td>
                            <td
                              className={`px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums ${
                                marks.length === 0
                                  ? 'text-slate-400'
                                  : avg >= 75
                                  ? 'text-[#15803D]'
                                  : avg >= 50
                                  ? 'text-[#B45309]'
                                  : 'text-[#B91C1C]'
                              }`}
                            >
                              {marks.length > 0 ? `${avg.toFixed(1)}%` : '—'}
                            </td>
                            <td className="no-print px-4 py-3 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setMarksStudent(s)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#0F2137] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2137] hover:bg-slate-50"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                Edit Marks
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <PrintSignatures leftLabel="Class Advisor" rightLabel="Head of Department (HOD)" />
          </div>
        )}

        {/* REPORTS TAB */}
        {activeTab === 'reports' && (
          <div className="surface-card overflow-hidden">
            <div className="table-scroll overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3 text-right">Assigned</th>
                    <th className="px-4 py-3 text-right">Completed</th>
                    <th className="px-4 py-3 text-right">Pending</th>
                    <th className="px-4 py-3">Work Description</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myReports.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-sm text-slate-500">
                        You have not submitted any daily work reports yet.
                      </td>
                    </tr>
                  ) : (
                    myReports.map((rep) => (
                      <tr key={rep.id} className="hover:bg-slate-50/80">
                        <td className="px-4 py-3 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                          {formatReadableDate(rep.reportDate)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                          {rep.tasksAssigned}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-[#15803D] tabular-nums">
                          {rep.tasksCompleted.length}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-[#B45309] tabular-nums">
                          {rep.pendingTasks.length}
                        </td>
                        <td className="px-4 py-3 text-slate-700 max-w-md truncate">
                          {rep.workDescription}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewReport(rep)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                              aria-label="View report"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setViewReport(rep);
                                setTimeout(() => triggerScopedPrint(true), 120);
                              }}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                              aria-label="Print report"
                            >
                              <Printer className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      <TeacherReportFormModal
        open={submitReportOpen}
        onClose={() => setSubmitReportOpen(false)}
        lockedTeacher={teacher}
      />

      <TeacherReportViewModal
        report={viewReport}
        open={Boolean(viewReport)}
        onClose={() => setViewReport(null)}
      />

      <StudentViewModal
        student={viewStudent}
        open={Boolean(viewStudent)}
        onClose={() => setViewStudent(null)}
        onEdit={(s) => setEditStudent(s)}
        onSendCredentials={(s) => {
          setInviteIsNew(false);
          setInviteStudent(s);
        }}
      />

      <StudentFormModal
        open={addStudentOpen || Boolean(editStudent)}
        onClose={() => {
          setAddStudentOpen(false);
          setEditStudent(null);
        }}
        student={editStudent}
        defaultDepartment={teacher.department}
        lockDepartment={teacher.department}
        onCreated={(newStudent) => {
          setInviteIsNew(true);
          setInviteStudent(newStudent);
        }}
      />

      <StudentCredentialsModal
        student={inviteStudent}
        open={Boolean(inviteStudent)}
        isNewlyCreated={inviteIsNew}
        teacherName={teacher.name}
        onClose={() => {
          setInviteStudent(null);
          setInviteIsNew(false);
        }}
      />

      <StudentMarksModal
        student={marksStudent}
        open={Boolean(marksStudent)}
        onClose={() => setMarksStudent(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteStudentTarget)}
        onClose={() => setDeleteStudentTarget(null)}
        onConfirm={() => {
          if (deleteStudentTarget) deleteStudent(deleteStudentTarget.id);
        }}
        title="Delete Student Record"
        message={
          deleteStudentTarget
            ? `Delete ${deleteStudentTarget.name} (${deleteStudentTarget.registerNumber})?`
            : ''
        }
        warningNote="All attendance and marks records for this student will be removed."
      />
    </div>
  );
}
