import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Printer, Eye } from 'lucide-react';
import { useEduTrack } from '../../context/EduTrackContext.jsx';
import { Modal } from '../../components/Modal.jsx';
import { PrintHeader, PrintSignatures } from '../../components/PrintHeader.jsx';
import {
  getAcademicYears,
  getCurrentMonthRange,
  getCurrentYearMonth,
  getMonthRange,
  getTodayISO,
  getYearLabel,
  formatReadableDate,
  formatMonthLabel,
  computeStudentAttendance,
  triggerScopedPrint,
} from '../../utils/dateUtils.js';

export function AttendanceReportsPage() {
  const [searchParams] = useSearchParams();
  const {
    departments,
    students,
    attendance,
    college,
  } = useEduTrack();

  const initialDept = searchParams.get('dept') || departments[0]?.code || 'CSE';
  const defaultMonthRange = getCurrentMonthRange();

  const [selectedDept, setSelectedDept] = useState(initialDept);
  const [academicYear, setAcademicYear] = useState(college.academicYear || '2026-2027');
  const [yearFilter, setYearFilter] = useState('ALL');
  const [sectionFilter, setSectionFilter] = useState('ALL');

  const [reportMode, setReportMode] = useState('range'); // 'daily' | 'monthly' | 'range'
  const [singleDate, setSingleDate] = useState(getTodayISO());
  const [selectedMonth, setSelectedMonth] = useState(getCurrentYearMonth());
  const [startDate, setStartDate] = useState(defaultMonthRange.startDate);
  const [endDate, setEndDate] = useState(defaultMonthRange.endDate);

  const [previewOpen, setPreviewOpen] = useState(false);

  // Sync if URL query param changes
  useEffect(() => {
    const qDept = searchParams.get('dept');
    if (qDept && departments.some((d) => d.code === qDept)) {
      setSelectedDept(qDept);
    }
  }, [searchParams, departments]);

  // Effective date range based on reportMode
  const activeRange = useMemo(() => {
    if (reportMode === 'daily') {
      return {
        start: singleDate,
        end: singleDate,
        label: formatReadableDate(singleDate),
      };
    }
    if (reportMode === 'monthly') {
      const m = getMonthRange(selectedMonth);
      return {
        start: m.startDate,
        end: m.endDate,
        label: `${formatMonthLabel(selectedMonth)} (${formatReadableDate(m.startDate)} – ${formatReadableDate(m.endDate)})`,
      };
    }
    return {
      start: startDate,
      end: endDate,
      label: `${formatReadableDate(startDate)} – ${formatReadableDate(endDate)}`,
    };
  }, [reportMode, singleDate, selectedMonth, startDate, endDate]);

  const deptObj = useMemo(
    () => departments.find((d) => d.code === selectedDept) || null,
    [departments, selectedDept]
  );

  // STRICT department-only student list
  const deptStudents = useMemo(() => {
    return students
      .filter((s) => s.department === selectedDept)
      .filter((s) => (yearFilter === 'ALL' ? true : String(s.year) === yearFilter))
      .filter((s) => (sectionFilter === 'ALL' ? true : s.section === sectionFilter))
      .sort((a, b) => a.registerNumber.localeCompare(b.registerNumber));
  }, [students, selectedDept, yearFilter, sectionFilter]);

  const reportRows = useMemo(() => {
    return deptStudents.map((student, idx) => {
      const stats = computeStudentAttendance(
        student.id,
        attendance,
        activeRange.start,
        activeRange.end
      );
      const dayStatus =
        reportMode === 'daily'
          ? attendance[singleDate]?.[student.id] || 'Not Marked'
          : null;
      return {
        sno: idx + 1,
        student,
        ...stats,
        dayStatus,
      };
    });
  }, [deptStudents, attendance, activeRange.start, activeRange.end, reportMode, singleDate]);

  const summary = useMemo(() => {
    if (reportRows.length === 0) {
      return {
        students: 0,
        maxWorkingDays: 0,
        totalPresent: 0,
        totalAbsent: 0,
        totalLate: 0,
        avgPct: 0,
      };
    }
    const maxWorkingDays = Math.max(
      ...reportRows.map((r) => r.totalWorkingDays),
      0
    );
    const totalPresent = reportRows.reduce((a, r) => a + r.presentDays, 0);
    const totalAbsent = reportRows.reduce((a, r) => a + r.absentDays, 0);
    const totalLate = reportRows.reduce((a, r) => a + r.lateDays, 0);
    const avgPct =
      Math.round(
        (reportRows.reduce((a, r) => a + r.percentage, 0) / reportRows.length) * 10
      ) / 10;
    return {
      students: reportRows.length,
      maxWorkingDays,
      totalPresent,
      totalAbsent,
      totalLate,
      avgPct,
    };
  }, [reportRows]);

  const printMetaItems = [
    { label: 'Academic Year', value: academicYear },
    { label: 'Year', value: yearFilter === 'ALL' ? 'All Years' : getYearLabel(yearFilter) },
    { label: 'Section', value: sectionFilter === 'ALL' ? 'All' : sectionFilter },
    { label: 'Period', value: activeRange.label },
  ];

  const reportTitle =
    reportMode === 'daily'
      ? 'Department-Wise Daily Attendance Report'
      : reportMode === 'monthly'
      ? 'Department-Wise Monthly Attendance Report'
      : 'Department-Wise Attendance Report';

  const renderAttendanceTable = (isCompactPrint = false) => (
    <table className="print-table w-full border-collapse text-left text-sm">
      <thead>
        <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
          <th className="px-3.5 py-3 text-center">S.No</th>
          <th className="px-3.5 py-3">Register Number</th>
          <th className="px-3.5 py-3">Student Name</th>
          <th className="px-3.5 py-3">Department</th>
          <th className="px-3.5 py-3">Year</th>
          <th className="px-3.5 py-3">Section</th>
          {reportMode === 'daily' && !isCompactPrint ? (
            <th className="px-3.5 py-3">Status</th>
          ) : null}
          <th className="px-3.5 py-3 text-right">Total Working Days</th>
          <th className="px-3.5 py-3 text-right">Present Days</th>
          <th className="px-3.5 py-3 text-right">Absent Days</th>
          <th className="px-3.5 py-3 text-right">Late</th>
          <th className="px-3.5 py-3 text-right">Attendance %</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {reportRows.length === 0 ? (
          <tr>
            <td colSpan={12} className="px-6 py-12 text-center text-sm text-slate-500">
              No students found for {selectedDept} with the selected year and section filters.
            </td>
          </tr>
        ) : (
          reportRows.map((row) => (
            <tr key={row.student.id} className="transition-colors hover:bg-slate-50/80">
              <td className="px-3.5 py-2.5 text-center font-mono text-xs text-slate-500 tabular-nums">
                {row.sno}
              </td>
              <td className="px-3.5 py-2.5 font-mono text-xs font-semibold text-[#0F2137] whitespace-nowrap">
                {row.student.registerNumber}
              </td>
              <td className="px-3.5 py-2.5 font-semibold text-slate-900 whitespace-nowrap">
                {row.student.name}
              </td>
              <td className="px-3.5 py-2.5 font-medium text-slate-700 whitespace-nowrap">
                {row.student.department}
              </td>
              <td className="px-3.5 py-2.5 text-slate-700 whitespace-nowrap">
                {getYearLabel(row.student.year)}
              </td>
              <td className="px-3.5 py-2.5 text-slate-700 whitespace-nowrap">
                {row.student.section}
              </td>
              {reportMode === 'daily' && !isCompactPrint ? (
                <td
                  className={`px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap ${
                    row.dayStatus === 'Present'
                      ? 'text-[#15803D]'
                      : row.dayStatus === 'Late'
                      ? 'text-[#B45309]'
                      : row.dayStatus === 'Absent'
                      ? 'text-[#B91C1C]'
                      : 'text-slate-400'
                  }`}
                >
                  {row.dayStatus}
                </td>
              ) : null}
              <td className="px-3.5 py-2.5 text-right font-mono text-xs text-slate-700 tabular-nums">
                {row.totalWorkingDays}
              </td>
              <td className="px-3.5 py-2.5 text-right font-mono text-xs font-semibold text-[#15803D] tabular-nums">
                {row.presentDays}
              </td>
              <td className="px-3.5 py-2.5 text-right font-mono text-xs font-semibold text-[#B91C1C] tabular-nums">
                {row.absentDays}
              </td>
              <td className="px-3.5 py-2.5 text-right font-mono text-xs text-[#B45309] tabular-nums">
                {row.lateDays}
              </td>
              <td
                className={`px-3.5 py-2.5 text-right font-mono text-xs font-bold tabular-nums whitespace-nowrap ${
                  row.percentage >= 75
                    ? 'text-[#15803D]'
                    : row.percentage >= 65
                    ? 'text-[#B45309]'
                    : 'text-[#B91C1C]'
                }`}
              >
                {row.percentage.toFixed(1)}%
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F2137]">
            Department-Wise Attendance Reports
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Generate, preview, and print official A4 landscape attendance sheets strictly per department. Attendance is updated by teachers from the Teacher Portal.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#0F2137] bg-white px-4 py-2 text-sm font-medium text-[#0F2137] hover:bg-slate-50 whitespace-nowrap"
          >
            <Eye className="h-4 w-4" />
            Print Preview
          </button>
          <button
            type="button"
            onClick={() => triggerScopedPrint(false)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0F2137] px-4 py-2 text-sm font-medium text-white hover:bg-[#183251] whitespace-nowrap"
          >
            <Printer className="h-4 w-4" />
            Print Attendance
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      <div className="no-print space-y-4 rounded-xl border border-slate-200 bg-white p-5">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              Department
            </span>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className={selectClass}
            >
              {departments.map((d) => (
                <option key={d.id} value={d.code}>
                  {d.code} – {d.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              Academic Year
            </span>
            <select
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className={selectClass}
            >
              {getAcademicYears().map((ay) => (
                <option key={ay} value={ay}>
                  {ay}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              Student Year
            </span>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className={selectClass}
            >
              <option value="ALL">All Years</option>
              <option value="1">I Year</option>
              <option value="2">II Year</option>
              <option value="3">III Year</option>
              <option value="4">IV Year</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              Section
            </span>
            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              className={selectClass}
            >
              <option value="ALL">All Sections</option>
              <option value="A">Section A</option>
              <option value="B">Section B</option>
              <option value="C">Section C</option>
            </select>
          </label>
        </div>

        {/* Report Period Controls */}
        <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              Report Type
            </span>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1">
              {[
                { key: 'daily', label: 'Daily' },
                { key: 'monthly', label: 'Monthly' },
                { key: 'range', label: 'Date Range' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setReportMode(opt.key)}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    reportMode === opt.key
                      ? 'bg-white text-[#0F2137] shadow-sm'
                      : 'text-slate-600 hover:text-[#0F2137]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            {reportMode === 'daily' && (
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Attendance Date
                </span>
                <input
                  type="date"
                  value={singleDate}
                  onChange={(e) => setSingleDate(e.target.value)}
                  className={`${selectClass} font-mono`}
                />
              </label>
            )}
            {reportMode === 'monthly' && (
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Select Month
                </span>
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className={`${selectClass} font-mono`}
                />
              </label>
            )}
            {reportMode === 'range' && (
              <>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                    From Date
                  </span>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className={`${selectClass} font-mono`}
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                    To Date
                  </span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className={`${selectClass} font-mono`}
                  />
                </label>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="no-print grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">
            {selectedDept} Students
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#0F2137]">
            {summary.students}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Working Days</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#0F2137]">
            {summary.maxWorkingDays}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-[#15803D]">Total Present</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#15803D]">
            {summary.totalPresent}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-[#B91C1C]">Total Absent</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#B91C1C]">
            {summary.totalAbsent}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 col-span-2 md:col-span-1">
          <div className="text-xs font-medium text-slate-500">Avg. Attendance</div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#0F2137]">
            {summary.avgPct.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Print Letterhead (shown when printing main page) */}
      <PrintHeader
        title={reportTitle}
        departmentName={
          deptObj ? `${deptObj.name} (${deptObj.code})` : selectedDept
        }
        metaItems={printMetaItems}
      />

      {/* Attendance Table */}
      <div className="print-surface rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/50 px-5 py-3 text-xs text-slate-600">
          <div>
            <span className="font-semibold text-[#0F2137]">
              {deptObj ? `${deptObj.name} (${deptObj.code})` : selectedDept}
            </span>
            <span className="mx-2 text-slate-300">·</span>
            Period: <span className="font-mono tabular-nums">{activeRange.label}</span>
          </div>
          <div className="text-slate-500">
            Late entries ({summary.totalLate}) are included in Present Days percentage calculation.
          </div>
        </div>
        <div className="table-scroll overflow-x-auto">
          {renderAttendanceTable(false)}
        </div>
      </div>

      <PrintSignatures
        leftLabel="Class Advisor"
        rightLabel="Head of Department (HOD)"
      />

      {/* Print Preview Modal (A4 Landscape Preview) */}
      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="A4 Landscape Print Preview"
        subtitle={`${selectedDept} · ${activeRange.label}`}
        maxWidth="max-w-5xl"
        isPrintable
        footer={
          <>
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Close Preview
            </button>
            <button
              type="button"
              onClick={() => triggerScopedPrint(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F2137] px-4 py-2 text-sm font-medium text-white hover:bg-[#183251]"
            >
              <Printer className="h-4 w-4" />
              Print A4 Landscape
            </button>
          </>
        }
      >
        <div className="rounded-lg border border-slate-300 bg-white p-6 shadow-sm">
          <PrintHeader
            alwaysVisible
            title={reportTitle}
            departmentName={
              deptObj ? `${deptObj.name} (${deptObj.code})` : selectedDept
            }
            metaItems={printMetaItems}
          />
          <div className="overflow-x-auto">
            {renderAttendanceTable(true)}
          </div>
          <div className="mt-4 flex flex-wrap justify-between gap-2 text-xs text-slate-600">
            <span>
              Total Students: <strong className="font-mono">{summary.students}</strong>
            </span>
            <span>
              Average Attendance:{' '}
              <strong className="font-mono">{summary.avgPct.toFixed(1)}%</strong>
            </span>
            <span>
              Total Late Arrivals: <strong className="font-mono">{summary.totalLate}</strong>
            </span>
          </div>
          <PrintSignatures
            alwaysVisible
            leftLabel="Class Advisor"
            rightLabel="Head of Department (HOD)"
          />
        </div>
      </Modal>
    </div>
  );
}

const selectClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#23466E] focus:outline-none';
