import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Users,
  UserCheck,
  UserX,
  ClipboardList,
  ArrowRight,
  Eye,
  Printer,
  Mail,
  Plus,
  UserPlus,
  CalendarCheck,
  BookOpen,
  FileBarChart2,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Filter,
  RotateCcw,
  RefreshCw,
  Activity,
  Pencil,
  Calendar,
  AlertCircle,
  Loader2,
  X,
} from 'lucide-react';
import { useEduTrack } from '../../context/EduTrackContext.jsx';
import {
  getTodayISO,
  formatReadableDate,
  formatRelativeTime,
  triggerScopedPrint,
  dedupeStudents,
  computeStudentAttendance,
  getWorkingDaysEndingAt,
  getYearLabel,
} from '../../utils/dateUtils.js';
import { CircularProgress } from '../../components/dashboard/CircularProgress.jsx';
import { AttendanceCharts } from '../../components/dashboard/AttendanceCharts.jsx';
import { QuickAttendanceModal } from '../../components/dashboard/QuickAttendanceModal.jsx';
import { QuickMarksModal } from '../../components/dashboard/QuickMarksModal.jsx';
import { TeacherReportViewModal } from '../../components/TeacherReportModals.jsx';
import { TeacherFormModal } from '../../components/TeacherModals.jsx';
import { TeacherCredentialsModal } from '../../components/TeacherCredentialsModal.jsx';
import { StudentFormModal, StudentViewModal } from '../../components/StudentModals.jsx';
import { StudentCredentialsModal } from '../../components/StudentCredentialsModal.jsx';
import { StudentMarksModal } from '../../components/StudentMarksModal.jsx';

const TASK_STATUS_STYLES = {
  Urgent: 'bg-red-50 text-[#B91C1C] border-red-200',
  Pending: 'bg-amber-50 text-[#9A6E1F] border-amber-200',
  Completed: 'bg-emerald-50 text-[#15803D] border-emerald-200',
};

const ACTIVITY_META = {
  student_added: {
    icon: UserPlus,
    wrap: 'bg-[#0F2137]/10 text-[#0F2137]',
    label: 'Enrollment',
  },
  student_updated: {
    icon: Pencil,
    wrap: 'bg-sky-50 text-[#1D4E89]',
    label: 'Update',
  },
  attendance_marked: {
    icon: CalendarCheck,
    wrap: 'bg-emerald-50 text-[#15803D]',
    label: 'Attendance',
  },
  marks_entered: {
    icon: BookOpen,
    wrap: 'bg-[#F7EFE0] text-[#9A6E1F]',
    label: 'Marks',
  },
  report_submitted: {
    icon: ClipboardList,
    wrap: 'bg-indigo-50 text-[#3730A3]',
    label: 'Report',
  },
  teacher_added: {
    icon: Users,
    wrap: 'bg-amber-50 text-[#9A6E1F]',
    label: 'Faculty',
  },
};

