import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LogOut,
  LayoutDashboard,
  User,
  CalendarCheck,
  BookOpen,
  Printer,
  X,
  AlertCircle,
  Loader2,
  GraduationCap,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Building2,
} from 'lucide-react';
import { CollegeCrest } from '../../components/CollegeCrest.jsx';
import { CircularProgress } from '../../components/dashboard/CircularProgress.jsx';
import { useEduTrack } from '../../context/EduTrackContext.jsx';
import { formatReadableDate, getYearLabel } from '../../utils/dateUtils.js';

function triggerStudentPrint() {
  document.body.classList.add('printing-student');
  const cleanup = () => {
    document.body.classList.remove('printing-student');
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  requestAnimationFrame(() => {
    setTimeout(() => {
      window.print();
    }, 120);
  });
}

function StudentPrintHeader({ college, title, generatedAt }) {
  return (
    <header className="student-print-block border-b-2 border-black pb-3 mb-4 text-black">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border-2 border-black text-black">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-black leading-tight">
              EduTrack
            </h1>
            <p className="text-xs font-semibold text-black">{college.name}</p>
            <p className="text-[11px] text-neutral-700">{college.address}</p>
          </div>
        </div>
        <div className="text-right text-[11px] text-black shrink-0">
          <div className="font-bold uppercase tracking-wide">{title}</div>
          <div className="mt-0.5 font-mono tabular-nums">
            Generated: {generatedAt}
          </div>
        </div>
      </div>
    </header>
  );
}

function StudentInfoBlock({ student, dept, college }) {
  return (
    <div className="student-print-block mb-4 rounded border border-black p-3 text-xs text-black">
      <div className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
        <div>
          <span className="text-neutral-600 block">Student Name</span>
          <span className="font-bold text-black">{student.name}</span>
        </div>
        <div>
          <span className="text-neutral-600 block">Register Number</span>
          <span className="font-mono font-bold text-black">{student.registerNumber}</span>
        </div>
        <div>
          <span className="text-neutral-600 block">Department</span>
          <span className="font-bold text-black">
            {dept ? `${dept.name} (${dept.code})` : student.department}
          </span>
        </div>
        <div>
          <span className="text-neutral-600 block">Academic Year</span>
          <span className="font-mono font-bold text-black">{college.academicYear}</span>
        </div>
        <div>
          <span className="text-neutral-600 block">Year of Study</span>
          <span className="font-bold text-black">
            {getYearLabel(student.year)} – Section {student.section}
          </span>
        </div>
        <div>
          <span className="text-neutral-600 block">Email ID</span>
          <span className="font-medium text-black break-all">{student.email}</span>
        </div>
      </div>
    </div>
  );
}

function StudentAttendancePrintModal({
  open,
  onClose,
  student,
  dept,
  college,
  stats,
  historyRows,
  subjectWiseRows,
}) {
  const generatedAt = useMemo(
    () =>
      new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    [open]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open || !student) return null;

  return (
    <div
      className="student-print-root fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/65 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Student Attendance Report Print Preview"
    >
      <div className="student-print-sheet flex max-h-[92vh] w-full max-w-3xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Screen Toolbar */}
        <div className="no-print flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
          <div>
            <h2 className="font-display text-base font-bold text-[#172B4D]">
              Attendance Report (A4 Print Preview)
            </h2>
            <p className="text-xs text-slate-500">
              {student.name} · {student.registerNumber}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={triggerStudentPrint}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#172B4D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#315EAA]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
              aria-label="Close print preview"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable A4 Content */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 bg-white text-black">
          <StudentPrintHeader
            college={college}
            title="Attendance Report"
            generatedAt={generatedAt}
          />

          <StudentInfoBlock student={student} dept={dept} college={college} />

          {/* Attendance Summary */}
          <section className="student-print-block mb-5">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-black">
              Attendance Summary
            </h3>
            <table className="student-print-table w-full border-collapse text-center text-xs">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-black px-3 py-2 font-bold">Total Working Days</th>
                  <th className="border border-black px-3 py-2 font-bold">Total Days Present</th>
                  <th className="border border-black px-3 py-2 font-bold">Total Days Absent</th>
                  <th className="border border-black px-3 py-2 font-bold">Late Arrivals</th>
                  <th className="border border-black px-3 py-2 font-bold">Attendance %</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-black px-3 py-2 font-mono font-bold tabular-nums">
                    {stats.totalWorkingDays}
                  </td>
                  <td className="border border-black px-3 py-2 font-mono font-bold tabular-nums">
                    {stats.presentDays}
                  </td>
                  <td className="border border-black px-3 py-2 font-mono font-bold tabular-nums">
                    {stats.absentDays}
                  </td>
                  <td className="border border-black px-3 py-2 font-mono tabular-nums">
                    {stats.lateDays}
                  </td>
                  <td className="border border-black px-3 py-2 font-mono font-bold tabular-nums">
                    {stats.totalWorkingDays > 0 ? `${stats.percentage.toFixed(1)}%` : '—'}
                  </td>
                </tr>
              </tbody>
            </table>
          </section>

          {/* Subject-wise Attendance (only shows real data if present in database) */}
          <section className="student-print-block mb-5">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-black">
              Subject-Wise Attendance
            </h3>
            {subjectWiseRows.length > 0 ? (
              <table className="student-print-table w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-black px-3 py-2 font-bold">Subject Name</th>
                    <th className="border border-black px-3 py-2 text-right font-bold">Total Classes</th>
                    <th className="border border-black px-3 py-2 text-right font-bold">Attended</th>
                    <th className="border border-black px-3 py-2 text-right font-bold">Absent</th>
                    <th className="border border-black px-3 py-2 text-right font-bold">Attendance %</th>
                  </tr>
                </thead>
                <tbody>
                  {subjectWiseRows.map((row) => (
                    <tr key={row.subject}>
                      <td className="border border-black px-3 py-1.5">{row.subject}</td>
                      <td className="border border-black px-3 py-1.5 text-right font-mono tabular-nums">
                        {row.total}
                      </td>
                      <td className="border border-black px-3 py-1.5 text-right font-mono tabular-nums">
                        {row.attended}
                      </td>
                      <td className="border border-black px-3 py-1.5 text-right font-mono tabular-nums">
                        {row.absent}
                      </td>
                      <td className="border border-black px-3 py-1.5 text-right font-mono font-bold tabular-nums">
                        {row.total > 0 ? `${row.percentage.toFixed(1)}%` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="rounded border border-black px-3 py-2.5 text-[11px] text-neutral-700">
                Attendance in this EduTrack database is recorded on a daily basis (overall per date).
                No separate subject-wise attendance entries exist for this student.
              </div>
            )}
          </section>

          {/* Complete Attendance History Table */}
          <section>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-black">
              Complete Attendance History ({historyRows.length} Record{historyRows.length === 1 ? '' : 's'})
            </h3>
            {historyRows.length === 0 ? (
              <div className="rounded border border-black px-4 py-6 text-center text-xs text-neutral-700">
                No attendance records have been marked for this student yet.
              </div>
            ) : (
              <table className="student-print-table w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-black px-3 py-2 w-14 text-center font-bold">S.No</th>
                    <th className="border border-black px-3 py-2 font-bold">Date</th>
                    <th className="border border-black px-3 py-2 font-bold">Subject / Session</th>
                    <th className="border border-black px-3 py-2 text-center font-bold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {historyRows.map((entry, idx) => (
                    <tr key={`${entry.date}-${idx}`}>
                      <td className="border border-black px-3 py-1.5 text-center font-mono tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="border border-black px-3 py-1.5 font-mono tabular-nums">
                        {formatReadableDate(entry.date)}
                      </td>
                      <td className="border border-black px-3 py-1.5">
                        {entry.subject || 'Daily Class Attendance'}
                      </td>
                      <td className="border border-black px-3 py-1.5 text-center font-semibold">
                        {entry.status === 'Late' ? 'Present (Late)' : entry.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          {/* Signature Footer */}
          <div className="student-print-block mt-10 grid grid-cols-2 gap-10 pt-4 text-center text-xs text-black">
            <div>
              <div className="h-10 border-b border-dashed border-black" />
              <div className="mt-1.5 font-bold">Student Signature</div>
            </div>
            <div>
              <div className="h-10 border-b border-dashed border-black" />
              <div className="mt-1.5 font-bold">Class Advisor / HOD</div>
            </div>
          </div>

          <p className="mt-6 text-center text-[10px] text-neutral-600">
            Note: Late arrivals are counted toward attended days in the attendance percentage calculation.
          </p>
        </div>
      </div>
    </div>
  );
}

function StudentMarksPrintModal({
  open,
  onClose,
  student,
  dept,
  college,
  marksSummary,
}) {
  const generatedAt = useMemo(
    () =>
      new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    [open]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open || !student) return null;
  const marks = Array.isArray(student.marks) ? student.marks : [];

  return (
    <div
      className="student-print-root fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/65 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Student Academic Marksheet Print Preview"
    >
      <div className="student-print-sheet flex max-h-[92vh] w-full max-w-3xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Screen Toolbar */}
        <div className="no-print flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
          <div>
            <h2 className="font-display text-base font-bold text-[#172B4D]">
              Academic Marksheet (A4 Print Preview)
            </h2>
            <p className="text-xs text-slate-500">
              {student.name} · {student.registerNumber}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={triggerStudentPrint}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#172B4D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#315EAA]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
              aria-label="Close print preview"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable A4 Marksheet */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 bg-white text-black">
          <StudentPrintHeader
            college={college}
            title="Academic Marksheet"
            generatedAt={generatedAt}
          />

          <StudentInfoBlock student={student} dept={dept} college={college} />

          {/* Marks Table */}
          <section className="mb-5">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-black">
              Subject-Wise Marks Details
            </h3>
            {marks.length === 0 ? (
              <div className="rounded border border-black px-4 py-8 text-center text-xs text-neutral-700">
                Marks have not been published for this student yet.
              </div>
            ) : (
              <table className="student-print-table w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-black px-2.5 py-2 w-12 text-center font-bold">S.No</th>
                    <th className="border border-black px-3 py-2 font-bold">Subject Name</th>
                    <th className="border border-black px-2.5 py-2 text-right font-bold">Internal (50)</th>
                    <th className="border border-black px-2.5 py-2 text-right font-bold">External (50)</th>
                    <th className="border border-black px-2.5 py-2 text-right font-bold">Total</th>
                    <th className="border border-black px-2.5 py-2 text-right font-bold">Max Marks</th>
                    {marksSummary.hasGrades && (
                      <th className="border border-black px-2.5 py-2 text-center font-bold">Grade / Result</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {marks.map((m, idx) => {
                    const maxMarks = Number(m.maxMarks) || 100;
                    const internalVal = m.internal !== undefined && m.internal !== '' ? m.internal : '—';
                    const externalVal = m.external !== undefined && m.external !== '' ? m.external : '—';
                    const totalVal =
                      m.total !== undefined && m.total !== ''
                        ? m.total
                        : (Number(m.internal) || 0) + (Number(m.external) || 0);
                    return (
                      <tr key={`${m.subject}-${idx}`}>
                        <td className="border border-black px-2.5 py-2 text-center font-mono tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="border border-black px-3 py-2 font-medium">{m.subject}</td>
                        <td className="border border-black px-2.5 py-2 text-right font-mono tabular-nums">
                          {internalVal}
                        </td>
                        <td className="border border-black px-2.5 py-2 text-right font-mono tabular-nums">
                          {externalVal}
                        </td>
                        <td className="border border-black px-2.5 py-2 text-right font-mono font-bold tabular-nums">
                          {totalVal}
                        </td>
                        <td className="border border-black px-2.5 py-2 text-right font-mono tabular-nums">
                          {maxMarks}
                        </td>
                        {marksSummary.hasGrades && (
                          <td className="border border-black px-2.5 py-2 text-center font-mono font-bold">
                            {m.grade || '—'}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>

          {/* Overall Performance Summary */}
          {marks.length > 0 && (
            <section className="student-print-block mb-6">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-black">
                Overall Performance Summary
              </h3>
              <table className="student-print-table w-full border-collapse text-center text-xs">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-black px-3 py-2 font-bold">Total Subjects</th>
                    <th className="border border-black px-3 py-2 font-bold">Total Marks Obtained</th>
                    <th className="border border-black px-3 py-2 font-bold">Maximum Marks</th>
                    <th className="border border-black px-3 py-2 font-bold">Overall Percentage</th>
                    {marksSummary.resultStatus && (
                      <th className="border border-black px-3 py-2 font-bold">Result Status</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-black px-3 py-2 font-mono font-bold tabular-nums">
                      {marksSummary.subjectCount}
                    </td>
                    <td className="border border-black px-3 py-2 font-mono font-bold tabular-nums">
                      {marksSummary.totalObtained}
                    </td>
                    <td className="border border-black px-3 py-2 font-mono font-bold tabular-nums">
                      {marksSummary.totalMax}
                    </td>
                    <td className="border border-black px-3 py-2 font-mono font-bold tabular-nums">
                      {marksSummary.percentage.toFixed(1)}%
                    </td>
                    {marksSummary.resultStatus && (
                      <td className="border border-black px-3 py-2 font-bold uppercase">
                        {marksSummary.resultStatus}
                      </td>
                    )}
                  </tr>
                </tbody>
              </table>
            </section>
          )}

          {/* Signatures */}
          <div className="student-print-block mt-12 grid grid-cols-3 gap-6 pt-4 text-center text-xs text-black">
            <div>
              <div className="h-10 border-b border-dashed border-black" />
              <div className="mt-1.5 font-bold">Student</div>
            </div>
            <div>
              <div className="h-10 border-b border-dashed border-black" />
              <div className="mt-1.5 font-bold">Class Advisor</div>
            </div>
            <div>
              <div className="h-10 border-b border-dashed border-black" />
              <div className="mt-1.5 font-bold">Head of Department</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const TABS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'profile', label: 'My Profile', icon: User },
  { key: 'attendance', label: 'Attendance', icon: CalendarCheck },
  { key: 'marks', label: 'Marks', icon: BookOpen },
];

export function StudentPortalPage() {
  const {
    college,
    currentUser,
    logout,
    students,
    attendance,
    isLoading,
    dataError,
    getStudentAttendanceStats,
    getDepartmentByIdOrCode,
  } = useEduTrack();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [printAttendanceOpen, setPrintAttendanceOpen] = useState(false);
  const [printMarksOpen, setPrintMarksOpen] = useState(false);

  // Strict authenticated student match only — never fall back to another student's record
  const student = useMemo(() => {
    if (!currentUser) return null;
    return (
      students.find((s) => currentUser.id && s.id === currentUser.id) ||
      students.find(
        (s) =>
          currentUser.registerNumber &&
          s.registerNumber?.toUpperCase() === currentUser.registerNumber.toUpperCase()
      ) ||
      students.find(
        (s) => currentUser.email && s.email?.toLowerCase() === currentUser.email.toLowerCase()
      ) ||
      null
    );
  }, [students, currentUser]);

  const dept = getDepartmentByIdOrCode(student?.department);
  const stats = useMemo(
    () =>
      student
        ? getStudentAttendanceStats(student.id)
        : { totalWorkingDays: 0, presentDays: 0, absentDays: 0, lateDays: 0, percentage: 0 },
    [student, getStudentAttendanceStats]
  );

  // Complete attendance history for the authenticated student ONLY
  const allAttendanceRows = useMemo(() => {
    if (!student) return [];
    const rows = [];
    Object.keys(attendance || {})
      .sort((a, b) => (a < b ? 1 : -1))
      .forEach((date) => {
        const val = attendance[date]?.[student.id];
        if (!val) return;
        if (typeof val === 'string') {
          rows.push({ date, subject: null, status: val });
        } else if (typeof val === 'object' && val !== null) {
          Object.entries(val).forEach(([subject, status]) => {
            if (status) rows.push({ date, subject, status });
          });
        }
      });
    return rows;
  }, [attendance, student]);

  // Subject-wise breakdown only when subject entries exist in attendance records
  const subjectWiseRows = useMemo(() => {
    const map = {};
    allAttendanceRows.forEach((row) => {
      if (!row.subject) return;
      if (!map[row.subject]) {
        map[row.subject] = { subject: row.subject, total: 0, attended: 0, absent: 0 };
      }
      map[row.subject].total += 1;
      if (row.status === 'Present' || row.status === 'Late') {
        map[row.subject].attended += 1;
      } else if (row.status === 'Absent') {
        map[row.subject].absent += 1;
      }
    });
    return Object.values(map).map((item) => ({
      ...item,
      percentage: item.total > 0 ? Math.round((item.attended / item.total) * 1000) / 10 : 0,
    }));
  }, [allAttendanceRows]);

  // Marks summary computed strictly from existing student marks data
  const marksSummary = useMemo(() => {
    const marks = Array.isArray(student?.marks) ? student.marks : [];
    if (marks.length === 0) {
      return {
        subjectCount: 0,
        totalObtained: 0,
        totalMax: 0,
        percentage: 0,
        hasGrades: false,
        resultStatus: null,
      };
    }
    const totalObtained = marks.reduce((sum, m) => {
      const t =
        m.total !== undefined && m.total !== ''
          ? Number(m.total) || 0
          : (Number(m.internal) || 0) + (Number(m.external) || 0);
      return sum + t;
    }, 0);
    const totalMax = marks.reduce((sum, m) => sum + (Number(m.maxMarks) || 100), 0);
    const percentage = totalMax > 0 ? Math.round((totalObtained / totalMax) * 1000) / 10 : 0;
    const hasGrades = marks.some((m) => Boolean(m.grade && String(m.grade).trim()));
    const resultStatus = hasGrades
      ? marks.some((m) => String(m.grade).trim().toUpperCase() === 'RA')
        ? 'Needs Improvement (RA)'
        : 'Pass'
      : null;

    return {
      subjectCount: marks.length,
      totalObtained,
      totalMax,
      percentage,
      hasGrades,
      resultStatus,
    };
  }, [student]);

  const handleOpenPrintAttendance = useCallback(() => {
    if (isLoading || !student) return;
    setPrintAttendanceOpen(true);
    setTimeout(() => {
      triggerStudentPrint();
    }, 180);
  }, [isLoading, student]);

  const handleOpenPrintMarks = useCallback(() => {
    if (isLoading || !student) return;
    setPrintMarksOpen(true);
    setTimeout(() => {
      triggerStudentPrint();
    }, 180);
  }, [isLoading, student]);

  const handleLogout = async () => {
    await logout();
    navigate('/login?role=student');
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB] p-6">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-4 shadow-sm text-sm font-medium text-[#172B4D]">
          <Loader2 className="h-5 w-5 animate-spin text-[#315EAA]" />
          Loading your student records...
        </div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F7FB] p-6 text-center">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <AlertCircle className="mx-auto h-10 w-10 text-[#B91C1C]" />
          <h1 className="mt-3 font-display text-lg font-bold text-[#172B4D]">
            Student Record Not Found
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            We could not match your login session to an enrolled student record. Please sign in again.
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#172B4D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#315EAA]"
          >
            <LogOut className="h-4 w-4" />
            Return to Login
          </button>
        </div>
      </div>
    );
  }

  const studentInitials =
    (student.name || 'S')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('') || 'S';

  const marksList = Array.isArray(student.marks) ? student.marks : [];

  return (
    <>
      <div className="student-app-shell min-h-screen bg-[#F5F7FB]">
        {/* Header */}
        <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <CollegeCrest className="h-8 w-8" variant="light" />
              <div>
                <div className="font-display text-base font-bold text-[#172B4D] leading-tight">
                  EduTrack
                </div>
                <div className="text-[11px] text-slate-500">Student Portal</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <div className="text-xs font-semibold text-[#172B4D]">{student.name}</div>
                <div className="font-mono text-[11px] text-slate-500">{student.registerNumber}</div>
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
          {dataError && (
            <div
              role="alert"
              className="no-print flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#991B1B]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{dataError}</span>
            </div>
          )}

          {/* Student Hero Banner */}
          <section className="hero-navy rounded-2xl p-6 text-white sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-5">
              <div className="flex items-center gap-4 sm:gap-5">
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 font-display text-lg font-bold text-[#F2B84B] sm:h-16 sm:w-16 sm:text-xl"
                  aria-hidden="true"
                >
                  {studentInitials}
                </div>
                <div>
                  <div className="font-mono text-xs font-semibold text-[#F2B84B]">
                    {student.registerNumber} · {student.department}
                  </div>
                  <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-[28px]">
                    {student.name}
                  </h1>
                  <p className="mt-1 text-sm text-[#EAF2FF]/85">
                    {dept ? dept.name : student.department} · {getYearLabel(student.year)} – Section {student.section}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 flex items-center gap-4">
                <CircularProgress
                  percentage={stats.percentage}
                  hasData={stats.totalWorkingDays > 0}
                  size={84}
                  strokeWidth={8}
                  label="Rate"
                  dark
                />
                <div>
                  <div className="text-[11px] font-medium text-[#EAF2FF]/90">Overall Attendance</div>
                  <div className="mt-0.5 text-xs text-[#F2B84B] font-mono tabular-nums">
                    {stats.presentDays} / {stats.totalWorkingDays} days
                  </div>
                  {stats.totalWorkingDays > 0 && stats.percentage < 75 && (
                    <div className="mt-1 rounded-full bg-red-500/20 border border-red-300/30 px-2 py-0.5 text-[10px] font-semibold text-red-200 inline-block">
                      Below 75% target
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* 4 Main Student Modules Navigation Tabs */}
          <nav
            aria-label="Student portal sections"
            className="no-print flex flex-wrap items-center justify-between gap-3"
          >
            <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-slate-100 p-1">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#172B4D] shadow-xs'
                        : 'text-slate-600 hover:text-[#172B4D]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleOpenPrintAttendance}
                disabled={isLoading || !student}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#172B4D]/25 bg-white px-3.5 py-2 text-xs font-semibold text-[#172B4D] transition-colors hover:bg-[#EAF2FF] disabled:opacity-50 whitespace-nowrap"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Attendance
              </button>
              <button
                type="button"
                onClick={handleOpenPrintMarks}
                disabled={isLoading || !student}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#172B4D] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#315EAA] disabled:opacity-50 whitespace-nowrap"
              >
                <Printer className="h-3.5 w-3.5 text-[#F2B84B]" />
                Print Marks
              </button>
            </div>
          </nav>

          {/* 1. DASHBOARD MODULE */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="surface-card p-5">
                  <div className="text-xs font-medium text-slate-500">Working Days</div>
                  <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#172B4D]">
                    {stats.totalWorkingDays}
                  </div>
                </div>
                <div className="surface-card p-5">
                  <div className="text-xs font-medium text-[#15803D]">Present Days</div>
                  <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#15803D]">
                    {stats.presentDays}
                  </div>
                </div>
                <div className="surface-card p-5">
                  <div className="text-xs font-medium text-[#B91C1C]">Absent Days</div>
                  <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#B91C1C]">
                    {stats.absentDays}
                  </div>
                </div>
                <div className="surface-card p-5">
                  <div className="text-xs font-medium text-[#315EAA]">Marks Average</div>
                  <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#315EAA]">
                    {marksSummary.subjectCount > 0 ? `${marksSummary.percentage.toFixed(1)}%` : '—'}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section className="surface-card overflow-hidden">
                  <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                    <h2 className="text-base font-semibold text-[#172B4D]">Academic Marks</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('marks')}
                      className="text-xs font-semibold text-[#315EAA] hover:underline"
                    >
                      View All
                    </button>
                  </div>
                  <div className="overflow-x-auto">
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
                        {marksList.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                              Marks have not been published yet.
                            </td>
                          </tr>
                        ) : (
                          marksList.map((m) => (
                            <tr key={m.subject}>
                              <td className="px-4 py-2.5 font-medium text-slate-900">{m.subject}</td>
                              <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-600">
                                {m.internal}
                              </td>
                              <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-600">
                                {m.external}
                              </td>
                              <td className="px-3 py-2.5 text-right font-mono font-semibold tabular-nums text-[#172B4D]">
                                {m.total}
                              </td>
                              <td className="px-4 py-2.5 text-right font-mono font-semibold text-[#172B4D]">
                                {m.grade || '—'}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="surface-card overflow-hidden">
                  <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                    <h2 className="text-base font-semibold text-[#172B4D]">Recent Attendance</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('attendance')}
                      className="text-xs font-semibold text-[#315EAA] hover:underline"
                    >
                      Full History
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 max-h-[320px] overflow-y-auto">
                    {allAttendanceRows.length === 0 ? (
                      <div className="px-5 py-10 text-center text-sm text-slate-500">
                        No attendance records marked yet.
                      </div>
                    ) : (
                      allAttendanceRows.slice(0, 12).map((entry, idx) => (
                        <div
                          key={`${entry.date}-${idx}`}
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
                                : 'text-[#B91C1C]'
                            }`}
                          >
                            {entry.status === 'Late' ? 'Present (Late)' : entry.status}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* 2. MY PROFILE MODULE */}
          {activeTab === 'profile' && (
            <section className="surface-card p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#172B4D]">My Profile</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Your enrolled personal and academic information
                  </p>
                </div>
                <span className="rounded-full bg-[#EAF2FF] px-3 py-1 font-mono text-xs font-semibold text-[#315EAA]">
                  Academic Year {college.academicYear}
                </span>
              </div>

              <dl className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <ProfileItem icon={User} label="Full Name" value={student.name} />
                <ProfileItem icon={GraduationCap} label="Register Number" value={student.registerNumber} mono />
                <ProfileItem
                  icon={Building2}
                  label="Department"
                  value={dept ? `${dept.name} (${dept.code})` : student.department}
                />
                <ProfileItem
                  icon={Calendar}
                  label="Year & Section"
                  value={`${getYearLabel(student.year)} – Section ${student.section}`}
                />
                <ProfileItem icon={Mail} label="Email ID" value={student.email} />
                <ProfileItem icon={Phone} label="Phone Number" value={student.phone || '—'} mono />
                <ProfileItem icon={User} label="Gender" value={student.gender || '—'} />
                <ProfileItem
                  icon={Calendar}
                  label="Date of Birth"
                  value={student.dob ? formatReadableDate(student.dob) : '—'}
                  mono
                />
                <div className="sm:col-span-2 lg:col-span-3">
                  <ProfileItem icon={MapPin} label="Address" value={student.address || '—'} />
                </div>
              </dl>
            </section>
          )}

          {/* 3. ATTENDANCE MODULE */}
          {activeTab === 'attendance' && (
            <div className="space-y-6">
              <div className="surface-card flex flex-wrap items-center justify-between gap-4 p-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#172B4D]">
                    Attendance Report
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-500">
                    Complete attendance summary and history for {student.name} ({student.registerNumber})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleOpenPrintAttendance}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#172B4D] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#315EAA] whitespace-nowrap"
                >
                  <Printer className="h-4 w-4 text-[#F2B84B]" />
                  Print Attendance
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="surface-card p-5">
                  <div className="text-xs font-medium text-slate-500">Working Days</div>
                  <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#172B4D]">
                    {stats.totalWorkingDays}
                  </div>
                </div>
                <div className="surface-card p-5">
                  <div className="text-xs font-medium text-[#15803D]">Days Present</div>
                  <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#15803D]">
                    {stats.presentDays}
                  </div>
                </div>
                <div className="surface-card p-5">
                  <div className="text-xs font-medium text-[#B91C1C]">Days Absent</div>
                  <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#B91C1C]">
                    {stats.absentDays}
                  </div>
                </div>
                <div className="surface-card p-5">
                  <div className="text-xs font-medium text-[#315EAA]">Percentage</div>
                  <div
                    className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
                      stats.totalWorkingDays === 0
                        ? 'text-slate-400'
                        : stats.percentage >= 75
                        ? 'text-[#15803D]'
                        : stats.percentage >= 65
                        ? 'text-[#B45309]'
                        : 'text-[#B91C1C]'
                    }`}
                  >
                    {stats.totalWorkingDays > 0 ? `${stats.percentage.toFixed(1)}%` : '—'}
                  </div>
                </div>
              </div>

              <section className="surface-card overflow-hidden">
                <div className="border-b border-slate-200 px-5 py-4">
                  <h3 className="text-base font-semibold text-[#172B4D]">
                    Complete Attendance History ({allAttendanceRows.length})
                  </h3>
                </div>
                <div className="table-scroll overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                        <th className="px-4 py-3 text-center w-16">S.No</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Subject / Session</th>
                        <th className="px-4 py-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {allAttendanceRows.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-6 py-12 text-center text-sm text-slate-500">
                            No attendance records have been recorded for your account yet.
                          </td>
                        </tr>
                      ) : (
                        allAttendanceRows.map((row, idx) => (
                          <tr key={`${row.date}-${idx}`} className="hover:bg-slate-50/70">
                            <td className="px-4 py-2.5 text-center font-mono text-xs text-slate-500 tabular-nums">
                              {idx + 1}
                            </td>
                            <td className="px-4 py-2.5 font-mono text-xs text-[#172B4D] tabular-nums">
                              {formatReadableDate(row.date)}
                            </td>
                            <td className="px-4 py-2.5 text-slate-700">
                              {row.subject || 'Daily Class Attendance'}
                            </td>
                            <td className="px-4 py-2.5 text-right">
                              <span
                                className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                  row.status === 'Present'
                                    ? 'bg-emerald-50 text-[#15803D]'
                                    : row.status === 'Late'
                                    ? 'bg-amber-50 text-[#B45309]'
                                    : 'bg-red-50 text-[#B91C1C]'
                                }`}
                              >
                                {row.status === 'Late' ? 'Present (Late)' : row.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {/* 4. MARKS MODULE */}
          {activeTab === 'marks' && (
            <div className="space-y-6">
              <div className="surface-card flex flex-wrap items-center justify-between gap-4 p-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#172B4D]">
                    Academic Marks
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-500">
                    Subject-wise internal and external marks statement for {student.name}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleOpenPrintMarks}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#172B4D] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#315EAA] whitespace-nowrap"
                >
                  <Printer className="h-4 w-4 text-[#F2B84B]" />
                  Print Marks
                </button>
              </div>

              {marksSummary.subjectCount > 0 && (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div className="surface-card p-5">
                    <div className="text-xs font-medium text-slate-500">Subjects</div>
                    <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#172B4D]">
                      {marksSummary.subjectCount}
                    </div>
                  </div>
                  <div className="surface-card p-5">
                    <div className="text-xs font-medium text-slate-500">Total Obtained</div>
                    <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#172B4D]">
                      {marksSummary.totalObtained}
                    </div>
                  </div>
                  <div className="surface-card p-5">
                    <div className="text-xs font-medium text-slate-500">Maximum Marks</div>
                    <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-700">
                      {marksSummary.totalMax}
                    </div>
                  </div>
                  <div className="surface-card p-5">
                    <div className="text-xs font-medium text-[#315EAA]">Overall %</div>
                    <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#315EAA]">
                      {marksSummary.percentage.toFixed(1)}%
                    </div>
                  </div>
                </div>
              )}

              <section className="surface-card overflow-hidden">
                <div className="table-scroll overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                        <th className="px-4 py-3 text-center w-14">S.No</th>
                        <th className="px-4 py-3">Subject Name</th>
                        <th className="px-4 py-3 text-right">Internal (50)</th>
                        <th className="px-4 py-3 text-right">External (50)</th>
                        <th className="px-4 py-3 text-right">Total</th>
                        <th className="px-4 py-3 text-right">Max Marks</th>
                        {marksSummary.hasGrades && (
                          <th className="px-4 py-3 text-center">Grade</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {marksList.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-6 py-12 text-center text-sm text-slate-500">
                            Marks have not been published yet.
                          </td>
                        </tr>
                      ) : (
                        marksList.map((m, idx) => (
                          <tr key={`${m.subject}-${idx}`} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3 text-center font-mono text-xs text-slate-500 tabular-nums">
                              {idx + 1}
                            </td>
                            <td className="px-4 py-3 font-semibold text-[#172B4D]">{m.subject}</td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">
                              {m.internal ?? '—'}
                            </td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">
                              {m.external ?? '—'}
                            </td>
                            <td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-[#172B4D]">
                              {m.total ?? (Number(m.internal) || 0) + (Number(m.external) || 0)}
                            </td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-600">
                              {Number(m.maxMarks) || 100}
                            </td>
                            {marksSummary.hasGrades && (
                              <td className="px-4 py-3 text-center font-mono font-bold text-[#172B4D]">
                                {m.grade || '—'}
                              </td>
                            )}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}
        </main>
      </div>

      {/* Dedicated A4 Portrait Print Preview Modals */}
      <StudentAttendancePrintModal
        open={printAttendanceOpen}
        onClose={() => setPrintAttendanceOpen(false)}
        student={student}
        dept={dept}
        college={college}
        stats={stats}
        historyRows={allAttendanceRows}
        subjectWiseRows={subjectWiseRows}
      />

      <StudentMarksPrintModal
        open={printMarksOpen}
        onClose={() => setPrintMarksOpen(false)}
        student={student}
        dept={dept}
        college={college}
        marksSummary={marksSummary}
      />
    </>
  );
}

function ProfileItem({ icon: Icon, label, value, mono = false }) {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-[#F5F7FB]/70 p-4">
      <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
        <Icon className="h-3.5 w-3.5 text-[#315EAA]" />
        {label}
      </dt>
      <dd
        className={`mt-1.5 text-sm font-semibold text-[#172B4D] break-words ${
          mono ? 'font-mono tabular-nums' : ''
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
