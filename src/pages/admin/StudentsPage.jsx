import React, { useMemo, useState, useEffect } from 'react';
import {
  Search,
  Eye,
  Printer,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
} from 'lucide-react';
import { useEduTrack } from '../../context/EduTrackContext.jsx';
import { StudentViewModal } from '../../components/StudentModals.jsx';
import { PrintHeader, PrintSignatures } from '../../components/PrintHeader.jsx';
import { getYearLabel, triggerScopedPrint } from '../../utils/dateUtils.js';

const PAGE_SIZE = 10;

export function StudentsPage() {
  const {
    students,
    departments,
    getStudentAttendanceStats,
  } = useEduTrack();

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [yearFilter, setYearFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const [viewStudent, setViewStudent] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (deptFilter !== 'ALL' && s.department !== deptFilter) return false;
      if (yearFilter !== 'ALL' && String(s.year) !== yearFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.registerNumber.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        (s.phone || '').toLowerCase().includes(q)
      );
    });
  }, [students, search, deptFilter, yearFilter]);

  useEffect(() => {
    setPage(1);
  }, [search, deptFilter, yearFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const selectedDeptObj =
    deptFilter === 'ALL'
      ? null
      : departments.find((d) => d.code === deptFilter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F2137]">
            Student Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Showing <span className="font-mono tabular-nums font-medium">{filtered.length}</span> of{' '}
            <span className="font-mono tabular-nums font-medium">{students.length}</span> enrolled students
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => triggerScopedPrint(false)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0F2137] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#183251] whitespace-nowrap"
          >
            <Printer className="h-4 w-4" />
            Print List
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="no-print surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, register number, email, or phone..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#23466E] focus:outline-none"
          />
        </div>

        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          aria-label="Filter by department"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#23466E] focus:outline-none sm:w-52"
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
          aria-label="Filter by year"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#23466E] focus:outline-none sm:w-40"
        >
          <option value="ALL">All Years</option>
          <option value="1">I Year</option>
          <option value="2">II Year</option>
          <option value="3">III Year</option>
          <option value="4">IV Year</option>
        </select>
      </div>

      {/* Print Header */}
      <PrintHeader
        title="Student Master Register"
        departmentName={
          selectedDeptObj
            ? `${selectedDeptObj.name} (${selectedDeptObj.code})`
            : 'All Departments'
        }
        metaItems={[
          { label: 'Year', value: yearFilter === 'ALL' ? 'All Years' : getYearLabel(yearFilter) },
          { label: 'Total Students', value: filtered.length },
        ]}
      />

      {/* Students Table */}
      <div className="print-surface surface-card overflow-hidden">
        <div className="table-scroll overflow-x-auto">
          <table className="print-table w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="px-4 py-3">Reg. No</th>
                <th className="px-4 py-3">Student Name</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Year / Sec</th>
                <th className="px-4 py-3">Email ID</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3 text-right">Attendance</th>
                <th className="no-print px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-14 text-center">
                    <GraduationCap className="mx-auto h-9 w-9 text-slate-300" />
                    <div className="mt-3 text-sm font-semibold text-[#0F2137]">
                      {students.length === 0
                        ? 'No students added yet'
                        : 'No matching student records found'}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {students.length === 0
                        ? 'Teachers can add students from the Teacher Portal after signing in.'
                        : 'Adjust your search or filter criteria to view student records.'}
                    </p>
                  </td>
                </tr>
              ) : (
                // Screen shows paginated rows; print stylesheet renders full filtered list via second hidden tbody
                pageItems.map((student) => {
                  const att = getStudentAttendanceStats(student.id);
                  return (
                    <tr
                      key={student.id}
                      className="no-print transition-colors hover:bg-slate-50/80"
                    >
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0F2137] tabular-nums whitespace-nowrap">
                        {student.registerNumber}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900 whitespace-nowrap">
                          {student.name}
                        </div>
                        <div className="text-xs text-slate-500">{student.gender}</div>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-700 whitespace-nowrap">
                        {student.department}
                      </td>
                      <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                        {getYearLabel(student.year)} · {student.section}
                      </td>
                      <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                        {student.email}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {student.phone || '—'}
                      </td>
                      <td
                        className={`px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                          att.percentage >= 75
                            ? 'text-[#15803D]'
                            : att.percentage >= 65
                            ? 'text-[#B45309]'
                            : 'text-[#B91C1C]'
                        }`}
                      >
                        {att.percentage.toFixed(1)}%
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewStudent(student)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-[#23466E] hover:bg-slate-100 hover:text-[#0F2137]"
                            title="View student profile"
                            aria-label={`View ${student.name}`}
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setViewStudent(student);
                              setTimeout(() => triggerScopedPrint(true), 120);
                            }}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-[#23466E] hover:bg-slate-100 hover:text-[#0F2137]"
                            title="Print student profile"
                            aria-label={`Print ${student.name}`}
                          >
                            <Printer className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>

            {/* Full Filtered Student List for Print */}
            <tbody className="print-only">
              {filtered.map((student) => {
                const att = getStudentAttendanceStats(student.id);
                return (
                  <tr key={`print-${student.id}`}>
                    <td className="font-mono">{student.registerNumber}</td>
                    <td>{student.name}</td>
                    <td>{student.department}</td>
                    <td>
                      {getYearLabel(student.year)} – {student.section}
                    </td>
                    <td>{student.email}</td>
                    <td className="font-mono">{student.phone || '—'}</td>
                    <td className="text-right font-mono">{att.percentage.toFixed(1)}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {filtered.length > PAGE_SIZE && (
          <div className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/50 px-4 py-3 text-xs text-slate-600">
            <div className="tabular-nums">
              Showing{' '}
              <span className="font-semibold text-slate-900">
                {(safePage - 1) * PAGE_SIZE + 1}
              </span>{' '}
              to{' '}
              <span className="font-semibold text-slate-900">
                {Math.min(safePage * PAGE_SIZE, filtered.length)}
              </span>{' '}
              of{' '}
              <span className="font-semibold text-slate-900">{filtered.length}</span>{' '}
              students
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <span className="px-2 font-mono tabular-nums text-slate-700">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage === totalPages}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      <PrintSignatures />

      {/* Modals */}
      <StudentViewModal
        student={viewStudent}
        open={Boolean(viewStudent)}
        onClose={() => setViewStudent(null)}
      />
    </div>
  );
}