export function AdminDashboardPage() {
  const {
    college,
    currentUser,
    adminAccount,
    departments,
    students,
    teachers,
    attendance,
    teacherReports,
    activities,
    isLoading,
    dataError,
    refreshData,
    clearDataError,
  } = useEduTrack();

  const todayISO = getTodayISO();

  // Dashboard Filters
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [yearFilter, setYearFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState(todayISO);
  const [taskStatusFilter, setTaskStatusFilter] = useState('ALL');

  // Modals
  const [viewReport, setViewReport] = useState(null);
  const [addTeacherOpen, setAddTeacherOpen] = useState(false);
  const [inviteTeacher, setInviteTeacher] = useState(null);

  const [addStudentOpen, setAddStudentOpen] = useState(false);
  const [inviteStudent, setInviteStudent] = useState(null);
  const [viewStudent, setViewStudent] = useState(null);

  const [quickAttendanceOpen, setQuickAttendanceOpen] = useState(false);
  const [quickMarksOpen, setQuickMarksOpen] = useState(false);
  const [marksStudent, setMarksStudent] = useState(null);

  const adminName = currentUser?.name || adminAccount?.name || 'Administrator';
  const adminEmail = currentUser?.email || adminAccount?.email || '';
  const adminInitials =
    adminName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('') || 'A';

  const isTodaySelected = dateFilter === todayISO;
  const dateDisplayLabel = isTodaySelected
    ? "Today's"
    : `${formatReadableDate(dateFilter)}`;

  const hasActiveFilters =
    deptFilter !== 'ALL' || yearFilter !== 'ALL' || dateFilter !== todayISO;

  const handleResetFilters = () => {
    setDeptFilter('ALL');
    setYearFilter('ALL');
    setDateFilter(todayISO);
  };

  // Deduplicated student list to prevent duplicate counting
  const uniqueStudents = useMemo(() => dedupeStudents(students), [students]);

  const filteredStudents = useMemo(() => {
    return uniqueStudents.filter((s) => {
      if (deptFilter !== 'ALL' && s.department !== deptFilter) return false;
      if (yearFilter !== 'ALL' && String(s.year) !== yearFilter) return false;
      return true;
    });
  }, [uniqueStudents, deptFilter, yearFilter]);

  const filteredTeachers = useMemo(() => {
    return teachers.filter((t) =>
      deptFilter === 'ALL' ? true : t.department === deptFilter
    );
  }, [teachers, deptFilter]);

  const filteredReports = useMemo(() => {
    return teacherReports.filter((r) =>
      deptFilter === 'ALL' ? true : r.department === deptFilter
    );
  }, [teacherReports, deptFilter]);

  // Selected-date Attendance Summary & Metrics
  const attendanceSummary = useMemo(() => {
    const dayMap = attendance[dateFilter] || {};
    let presentOnly = 0;
    let late = 0;
    let absent = 0;
    let notMarked = 0;

    filteredStudents.forEach((student) => {
      const status = dayMap[student.id];
      if (status === 'Present') {
        presentOnly += 1;
      } else if (status === 'Late') {
        late += 1;
      } else if (status === 'Absent') {
        absent += 1;
      } else {
        notMarked += 1;
      }
    });

    const presentTotal = presentOnly + late;
    const recorded = presentTotal + absent;
    const percentage =
      recorded > 0 ? Math.round((presentTotal / recorded) * 1000) / 10 : 0;

    return {
      totalStudents: filteredStudents.length,
      presentOnly,
      presentTotal,
      absent,
      late,
      notMarked,
      recorded,
      percentage,
    };
  }, [filteredStudents, attendance, dateFilter]);

  // Weekly Attendance Chart Series (7 working days ending at selected date)
  const weeklySeries = useMemo(() => {
    const days = getWorkingDaysEndingAt(dateFilter, 7);
    return days.map((date) => {
      const dayMap = attendance[date] || {};
      let present = 0;
      let absent = 0;
      let late = 0;
      filteredStudents.forEach((s) => {
        const st = dayMap[s.id];
        if (st === 'Present') present += 1;
        else if (st === 'Late') {
          late += 1;
          present += 1;
        } else if (st === 'Absent') absent += 1;
      });
      const recorded = present + absent;
      const percentage =
        recorded > 0 ? Math.round((present / recorded) * 1000) / 10 : 0;
      return { date, present, absent, late, recorded, percentage };
    });
  }, [dateFilter, attendance, filteredStudents]);

  // Real Pending Tasks Calculation
  const pendingTasks = useMemo(() => {
    const tasks = [];

    // 1. Students with attendance below 75% (up to selected date)
    const lowAttendanceStudents = [];
    filteredStudents.forEach((s) => {
      const stats = computeStudentAttendance(s.id, attendance, null, dateFilter);
      if (stats.totalWorkingDays > 0 && stats.percentage < 75) {
        lowAttendanceStudents.push({ student: s, stats });
        tasks.push({
          id: `low-att-${s.id}`,
          category: 'Low Attendance',
          status: stats.percentage < 65 ? 'Urgent' : 'Pending',
          title: `${s.name} (${stats.percentage.toFixed(1)}%)`,
          subtitle: `${s.registerNumber} · ${s.department} · ${getYearLabel(s.year)} (${stats.presentDays}/${stats.totalWorkingDays} days)`,
          actionLabel: 'View Profile',
          onAction: () => setViewStudent(s),
        });
      }
    });

    // 2. Marks not yet entered
    const missingMarksStudents = [];
    filteredStudents.forEach((s) => {
      if (!Array.isArray(s.marks) || s.marks.length === 0) {
        missingMarksStudents.push(s);
        tasks.push({
          id: `no-marks-${s.id}`,
          category: 'Marks Entry',
          status: 'Pending',
          title: `Marks pending: ${s.name}`,
          subtitle: `${s.registerNumber} · ${s.department} · ${getYearLabel(s.year)} – ${s.section}`,
          actionLabel: 'Enter Marks',
          onAction: () => setMarksStudent(s),
        });
      }
    });

    // 3. Incomplete teacher daily reports (explicit pending tasks in reports)
    filteredReports.forEach((rep) => {
      const pendingItems = (rep.pendingTasks || []).filter((item) => item && item.trim());
      if (pendingItems.length > 0) {
        tasks.push({
          id: `rep-pending-${rep.id}`,
          category: 'Teacher Report',
          status: pendingItems.length >= 3 ? 'Urgent' : 'Pending',
          title: `${rep.teacherName}: ${pendingItems.length} pending item${pendingItems.length === 1 ? '' : 's'}`,
          subtitle: `${rep.department} · ${formatReadableDate(rep.reportDate)} — ${pendingItems[0]}`,
          actionLabel: 'Open Report',
          onAction: () => setViewReport(rep),
        });
      }
    });

    // 4. Faculty members without a daily report for the selected date
    const submittedTeacherIds = new Set(
      filteredReports
        .filter((r) => r.reportDate === dateFilter)
        .map((r) => r.teacherId)
    );
    filteredTeachers.forEach((t) => {
      if (!submittedTeacherIds.has(t.teacherId)) {
        tasks.push({
          id: `missing-rep-${t.id}-${dateFilter}`,
          category: 'Daily Report',
          status: 'Pending',
          title: `Daily report due: ${t.name}`,
          subtitle: `${t.teacherId} · ${t.department} · Not submitted for ${formatReadableDate(dateFilter)}`,
          actionLabel: 'Reports',
          to: '/admin/dashboard/teacher-reports',
        });
      }
    });

    // Sort: Urgent first, then Pending
    const priority = { Urgent: 0, Pending: 1, Completed: 2 };
    const activeTasks = [...tasks].sort((a, b) => priority[a.status] - priority[b.status]);

    // Add real completed milestone items so "Completed" filter is truthful and helpful
    const completedItems = [];
    if (filteredStudents.length > 0 && lowAttendanceStudents.length === 0 && attendanceSummary.recorded > 0) {
      completedItems.push({
        id: 'done-att-threshold',
        category: 'Attendance',
        status: 'Completed',
        title: 'All students meet 75% attendance',
        subtitle: `Checked across ${filteredStudents.length} filtered student${filteredStudents.length === 1 ? '' : 's'}`,
      });
    }
    if (filteredStudents.length > 0 && missingMarksStudents.length === 0) {
      completedItems.push({
        id: 'done-marks',
        category: 'Marks Entry',
        status: 'Completed',
        title: 'Marks entered for all students',
        subtitle: `${filteredStudents.length} student record${filteredStudents.length === 1 ? '' : 's'} updated`,
      });
    }
    if (filteredStudents.length > 0 && attendanceSummary.notMarked === 0 && attendanceSummary.recorded > 0) {
      completedItems.push({
        id: 'done-date-att',
        category: 'Daily Attendance',
        status: 'Completed',
        title: `Attendance completed for ${formatReadableDate(dateFilter)}`,
        subtitle: `${attendanceSummary.recorded} of ${filteredStudents.length} students marked`,
      });
    }
    filteredReports
      .filter((r) => (r.pendingTasks || []).length === 0)
      .slice(0, 3)
      .forEach((rep) => {
        completedItems.push({
          id: `done-rep-${rep.id}`,
          category: 'Teacher Report',
          status: 'Completed',
          title: `Report completed: ${rep.teacherName}`,
          subtitle: `${rep.department} · ${formatReadableDate(rep.reportDate)} (${(rep.tasksCompleted || []).length} tasks done)`,
          actionLabel: 'View',
          onAction: () => setViewReport(rep),
        });
      });

    return {
      activeTasks,
      completedItems,
      allItems: [...activeTasks, ...completedItems],
      urgentCount: activeTasks.filter((t) => t.status === 'Urgent').length,
      pendingCount: activeTasks.length,
    };
  }, [
    filteredStudents,
    filteredTeachers,
    filteredReports,
    attendance,
    dateFilter,
    attendanceSummary.recorded,
    attendanceSummary.notMarked,
  ]);

  const visibleTasks = useMemo(() => {
    if (taskStatusFilter === 'ALL') return pendingTasks.allItems.slice(0, 8);
    if (taskStatusFilter === 'Urgent') {
      return pendingTasks.activeTasks.filter((t) => t.status === 'Urgent').slice(0, 10);
    }
    if (taskStatusFilter === 'Pending') {
      return pendingTasks.activeTasks.filter((t) => t.status === 'Pending').slice(0, 10);
    }
    return pendingTasks.completedItems.slice(0, 8);
  }, [pendingTasks, taskStatusFilter]);

  // Recent Activities (real stored logs + fallback derived from existing records)
  const recentActivities = useMemo(() => {
    const base = Array.isArray(activities) && activities.length > 0 ? [...activities] : [];

    // Derive fallback entries if store predates activity logging
    if (base.length === 0) {
      uniqueStudents.slice(0, 4).forEach((s) => {
        base.push({
          id: `der-stu-${s.id}`,
          type: 'student_added',
          title: 'Student enrolled',
          description: `${s.name} (${s.registerNumber}) · ${s.department}`,
          department: s.department,
          year: s.year,
          timestamp: s.createdAt || s.updatedAt || '',
          date: (s.createdAt || todayISO).slice(0, 10),
        });
        if (Array.isArray(s.marks) && s.marks.length > 0) {
          base.push({
            id: `der-mk-${s.id}`,
            type: 'marks_entered',
            title: 'Marks recorded',
            description: `${s.name} — ${s.marks.length} subject${s.marks.length === 1 ? '' : 's'}`,
            department: s.department,
            year: s.year,
            timestamp: s.marksUpdatedAt || s.updatedAt || '',
            date: (s.marksUpdatedAt || todayISO).slice(0, 10),
          });
        }
      });
      Object.keys(attendance || {})
        .sort((a, b) => (a < b ? 1 : -1))
        .slice(0, 3)
        .forEach((dt) => {
          const dayMap = attendance[dt] || {};
          const vals = Object.values(dayMap);
          const p = vals.filter((v) => v === 'Present' || v === 'Late').length;
          const a = vals.filter((v) => v === 'Absent').length;
          if (vals.length > 0) {
            base.push({
              id: `der-att-${dt}`,
              type: 'attendance_marked',
              title: 'Attendance marked',
              description: `${formatReadableDate(dt)}: ${p} present, ${a} absent`,
              department: '',
              year: null,
              timestamp: `${dt}T09:00:00.000Z`,
              date: dt,
            });
          }
        });
      teacherReports.slice(0, 4).forEach((r) => {
        base.push({
          id: `der-rep-${r.id}`,
          type: 'report_submitted',
          title: 'Teacher report submitted',
          description: `${r.teacherName} (${r.department}) — ${(r.tasksCompleted || []).length} completed`,
          department: r.department,
          year: null,
          timestamp: r.createdAt || `${r.reportDate}T16:00:00.000Z`,
          date: r.reportDate,
        });
      });
    }

    return base
      .filter((item) => {
        if (deptFilter !== 'ALL' && item.department && item.department !== deptFilter) {
          return false;
        }
        if (yearFilter !== 'ALL' && item.year && String(item.year) !== yearFilter) {
          return false;
        }
        return true;
      })
      .slice(0, 7);
  }, [activities, uniqueStudents, attendance, teacherReports, deptFilter, yearFilter, todayISO]);

  // Department-wise snapshot table
  const deptRows = useMemo(() => {
    const dayMap = attendance[dateFilter] || {};
    return departments
      .filter((d) => (deptFilter === 'ALL' ? true : d.code === deptFilter))
      .map((dept) => {
        const deptStudents = uniqueStudents.filter(
          (s) =>
            s.department === dept.code &&
            (yearFilter === 'ALL' ? true : String(s.year) === yearFilter)
        );
        const deptTeachers = teachers.filter((t) => t.department === dept.code);
        let present = 0;
        let recorded = 0;
        deptStudents.forEach((s) => {
          const st = dayMap[s.id];
          if (!st) return;
          recorded += 1;
          if (st === 'Present' || st === 'Late') present += 1;
        });
        const rate = recorded > 0 ? Math.round((present / recorded) * 1000) / 10 : 0;
        return {
          ...dept,
          studentCount: deptStudents.length,
          teacherCount: deptTeachers.length,
          recorded,
          present,
          rate,
        };
      });
  }, [departments, uniqueStudents, teachers, attendance, dateFilter, deptFilter, yearFilter]);

  const recentReports = useMemo(() => {
    return [...filteredReports]
      .sort((a, b) => (a.reportDate < b.reportDate ? 1 : -1))
      .slice(0, 5);
  }, [filteredReports]);

  // 5 Required Top Summary Cards
  const summaryCards = [
    {
      label: 'Total Students',
      value: filteredStudents.length,
      sub:
        filteredStudents.length === 0
          ? 'No students enrolled yet'
          : deptFilter === 'ALL' && yearFilter === 'ALL'
          ? 'Unique enrolled students'
          : `Filtered: ${deptFilter === 'ALL' ? 'All Depts' : deptFilter} · ${yearFilter === 'ALL' ? 'All Years' : getYearLabel(yearFilter)}`,
      icon: GraduationCap,
      to: '/admin/dashboard/students',
      cardBg: 'bg-gradient-to-br from-[#F4F7FB] to-white border-[#CBD5E1]/80',
      valueClass: 'text-[#0F2137]',
      iconWrap: 'bg-[#0F2137] text-[#F0D5A0]',
    },
    {
      label: 'Total Teachers',
      value: filteredTeachers.length,
      sub:
        filteredTeachers.length === 0
          ? 'Add your first teacher'
          : deptFilter === 'ALL'
          ? 'Active faculty members'
          : `Assigned to ${deptFilter}`,
      icon: Users,
      to: '/admin/dashboard/teachers',
      cardBg: 'bg-gradient-to-br from-[#FBF6EA] to-white border-[#E6D1A2]/80',
      valueClass: 'text-[#8C6115]',
      iconWrap: 'bg-[#B8862D] text-white',
    },
    {
      label: isTodaySelected ? "Today's Present Students" : 'Present Students',
      value: attendanceSummary.presentTotal,
      sub:
        attendanceSummary.late > 0
          ? `Includes ${attendanceSummary.late} late · ${dateDisplayLabel}`
          : attendanceSummary.recorded === 0
          ? `No marks for ${formatReadableDate(dateFilter)}`
          : `${attendanceSummary.percentage.toFixed(1)}% attendance rate`,
      icon: UserCheck,
      to: deptFilter !== 'ALL' ? `/admin/dashboard/attendance?dept=${deptFilter}` : '/admin/dashboard/attendance',
      cardBg: 'bg-gradient-to-br from-[#ECFDF5] to-white border-emerald-200/80',
      valueClass: 'text-[#15803D]',
      iconWrap: 'bg-[#15803D] text-white',
    },
    {
      label: isTodaySelected ? "Today's Absent Students" : 'Absent Students',
      value: attendanceSummary.absent,
      sub:
        attendanceSummary.notMarked > 0 && attendanceSummary.recorded > 0
          ? `${attendanceSummary.notMarked} not marked yet`
          : `For ${formatReadableDate(dateFilter)}`,
      icon: UserX,
      to: deptFilter !== 'ALL' ? `/admin/dashboard/attendance?dept=${deptFilter}` : '/admin/dashboard/attendance',
      cardBg: 'bg-gradient-to-br from-[#FEF2F2] to-white border-red-200/80',
      valueClass: 'text-[#B91C1C]',
      iconWrap: 'bg-[#B91C1C] text-white',
    },
    {
      label: 'Pending Tasks',
      value: pendingTasks.pendingCount,
      sub:
        pendingTasks.urgentCount > 0
          ? `${pendingTasks.urgentCount} urgent item${pendingTasks.urgentCount === 1 ? '' : 's'} need action`
          : pendingTasks.pendingCount === 0
          ? 'All tasks up to date'
          : 'Low attendance, marks & reports',
      icon: ClipboardList,
      href: '#pending-tasks',
      cardBg: 'bg-gradient-to-br from-[#FFFBEB] to-white border-amber-200/80',
      valueClass: pendingTasks.urgentCount > 0 ? 'text-[#B45309]' : 'text-[#0F2137]',
      iconWrap: 'bg-[#D0A049] text-[#0B192C]',
    },
  ];

  // 6 Quick Access Actions (no duplicate pages)
  const quickActions = [
    {
      label: 'Add New Student',
      description: 'Enroll & generate login',
      icon: UserPlus,
      tone: 'bg-[#0F2137] text-[#F0D5A0]',
      onClick: () => setAddStudentOpen(true),
    },
    {
      label: 'Mark Attendance',
      description: 'Daily batch entry',
      icon: CalendarCheck,
      tone: 'bg-emerald-700 text-white',
      onClick: () => setQuickAttendanceOpen(true),
    },
    {
      label: 'Enter Student Marks',
      description: 'Internal & external scores',
      icon: BookOpen,
      tone: 'bg-[#B8862D] text-white',
      onClick: () => setQuickMarksOpen(true),
    },
    {
      label: 'View Student Details',
      description: 'Full student directory',
      icon: GraduationCap,
      tone: 'bg-[#1E4068] text-white',
      to: '/admin/dashboard/students',
    },
    {
      label: 'View Teacher Reports',
      description: 'Daily faculty work logs',
      icon: FileBarChart2,
      tone: 'bg-indigo-700 text-white',
      to: '/admin/dashboard/teacher-reports',
    },
    {
      label: 'Print Attendance',
      description: 'A4 landscape report',
      icon: Printer,
      tone: 'bg-slate-800 text-[#F0D5A0]',
      to:
        deptFilter !== 'ALL'
          ? `/admin/dashboard/attendance?dept=${deptFilter}`
          : '/admin/dashboard/attendance',
    },
  ];

  const isEmptyWorkspace = uniqueStudents.length === 0 && teachers.length === 0;

  return (
    <div className="space-y-6">
      {/* Error Alert Banner */}
      {dataError && (
        <div
          role="alert"
          className="no-print flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#991B1B]"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <div className="font-semibold">Unable to synchronize some records</div>
              <div className="text-xs text-[#B91C1C] mt-0.5">{dataError}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={clearDataError}
            className="rounded-lg p-1 text-red-700 hover:bg-red-100"
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Premium Navy & Soft Gold Welcome Hero */}
      <section className="hero-navy rounded-2xl p-6 text-white sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4 sm:items-center sm:gap-5">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#E3B866]/35 bg-white/10 font-display text-lg font-bold text-[#F0D5A0] sm:h-16 sm:w-16 sm:text-xl shadow-inner"
              aria-hidden="true"
            >
              {adminInitials}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#E8CFA0]">
                <span>{college.name}</span>
                <span className="text-white/30">·</span>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/30 bg-emerald-400/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live Data
                </span>
              </div>
              <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-[28px]">
                Welcome back, {adminName}
              </h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#E8CFA0]/80" />
                  {formatReadableDate(todayISO)}
                </span>
                {adminEmail && (
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-[#E8CFA0]/80" />
                    {adminEmail}
                  </span>
                )}
                <span>Academic Year {college.academicYear}</span>
              </div>
              {isEmptyWorkspace && (
                <p className="mt-2.5 max-w-xl text-xs leading-relaxed text-slate-200/90 sm:text-sm">
                  Your Smart Dashboard is ready and showing real-time totals (currently 0). Add a teacher or enroll a student to populate live attendance charts and activities.
                </p>
              )}
            </div>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={refreshData}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/15 disabled:opacity-60 whitespace-nowrap"
              title="Refresh dashboard records"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Sync
            </button>
            <button
              type="button"
              onClick={() => setAddTeacherOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E3B866]/40 bg-white/10 px-4 py-2.5 text-sm font-medium text-[#F5DFAF] transition-colors hover:bg-white/15 whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              {teachers.length === 0 ? 'Add First Teacher' : 'Add Teacher'}
            </button>
            <button
              type="button"
              onClick={() => setAddStudentOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#D8A84E] px-4 py-2.5 text-sm font-semibold text-[#0B192C] transition-colors hover:bg-[#E4B862] shadow-sm whitespace-nowrap"
            >
              <UserPlus className="h-4 w-4" />
              Add Student
            </button>
          </div>
        </div>
      </section>

      {/* Dashboard Filters Bar */}
      <section
        aria-label="Dashboard filters"
        className="no-print surface-card flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-[#0F2137]">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F2137]/8 text-[#0F2137]">
            <Filter className="h-4 w-4" />
          </div>
          <span>Dashboard Filters</span>
          {hasActiveFilters && (
            <span className="rounded-full bg-[#F7EFE0] px-2 py-0.5 text-[11px] font-semibold text-[#9A6E1F]">
              Active
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            aria-label="Filter dashboard by department"
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-800 transition-colors focus:border-[#23466E] focus:bg-white focus:outline-none lg:w-52"
          >
            <option value="ALL">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.code}>
                {d.code} – {d.name}
              </option>
            ))}
          </select>

          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            aria-label="Filter dashboard by year"
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-800 transition-colors focus:border-[#23466E] focus:bg-white focus:outline-none lg:w-36"
          >
            <option value="ALL">All Years</option>
            <option value="1">I Year</option>
            <option value="2">II Year</option>
            <option value="3">III Year</option>
            <option value="4">IV Year</option>
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value || todayISO)}
            aria-label="Filter dashboard by date"
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 font-mono text-sm text-slate-800 transition-colors focus:border-[#23466E] focus:bg-white focus:outline-none"
          />

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0F2137]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>
      </section>

      {/* 5 Summary Cards */}
      <section aria-label="Dashboard Summary Cards">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-32 rounded-2xl border border-slate-200 bg-white p-5 animate-pulse"
              >
                <div className="h-3 w-24 rounded bg-slate-200" />
                <div className="mt-4 h-7 w-14 rounded bg-slate-200" />
                <div className="mt-4 h-2.5 w-32 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {summaryCards.map((card) => {
              const Icon = card.icon;
              const inner = (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-600 leading-snug">
                        {card.label}
                      </div>
                      <div
                        className={`mt-2.5 font-mono text-3xl font-bold tracking-tight tabular-nums ${card.valueClass}`}
                      >
                        {card.value}
                      </div>
                    </div>
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-xs transition-transform group-hover:scale-105 ${card.iconWrap}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="mt-3.5 flex items-center justify-between border-t border-slate-200/60 pt-2.5 text-[11px] text-slate-500">
                    <span className="truncate">{card.sub}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#0F2137]" />
                  </div>
                </>
              );

              const classes = `group flex flex-col justify-between rounded-2xl border p-5 shadow-[0_1px_2px_rgba(15,33,55,0.03),0_10px_24px_-18px_rgba(15,33,55,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${card.cardBg}`;

              return card.href ? (
                <a key={card.label} href={card.href} className={classes}>
                  {inner}
                </a>
              ) : (
                <Link key={card.label} to={card.to} className={classes}>
                  {inner}
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Today's Attendance Summary + Quick Access Buttons */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Today's Attendance Summary with Circular Progress Indicator */}
        <section className="surface-card flex flex-col justify-between p-5 sm:p-6 xl:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#0F2137]">
                {isTodaySelected
                  ? "Today's Attendance Summary"
                  : `Attendance Summary — ${formatReadableDate(dateFilter)}`}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {formatReadableDate(dateFilter)}
                {deptFilter !== 'ALL' ? ` · ${deptFilter}` : ' · All Departments'}
                {yearFilter !== 'ALL' ? ` · ${getYearLabel(yearFilter)}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setQuickAttendanceOpen(true)}
              className="no-print inline-flex items-center gap-1.5 rounded-lg border border-[#0F2137]/20 bg-[#F4F7FB] px-3 py-1.5 text-xs font-semibold text-[#0F2137] transition-colors hover:bg-[#0F2137] hover:text-white"
            >
              <CalendarCheck className="h-3.5 w-3.5" />
              Mark Attendance
            </button>
          </div>

          <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-center">
            <CircularProgress
              percentage={attendanceSummary.percentage}
              hasData={attendanceSummary.recorded > 0}
              size={156}
              strokeWidth={13}
              label={attendanceSummary.recorded > 0 ? 'Present Rate' : 'Not Marked'}
              sublabel={
                attendanceSummary.recorded > 0
                  ? `${attendanceSummary.presentTotal}/${attendanceSummary.recorded}`
                  : ''
              }
            />

            <div className="grid w-full flex-1 grid-cols-2 gap-3 sm:gap-3.5">
              <div className="rounded-xl border border-slate-200/80 bg-[#F6F8FB] p-3.5">
                <div className="text-[11px] font-medium text-slate-500">
                  Total Students
                </div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#0F2137]">
                  {attendanceSummary.totalStudents}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">
                  Deduplicated count
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3.5">
                <div className="text-[11px] font-medium text-[#15803D]">
                  Present Students
                </div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#15803D]">
                  {attendanceSummary.presentTotal}
                </div>
                <div className="mt-0.5 text-[11px] text-emerald-700/80">
                  {attendanceSummary.late > 0
                    ? `Incl. ${attendanceSummary.late} late arrival${attendanceSummary.late === 1 ? '' : 's'}`
                    : 'On-time arrivals'}
                </div>
              </div>

              <div className="rounded-xl border border-red-200/80 bg-red-50/70 p-3.5">
                <div className="text-[11px] font-medium text-[#B91C1C]">
                  Absent Students
                </div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#B91C1C]">
                  {attendanceSummary.absent}
                </div>
                <div className="mt-0.5 text-[11px] text-red-700/80">
                  Recorded absences
                </div>
              </div>

              <div className="rounded-xl border border-amber-200/80 bg-[#FBF6EA] p-3.5">
                <div className="text-[11px] font-medium text-[#9A6E1F]">
                  Not Yet Marked
                </div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#9A6E1F]">
                  {attendanceSummary.notMarked}
                </div>
                <div className="mt-0.5 text-[11px] text-amber-800/75">
                  Awaiting register
                </div>
              </div>
            </div>
          </div>

          {attendanceSummary.totalStudents === 0 && (
            <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 px-4 py-3 text-xs text-slate-600">
              No students found for the selected filters. Click <strong>Add New Student</strong> to get started.
            </div>
          )}
        </section>

        {/* Quick Access Buttons */}
        <section className="surface-card flex flex-col p-5 sm:p-6 xl:col-span-5">
          <div>
            <h2 className="text-base font-semibold text-[#0F2137]">
              Quick Access Actions
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Jump directly to core EduTrack management workflows
            </p>
          </div>

          <div className="mt-4 grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2">
            {quickActions.map((action) => {
              const Icon = action.icon;
              const content = (
                <>
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${action.tone}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1 text-left">
                    <div className="text-xs font-semibold text-[#0F2137] truncate">
                      {action.label}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {action.description}
                    </div>
                  </div>
                </>
              );

              const cls =
                'group flex items-center gap-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3 transition-all duration-150 hover:border-[#23466E]/40 hover:bg-white hover:shadow-sm';

              return action.to ? (
                <Link key={action.label} to={action.to} className={cls}>
                  {content}
                </Link>
              ) : (
                <button
                  key={action.label}
                  type="button"
                  onClick={action.onClick}
                  className={cls}
                >
                  {content}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Attendance Analytics Charts */}
      <section aria-label="Attendance Analytics">
        <AttendanceCharts
          series={weeklySeries}
          hasStudents={filteredStudents.length > 0}
        />
      </section>

      {/* Pending Tasks & Recent Activities */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Pending Tasks Section */}
        <section
          id="pending-tasks"
          className="surface-card flex flex-col overflow-hidden xl:col-span-7"
        >
          <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-[#0F2137]">
                  Pending Tasks &amp; Alerts
                </h2>
                {pendingTasks.urgentCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-50 border border-red-200 px-2 py-0.5 text-[11px] font-semibold text-[#B91C1C]">
                    <AlertTriangle className="h-3 w-3" />
                    {pendingTasks.urgentCount} Urgent
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Low attendance (&lt;75%), missing marks, and incomplete teacher reports
              </p>
            </div>

            <div className="no-print inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 self-start sm:self-auto">
              {['ALL', 'Urgent', 'Pending', 'Completed'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setTaskStatusFilter(tab)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    taskStatusFilter === tab
                      ? 'bg-white text-[#0F2137] shadow-xs'
                      : 'text-slate-600 hover:text-[#0F2137]'
                  }`}
                >
                  {tab === 'ALL' ? 'All' : tab}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100 max-h-[390px] overflow-y-auto">
            {visibleTasks.length === 0 ? (
              <div className="px-5 py-14 text-center">
                <CheckCircle2 className="mx-auto h-9 w-9 text-slate-300" />
                <div className="mt-2.5 text-sm font-semibold text-slate-700">
                  {taskStatusFilter === 'ALL'
                    ? 'No pending tasks right now'
                    : `No ${taskStatusFilter.toLowerCase()} tasks`}
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {isEmptyWorkspace
                    ? 'Once students, attendance, marks, or teacher reports are added, actionable items will appear here automatically.'
                    : 'Everything in this category looks clear for the selected filters.'}
                </p>
              </div>
            ) : (
              visibleTasks.map((task) => {
                const StatusIcon =
                  task.status === 'Urgent'
                    ? AlertTriangle
                    : task.status === 'Completed'
                    ? CheckCircle2
                    : Clock;
                return (
                  <div
                    key={task.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50/75"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${TASK_STATUS_STYLES[task.status]}`}
                        >
                          <StatusIcon className="h-3 w-3" />
                          {task.status}
                        </span>
                        <span className="text-[11px] font-medium text-slate-400">
                          {task.category}
                        </span>
                      </div>
                      <div className="mt-1 text-sm font-semibold text-[#0F2137] truncate">
                        {task.title}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500 truncate">
                        {task.subtitle}
                      </div>
                    </div>

                    {task.to ? (
                      <Link
                        to={task.to}
                        className="no-print shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2137] transition-colors hover:border-[#23466E] hover:bg-slate-50 whitespace-nowrap"
                      >
                        {task.actionLabel}
                      </Link>
                    ) : task.onAction ? (
                      <button
                        type="button"
                        onClick={task.onAction}
                        className="no-print shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2137] transition-colors hover:border-[#23466E] hover:bg-slate-50 whitespace-nowrap"
                      >
                        {task.actionLabel}
                      </button>
                    ) : null}
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Recent Activities Feed */}
        <section className="surface-card flex flex-col overflow-hidden xl:col-span-5">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <div>
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-[#B8862D]" />
                <h2 className="text-base font-semibold text-[#0F2137]">
                  Recent Activities
                </h2>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Latest enrollments, attendance, marks, and reports
              </p>
            </div>
            <span className="font-mono text-[11px] font-medium text-slate-400 tabular-nums">
              {recentActivities.length} shown
            </span>
          </div>

          <div className="divide-y divide-slate-100 max-h-[390px] overflow-y-auto">
            {recentActivities.length === 0 ? (
              <div className="px-5 py-14 text-center">
                <Activity className="mx-auto h-9 w-9 text-slate-300" />
                <div className="mt-2.5 text-sm font-semibold text-slate-700">
                  No recent activity yet
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Actions like adding students, marking attendance, entering marks, and submitting reports will show up here live.
                </p>
              </div>
            ) : (
              recentActivities.map((act) => {
                const meta = ACTIVITY_META[act.type] || {
                  icon: Activity,
                  wrap: 'bg-slate-100 text-slate-600',
                  label: 'Update',
                };
                const Icon = meta.icon;
                return (
                  <div
                    key={act.id}
                    className="flex items-start gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50/75"
                  >
                    <div
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${meta.wrap}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#0F2137] truncate">
                          {act.title}
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-slate-400 tabular-nums">
                          {act.timestamp
                            ? formatRelativeTime(act.timestamp)
                            : formatReadableDate(act.date)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600 leading-snug">
                        {act.description}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                          {meta.label}
                        </span>
                        {act.department && (
                          <span className="rounded bg-[#F7EFE0] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#9A6E1F]">
                            {act.department}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Department-Wise Snapshot & Recent Teacher Reports */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="surface-card overflow-hidden xl:col-span-7">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-[#0F2137]">
                Department-Wise Summary
              </h2>
              <p className="text-xs text-slate-500">
                Enrollment and attendance rate for {formatReadableDate(dateFilter)}
              </p>
            </div>
            <Link
              to="/admin/dashboard/departments"
              className="text-xs font-semibold text-[#0F2137] hover:underline whitespace-nowrap"
            >
              Manage Departments
            </Link>
          </div>
          <div className="table-scroll overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="px-5 py-3">Department</th>
                  <th className="px-4 py-3 text-right">Students</th>
                  <th className="px-4 py-3 text-right">Teachers</th>
                  <th className="px-4 py-3">Attendance</th>
                  <th className="px-5 py-3 text-right">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {deptRows.map((d) => (
                  <tr key={d.id} className="transition-colors hover:bg-slate-50/80">
                    <td className="px-5 py-3">
                      <div className="font-semibold text-[#0F2137]">{d.code}</div>
                      <div className="text-xs text-slate-500 truncate max-w-[200px]">
                        {d.name}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">
                      {d.studentCount}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">
                      {d.teacherCount}
                    </td>
                    <td className="px-4 py-3 min-w-[140px]">
                      {d.recorded === 0 ? (
                        <span className="font-mono text-xs text-slate-400">—</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                d.rate >= 75
                                  ? 'bg-[#15803D]'
                                  : d.rate >= 65
                                  ? 'bg-[#D0A049]'
                                  : 'bg-[#DC2626]'
                              }`}
                              style={{ width: `${Math.min(100, d.rate)}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs font-semibold tabular-nums text-[#0F2137] w-11 text-right">
                            {d.rate.toFixed(0)}%
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        to={`/admin/dashboard/departments/${d.id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#23466E] hover:underline whitespace-nowrap"
                      >
                        View
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="surface-card overflow-hidden xl:col-span-5">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-[#0F2137]">
                Recent Teacher Reports
              </h2>
              <p className="text-xs text-slate-500">
                Latest daily work logs submitted by faculty
              </p>
            </div>
            <Link
              to="/admin/dashboard/teacher-reports"
              className="text-xs font-semibold text-[#0F2137] hover:underline whitespace-nowrap"
            >
              View All
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentReports.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <ClipboardList className="mx-auto h-8 w-8 text-slate-300" />
                <div className="mt-2.5 text-sm font-medium text-slate-700">
                  No daily reports submitted yet
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Once teachers sign in and submit daily work reports, they will appear here.
                </p>
              </div>
            ) : (
              recentReports.map((rep) => (
                <div
                  key={rep.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50/70"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-[#0F2137] truncate">
                      {rep.teacherName}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {rep.department} · {formatReadableDate(rep.reportDate)}
                    </div>
                    <div className="mt-1 text-xs font-mono tabular-nums">
                      <span className="text-[#15803D] font-medium">
                        {(rep.tasksCompleted || []).length} completed
                      </span>
                      <span className="mx-1.5 text-slate-300">·</span>
                      <span className="text-[#B45309] font-medium">
                        {(rep.pendingTasks || []).length} pending
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setViewReport(rep)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-[#0F2137]"
                      title="View complete report"
                      aria-label={`View report by ${rep.teacherName}`}
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setViewReport(rep);
                        setTimeout(() => triggerScopedPrint(true), 120);
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-[#0F2137]"
                      title="Print report"
                      aria-label={`Print report by ${rep.teacherName}`}
                    >
                      <Printer className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Existing & Quick-Action Modals */}
      <TeacherReportViewModal
        report={viewReport}
        open={Boolean(viewReport)}
        onClose={() => setViewReport(null)}
      />

      <TeacherFormModal
        open={addTeacherOpen}
        onClose={() => setAddTeacherOpen(false)}
        onCreated={(newTeacher) => setInviteTeacher(newTeacher)}
      />

      <TeacherCredentialsModal
        teacher={inviteTeacher}
        open={Boolean(inviteTeacher)}
        isNewlyCreated
        onClose={() => setInviteTeacher(null)}
      />

      <StudentFormModal
        open={addStudentOpen}
        onClose={() => setAddStudentOpen(false)}
        defaultDepartment={deptFilter !== 'ALL' ? deptFilter : ''}
        onCreated={(newStudent) => setInviteStudent(newStudent)}
      />

      <StudentCredentialsModal
        student={inviteStudent}
        open={Boolean(inviteStudent)}
        isNewlyCreated
        teacherName={adminName}
        onClose={() => setInviteStudent(null)}
      />

      <StudentViewModal
        student={viewStudent}
        open={Boolean(viewStudent)}
        onClose={() => setViewStudent(null)}
      />

      <QuickAttendanceModal
        open={quickAttendanceOpen}
        onClose={() => setQuickAttendanceOpen(false)}
        initialDept={deptFilter}
        initialYear={yearFilter}
        initialDate={dateFilter}
      />

      <QuickMarksModal
        open={quickMarksOpen}
        onClose={() => setQuickMarksOpen(false)}
        initialDept={deptFilter}
        initialYear={yearFilter}
        onSelectStudent={(s) => setMarksStudent(s)}
      />

      <StudentMarksModal
        student={marksStudent}
        open={Boolean(marksStudent)}
        onClose={() => setMarksStudent(null)}
      />
    </div>
  );
}
