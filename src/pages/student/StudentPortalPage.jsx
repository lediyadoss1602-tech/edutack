import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { CollegeCrest } from '../../components/CollegeCrest.jsx';
import { useEduTrack } from '../../context/EduTrackContext.jsx';
import { formatReadableDate, getYearLabel } from '../../utils/dateUtils.js';

export function StudentPortalPage() {
  const {
    currentUser,
    logout,
    students,
    attendance,
    getStudentAttendanceStats,
    getDepartmentByIdOrCode,
  } = useEduTrack();
  const navigate = useNavigate();

  const student = useMemo(
    () =>
      students.find((s) => s.id === currentUser?.id) ||
      students.find((s) => s.registerNumber === currentUser?.registerNumber) ||
      students[0],
    [students, currentUser]
  );

  const dept = getDepartmentByIdOrCode(student?.department);
  const stats = student ? getStudentAttendanceStats(student.id) : null;

  const recentDates = useMemo(() => {
    if (!student) return [];
    return Object.keys(attendance)
      .sort((a, b) => (a < b ? 1 : -1))
      .slice(0, 12)
      .map((date) => ({
        date,
        status: attendance[date]?.[student.id] || 'Not Marked',
      }));
  }, [attendance, student]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!student) return null;

  const studentInitials =
    (student.name || 'S')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('') || 'S';

  return (
    <div className="min-h-screen bg-[#F3F6FA]">
      <header className="sticky top-0 z-30 border-b border-slate-200/75 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <CollegeCrest className="h-8 w-8" variant="light" />
            <div>
              <div className="font-display text-base font-bold text-[#0F2137] leading-tight">
                EduTrack
              </div>
              <div className="text-[11px] text-slate-500">Student Portal</div>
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
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-7 sm:px-6">
        {/* Student Hero Banner */}
        <section className="hero-navy rounded-2xl p-6 text-white sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-center gap-4 sm:gap-5">
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 font-display text-lg font-bold text-[#F0D5A0] sm:h-16 sm:w-16 sm:text-xl"
                aria-hidden="true"
              >
                {studentInitials}
              </div>
              <div>
                <div className="font-mono text-xs font-semibold text-[#E8CFA0]">
                  {student.registerNumber} · {student.department}
                </div>
                <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-[28px]">
                  {student.name}
                </h1>
                <p className="mt-1 text-sm text-slate-300">
                  {dept ? dept.name : student.department} · {getYearLabel(student.year)} – Section {student.section}
                </p>
              </div>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-3 text-left sm:text-right">
              <div className="text-[11px] font-medium text-slate-200">Attendance Rate</div>
              <div className="mt-0.5 font-mono text-3xl font-bold tabular-nums text-[#F0D5A0]">
                {stats.percentage.toFixed(1)}%
              </div>
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-white/10 pt-5 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-slate-300">Email ID</dt>
              <dd className="mt-0.5 break-all font-medium text-white">{student.email}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-300">Phone</dt>
              <dd className="mt-0.5 font-mono font-medium text-white tabular-nums">
                {student.phone || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-300">Date of Birth</dt>
              <dd className="mt-0.5 font-mono font-medium text-white tabular-nums">
                {student.dob ? formatReadableDate(student.dob) : '—'}
              </dd>
            </div>
          </dl>
        </section>

        {/* Attendance Summary Stats */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="surface-card p-5">
            <div className="text-xs font-medium text-slate-500">Working Days</div>
            <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#0F2137]">
              {stats.totalWorkingDays}
            </div>
          </div>
          <div className="surface-card p-5">
            <div className="text-xs font-medium text-[#15803D]">Present Days</div>
            <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#15803D]">
              {stats.presentDays}
            </div>
          </div>
          <div className="surface-card p-5">
            <div className="text-xs font-medium text-[#B91C1C]">Absent Days</div>
            <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#B91C1C]">
              {stats.absentDays}
            </div>
          </div>
          <div className="surface-card p-5">
            <div className="text-xs font-medium text-[#B45309]">Late Days</div>
            <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#B45309]">
              {stats.lateDays}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Marks Table */}
          <section className="surface-card overflow-hidden">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-semibold text-[#0F2137]">
                Academic Marks
              </h2>
            </div>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="px-4 py-2.5">Subject</th>
                  <th className="px-3 py-2.5 text-right">Int.</th>
                  <th className="px-3 py-2.5 text-right">Ext.</th>
                  <th className="px-3 py-2.5 text-right">Total</th>
                  <th className="px-4 py-2.5 text-right">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(student.marks || []).length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      Marks have not been published yet.
                    </td>
                  </tr>
                ) : (
                  student.marks.map((m) => (
                    <tr key={m.subject}>
                      <td className="px-4 py-2.5 font-medium text-slate-900">
                        {m.subject}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-600">
                        {m.internal}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-600">
                        {m.external}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono font-semibold tabular-nums text-[#0F2137]">
                        {m.total}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono font-semibold text-[#0F2137]">
                        {m.grade}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </section>

          {/* Recent Attendance Log */}
          <section className="surface-card overflow-hidden">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-semibold text-[#0F2137]">
                Recent Attendance Log
              </h2>
            </div>
            <div className="divide-y divide-slate-100 max-h-[340px] overflow-y-auto">
              {recentDates.map((entry) => (
                <div
                  key={entry.date}
                  className="flex items-center justify-between px-5 py-2.5 text-sm"
                >
                  <span className="font-mono text-xs text-slate-700 tabular-nums">
                    {formatReadableDate(entry.date)}
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      entry.status === 'Present'
                        ? 'text-[#15803D]'
                        : entry.status === 'Late'
                        ? 'text-[#B45309]'
                        : entry.status === 'Absent'
                        ? 'text-[#B91C1C]'
                        : 'text-slate-400'
                    }`}
                  >
                    {entry.status}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
