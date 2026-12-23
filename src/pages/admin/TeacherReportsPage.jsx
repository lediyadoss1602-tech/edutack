import React, { useMemo, useState } from 'react';
import { Eye, Printer, Plus, Trash2, RotateCcw, ClipboardList } from 'lucide-react';
import { useEduTrack } from '../../context/EduTrackContext.jsx';
import {
  TeacherReportViewModal,
  TeacherReportFormModal,
} from '../../components/TeacherReportModals.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { PrintHeader, PrintSignatures } from '../../components/PrintHeader.jsx';
import { formatReadableDate, triggerScopedPrint } from '../../utils/dateUtils.js';

export function TeacherReportsPage() {
  const {
    teacherReports,
    teachers,
    departments,
    deleteTeacherReport,
  } = useEduTrack();

  const [teacherFilter, setTeacherFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('');

  const [viewReport, setViewReport] = useState(null);
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    return teacherReports
      .filter((r) => {
        if (deptFilter !== 'ALL' && r.department !== deptFilter) return false;
        if (teacherFilter !== 'ALL' && r.teacherId !== teacherFilter) return false;
        if (dateFilter && r.reportDate !== dateFilter) return false;
        return true;
      })
      .sort((a, b) => (a.reportDate < b.reportDate ? 1 : -1));
  }, [teacherReports, deptFilter, teacherFilter, dateFilter]);

  const summary = useMemo(() => {
    return filtered.reduce(
      (acc, r) => {
        acc.reports += 1;
        acc.assigned += Number(r.tasksAssigned) || 0;
        acc.completed += r.tasksCompleted?.length || 0;
        acc.pending += r.pendingTasks?.length || 0;
        return acc;
      },
      { reports: 0, assigned: 0, completed: 0, pending: 0 }
    );
  }, [filtered]);

  const teacherOptions = useMemo(() => {
    if (deptFilter === 'ALL') return teachers;
    return teachers.filter((t) => t.department === deptFilter);
  }, [teachers, deptFilter]);

  const handleResetFilters = () => {
    setTeacherFilter('ALL');
    setDeptFilter('ALL');
    setDateFilter('');
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F2137]">
            Teacher Daily Work Reports
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track daily tasks assigned, completed, and pending across all departments.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => triggerScopedPrint(false)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Printer className="h-4 w-4" />
            Print Summary
          </button>
          <button
            type="button"
            onClick={() => setIsSubmitOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0F2137] px-4 py-2 text-sm font-medium text-white hover:bg-[#183251] whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            Submit Daily Report
          </button>
        </div>
      </div>

      {/* Daily Activity Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Reports Shown</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#0F2137]">
            {summary.reports}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Tasks Assigned</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#0F2137]">
            {summary.assigned}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-[#15803D]">Tasks Completed</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#15803D]">
            {summary.completed}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-[#B45309]">Pending Tasks</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#B45309]">
            {summary.pending}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="no-print grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <select
          value={deptFilter}
          onChange={(e) => {
            setDeptFilter(e.target.value);
            setTeacherFilter('ALL');
          }}
          aria-label="Filter reports by department"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#23466E] focus:outline-none"
        >
          <option value="ALL">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.code}>
              {d.code} – {d.name}
            </option>
          ))}
        </select>

        <select
          value={teacherFilter}
          onChange={(e) => setTeacherFilter(e.target.value)}
          aria-label="Filter reports by teacher"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#23466E] focus:outline-none"
        >
          <option value="ALL">All Teachers</option>
          {teacherOptions.map((t) => (
            <option key={t.id} value={t.teacherId}>
              {t.name} ({t.teacherId})
            </option>
          ))}
        </select>

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          aria-label="Filter reports by date"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-800 focus:border-[#23466E] focus:outline-none"
        />

        <button
          type="button"
          onClick={handleResetFilters}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-4 w-4" />
          Clear Filters
        </button>
      </div>

      <PrintHeader
        title="Teacher Daily Work Reports Summary"
        departmentName={deptFilter === 'ALL' ? 'All Departments' : deptFilter}
        metaItems={[
          { label: 'Date Filter', value: dateFilter ? formatReadableDate(dateFilter) : 'All Dates' },
          { label: 'Reports', value: summary.reports },
          { label: 'Completed', value: summary.completed },
          { label: 'Pending', value: summary.pending },
        ]}
      />

      {/* Reports Table */}
      <div className="print-surface rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="table-scroll overflow-x-auto">
          <table className="print-table w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Teacher</th>
                <th className="px-4 py-3">Dept</th>
                <th className="px-4 py-3 text-right">Assigned</th>
                <th className="px-4 py-3 text-right">Completed</th>
                <th className="px-4 py-3 text-right">Pending</th>
                <th className="px-4 py-3">Work Summary</th>
                <th className="no-print px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-14 text-center">
                    <ClipboardList className="mx-auto h-9 w-9 text-slate-300" />
                    <div className="mt-3 text-sm font-semibold text-[#0F2137]">
                      {teachers.length === 0
                        ? 'Add a teacher first to log daily reports'
                        : 'No daily work reports yet'}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {teachers.length === 0
                        ? 'Once you add teachers, they can sign in with their email ID and submit daily reports.'
                        : 'Submitted reports from faculty will appear here for review and printing.'}
                    </p>
                    {teachers.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setIsSubmitOpen(true)}
                        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#0F2137] px-4 py-2 text-sm font-medium text-white hover:bg-[#183251]"
                      >
                        <Plus className="h-4 w-4" />
                        Submit Daily Report
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filtered.map((rep) => (
                  <tr key={rep.id} className="transition-colors hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                      {formatReadableDate(rep.reportDate)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900 whitespace-nowrap">
                        {rep.teacherName}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        {rep.teacherId}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-700 whitespace-nowrap">
                      {rep.department}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-medium text-slate-700 tabular-nums">
                      {rep.tasksAssigned}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-[#15803D] tabular-nums">
                      {rep.tasksCompleted?.length || 0}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-[#B45309] tabular-nums">
                      {rep.pendingTasks?.length || 0}
                    </td>
                    <td className="px-4 py-3 text-slate-600 max-w-[260px]">
                      <div className="truncate">{rep.workDescription}</div>
                      {rep.remarks && (
                        <div className="truncate text-xs text-slate-400">
                          Remark: {rep.remarks}
                        </div>
                      )}
                    </td>
                    <td className="no-print px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewReport(rep)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-[#23466E] hover:bg-slate-100 hover:text-[#0F2137]"
                          title="View complete report"
                          aria-label={`View report for ${rep.teacherName}`}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setViewReport(rep);
                            setTimeout(() => triggerScopedPrint(true), 140);
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-[#23466E] hover:bg-slate-100 hover:text-[#0F2137]"
                          title="Print individual report"
                          aria-label={`Print report for ${rep.teacherName}`}
                        >
                          <Printer className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(rep)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-red-300 hover:bg-red-50 hover:text-[#B91C1C]"
                          title="Delete report"
                          aria-label={`Delete report for ${rep.teacherName}`}
                        >
                          <Trash2 className="h-4 w-4" />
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

      <PrintSignatures leftLabel="Academic Coordinator" rightLabel="Principal" />

      <TeacherReportViewModal
        report={viewReport}
        open={Boolean(viewReport)}
        onClose={() => setViewReport(null)}
      />

      <TeacherReportFormModal
        open={isSubmitOpen}
        onClose={() => setIsSubmitOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteTeacherReport(deleteTarget.id);
        }}
        title="Delete Teacher Report"
        message={
          deleteTarget
            ? `Delete the daily report submitted by ${deleteTarget.teacherName} on ${formatReadableDate(deleteTarget.reportDate)}?`
            : ''
        }
      />
    </div>
  );
}
