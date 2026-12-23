import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Users,
  Building2,
  UserCheck,
  UserX,
  ClipboardCheck,
  ArrowRight,
  Eye,
  Printer,
  Mail,
  Plus,
} from 'lucide-react';
import { useEduTrack } from '../../context/EduTrackContext.jsx';
import {
  getTodayISO,
  formatReadableDate,
  triggerScopedPrint,
} from '../../utils/dateUtils.js';
import { TeacherReportViewModal } from '../../components/TeacherReportModals.jsx';
import { TeacherFormModal } from '../../components/TeacherModals.jsx';
import { TeacherCredentialsModal } from '../../components/TeacherCredentialsModal.jsx';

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
  } = useEduTrack();
  const [viewReport, setViewReport] = useState(null);
  const [addTeacherOpen, setAddTeacherOpen] = useState(false);
  const [inviteTeacher, setInviteTeacher] = useState(null);

  const todayISO = getTodayISO();

  const adminName = currentUser?.name || adminAccount?.name || 'Administrator';
  const adminEmail = currentUser?.email || adminAccount?.email || '';
  const adminInitials =
    adminName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('') || 'A';

  const metrics = useMemo(() => {
    const todayRecord = attendance[todayISO] || {};
    let presentToday = 0;
    let absentToday = 0;
    let lateToday = 0;

    students.forEach((student) => {
      const status = todayRecord[student.id];
      if (status === 'Present') {
        presentToday += 1;
      } else if (status === 'Late') {
        lateToday += 1;
        presentToday += 1;
      } else if (status === 'Absent') {
        absentToday += 1;
      }
    });

    const reportsSubmittedToday = teacherReports.filter(
      (r) => r.reportDate === todayISO
    ).length;

    return {
      totalStudents: students.length,
      totalTeachers: teachers.length,
      totalDepartments: departments.length,
      presentToday,
      absentToday,
      lateToday,
      totalReports: teacherReports.length,
      reportsSubmittedToday,
    };
  }, [students, teachers, departments, attendance, teacherReports, todayISO]);

  const deptRows = useMemo(() => {
    const todayRecord = attendance[todayISO] || {};
    return departments.map((dept) => {
      const deptStudents = students.filter((s) => s.department === dept.code);
      const deptTeachers = teachers.filter((t) => t.department === dept.code);
      let present = 0;
      let recorded = 0;

      deptStudents.forEach((s) => {
        const st = todayRecord[s.id];
        if (!st) return;
        recorded += 1;
        if (st === 'Present' || st === 'Late') present += 1;
      });

      const rate = recorded > 0 ? Math.round((present / recorded) * 1000) / 10 : 0;
      return {
        ...dept,
        studentCount: deptStudents.length,
        teacherCount: deptTeachers.length,
        rate,
      };
    });
  }, [departments, students, teachers, attendance, todayISO]);

  const recentReports = useMemo(() => {
    return [...teacherReports]
      .sort((a, b) => (a.reportDate < b.reportDate ? 1 : -1))
      .slice(0, 5);
  }, [teacherReports]);

  const summaryCards = [
    {
      label: 'Total Students',
      value: metrics.totalStudents,
      sub:
        metrics.totalStudents === 0
          ? 'Added by teachers in Teacher Portal'
          : 'Enrolled across all years',
      icon: GraduationCap,
      to: '/admin/dashboard/students',
      valueClass: 'text-[#0F2137]',
      iconWrap: 'bg-slate-100/90 text-[#0F2137] group-hover:bg-[#0F2137] group-hover:text-white',
    },
    {
      label: 'Total Teachers',
      value: metrics.totalTeachers,
      sub:
        metrics.totalTeachers === 0
          ? 'Add your first teacher to start'
          : 'Active faculty members',
      icon: Users,
      to: '/admin/dashboard/teachers',
      valueClass: 'text-[#0F2137]',
      iconWrap: 'bg-amber-50 text-[#9A6E1F] group-hover:bg-[#B8862D] group-hover:text-white',
    },
    {
      label: 'Total Departments',
      value: metrics.totalDepartments,
      sub: 'Academic engineering wings',
      icon: Building2,
      to: '/admin/dashboard/departments',
      valueClass: 'text-[#0F2137]',
      iconWrap: 'bg-slate-100/90 text-[#0F2137] group-hover:bg-[#0F2137] group-hover:text-white',
    },
    {
      label: "Today's Present Students",
      value: metrics.presentToday,
      sub:
        metrics.lateToday > 0
          ? `Includes ${metrics.lateToday} late arrival${metrics.lateToday === 1 ? '' : 's'}`
          : `For ${formatReadableDate(todayISO)}`,
      icon: UserCheck,
      to: '/admin/dashboard/attendance',
      valueClass: 'text-[#15803D]',
      iconWrap: 'bg-emerald-50 text-[#15803D] group-hover:bg-[#15803D] group-hover:text-white',
    },
    {
      label: "Today's Absent Students",
      value: metrics.absentToday,
      sub: `For ${formatReadableDate(todayISO)}`,
      icon: UserX,
      to: '/admin/dashboard/attendance',
      valueClass: 'text-[#B91C1C]',
      iconWrap: 'bg-red-50 text-[#B91C1C] group-hover:bg-[#B91C1C] group-hover:text-white',
    },
    {
      label: 'Teacher Daily Reports',
      value: metrics.totalReports,
      sub: `${metrics.reportsSubmittedToday} submitted today`,
      icon: ClipboardCheck,
      to: '/admin/dashboard/teacher-reports',
      valueClass: 'text-[#0F2137]',
      iconWrap: 'bg-sky-50 text-[#1D4E89] group-hover:bg-[#1D4E89] group-hover:text-white',
    },
  ];

  const isEmptyWorkspace = students.length === 0 && teachers.length === 0;

  return (
    <div className="space-y-6">
      {/* Unified Simple & Elegant Welcome Hero */}
      <section className="hero-navy rounded-2xl p-6 text-white sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4 sm:items-center sm:gap-5">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 font-display text-lg font-bold text-[#F0D5A0] sm:h-16 sm:w-16 sm:text-xl"
              aria-hidden="true"
            >
              {adminInitials}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-[#E8CFA0]">
                {college.name} · {formatReadableDate(todayISO)}
              </div>
              <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-[28px]">
                Welcome, {adminName}
              </h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
                {adminEmail && (
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-[#E8CFA0]/80" />
                    {adminEmail}
                  </span>
                )}
                <span>Academic Year {college.academicYear}</span>
              </div>
              {isEmptyWorkspace && (
                <p className="mt-2.5 max-w-xl text-xs leading-relaxed text-slate-200/85 sm:text-sm">
                  Your workspace is ready. Add a teacher to send their login
                  details—once signed in, teachers manage students, attendance,
                  and marks.
                </p>
              )}
            </div>
          </div>

          <div className="no-print flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/admin/dashboard/attendance"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/15 whitespace-nowrap"
            >
              Attendance Reports
            </Link>
            <button
              type="button"
              onClick={() => setAddTeacherOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#D8A84E] px-5 py-2.5 text-sm font-semibold text-[#0B192C] transition-colors hover:bg-[#E4B862] whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              {isEmptyWorkspace ? 'Add First Teacher' : 'Add Teacher'}
            </button>
          </div>
        </div>
      </section>

      {/* 6 Summary Cards */}
      <section aria-label="Dashboard Summary Metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                to={card.to}
                className="group surface-card surface-card-interactive flex flex-col justify-between p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[13px] font-medium text-slate-500">
                      {card.label}
                    </div>
                    <div
                      className={`mt-2 font-mono text-3xl font-semibold tracking-tight tabular-nums ${card.valueClass}`}
                    >
                      {card.value}
                    </div>
                  </div>
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${card.iconWrap}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span>{card.sub}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#0F2137]" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Department Snapshot & Recent Reports */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="surface-card overflow-hidden xl:col-span-7">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-[#0F2137]">
                Department-Wise Summary
              </h2>
              <p className="text-xs text-slate-500">
                Live enrollment and today&apos;s attendance across departments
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
                  <th className="px-4 py-3 text-right">Today&apos;s %</th>
                  <th className="px-5 py-3 text-right">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {deptRows.map((d) => (
                  <tr key={d.id} className="transition-colors hover:bg-slate-50/80">
                    <td className="px-5 py-3">
                      <div className="font-semibold text-[#0F2137]">{d.code}</div>
                      <div className="text-xs text-slate-500 truncate max-w-[220px]">
                        {d.name}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">
                      {d.studentCount}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">
                      {d.teacherCount}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-slate-600">
                      {d.studentCount === 0 ? '—' : `${d.rate.toFixed(1)}%`}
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
                <ClipboardCheck className="mx-auto h-8 w-8 text-slate-300" />
                <div className="mt-2.5 text-sm font-medium text-slate-700">
                  No daily reports submitted yet
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Once teachers sign in and submit daily work reports, they will
                  appear here.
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
                        {rep.tasksCompleted.length} completed
                      </span>
                      <span className="mx-1.5 text-slate-300">·</span>
                      <span className="text-[#B45309] font-medium">
                        {rep.pendingTasks.length} pending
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
    </div>
  );
}
