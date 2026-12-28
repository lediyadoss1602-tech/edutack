import React, { useState, useEffect } from 'react';
import { Printer, Plus, Trash2, CheckCircle2, Clock } from 'lucide-react';
import { Modal } from './Modal.jsx';
import { PrintHeader, PrintSignatures } from './PrintHeader.jsx';
import { useEduTrack } from '../context/EduTrackContext.jsx';
import {
  formatReadableDate,
  getTodayISO,
  triggerScopedPrint,
} from '../utils/dateUtils.js';

export function TeacherReportViewModal({ report, open, onClose }) {
  const { getDepartmentByIdOrCode } = useEduTrack();
  if (!report) return null;

  const dept = getDepartmentByIdOrCode(report.department);
  const completedCount = report.tasksCompleted?.length || 0;
  const pendingCount = report.pendingTasks?.length || 0;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Teacher Daily Work Report"
      subtitle={`${report.teacherName} (${report.teacherId}) · ${formatReadableDate(report.reportDate)}`}
      maxWidth="max-w-3xl"
      isPrintable
      footer={
        <>
          <button
            type="button"
            onClick={() => triggerScopedPrint(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0F2137] px-4 py-2 text-sm font-medium text-white hover:bg-[#183251] whitespace-nowrap"
          >
            <Printer className="h-4 w-4" />
            Print Report
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            Close
          </button>
        </>
      }
    >
      <PrintHeader
        title="Faculty Daily Work Report"
        departmentName={dept ? `${dept.name} (${dept.code})` : report.department}
        metaItems={[
          { label: 'Teacher ID', value: report.teacherId },
          { label: 'Report Date', value: formatReadableDate(report.reportDate) },
        ]}
      />

      <div className="space-y-5">
        {/* Report Metadata */}
        <dl className="grid grid-cols-2 gap-4 border-b border-slate-200 pb-4 sm:grid-cols-4">
          <div>
            <dt className="text-xs font-medium text-slate-500">Teacher Name</dt>
            <dd className="mt-0.5 text-sm font-semibold text-[#0F2137]">
              {report.teacherName}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Teacher ID</dt>
            <dd className="mt-0.5 font-mono text-sm font-medium text-slate-900">
              {report.teacherId}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Department</dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-900">
              {dept ? `${dept.name} (${dept.code})` : report.department}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Report Date</dt>
            <dd className="mt-0.5 font-mono text-sm font-medium text-slate-900 tabular-nums">
              {formatReadableDate(report.reportDate)}
            </dd>
          </div>
        </dl>

        {/* Task Counts Summary */}
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-3">
            <div className="text-xs text-slate-500">Tasks Assigned</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#0F2137]">
              {report.tasksAssigned}
            </div>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 px-4 py-3">
            <div className="text-xs text-[#15803D]">Tasks Completed</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#15803D]">
              {completedCount}
            </div>
          </div>
          <div className="rounded-lg border border-amber-200 bg-amber-50/60 px-4 py-3">
            <div className="text-xs text-[#B45309]">Pending Tasks</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#B45309]">
              {pendingCount}
            </div>
          </div>
        </div>

        {/* Completed & Pending Listed Separately */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 p-4">
            <h4 className="flex items-center gap-2 text-sm font-semibold text-[#15803D]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Completed Tasks ({completedCount})
            </h4>
            {completedCount > 0 ? (
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                {report.tasksCompleted.map((task, idx) => (
                  <li key={idx} className="flex items-start gap-2 leading-snug">
                    <span className="mt-0.5 font-mono text-xs text-slate-400 tabular-nums">
                      {idx + 1}.
                    </span>
                    <span>{task}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2.5 text-sm text-slate-500">No completed tasks recorded.</p>
            )}
          </div>

          <div className="rounded-lg border border-slate-200 p-4">
            <h4 className="flex items-center gap-2 text-sm font-semibold text-[#B45309]">
              <Clock className="h-4 w-4 shrink-0" />
              Pending Tasks ({pendingCount})
            </h4>
            {pendingCount > 0 ? (
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                {report.pendingTasks.map((task, idx) => (
                  <li key={idx} className="flex items-start gap-2 leading-snug">
                    <span className="mt-0.5 font-mono text-xs text-slate-400 tabular-nums">
                      {idx + 1}.
                    </span>
                    <span>{task}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2.5 text-sm text-slate-500">All assigned tasks completed.</p>
            )}
          </div>
        </div>

        {/* Work Description & Remarks */}
        <div className="space-y-4 border-t border-slate-200 pt-4">
          <div>
            <h4 className="text-xs font-semibold text-slate-500">Work Description</h4>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
              {report.workDescription || '—'}
            </p>
          </div>
          <div>
            <h4 className="text-xs font-semibold text-slate-500">Remarks</h4>
            <p className="mt-1 text-sm text-slate-700">
              {report.remarks || 'No additional remarks.'}
            </p>
          </div>
        </div>
      </div>

      <PrintSignatures leftLabel="Faculty Member" rightLabel="Head of Department (HOD)" />
    </Modal>
  );
}

export function TeacherReportFormModal({
  open,
  onClose,
  lockedTeacher = null,
}) {
  const { teachers, addTeacherReport } = useEduTrack();
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [reportDate, setReportDate] = useState(getTodayISO());
  const [completedList, setCompletedList] = useState(['']);
  const [pendingList, setPendingList] = useState(['']);
  const [workDescription, setWorkDescription] = useState('');
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setSelectedTeacherId(lockedTeacher?.teacherId || teachers[0]?.teacherId || '');
    setReportDate(getTodayISO());
    setCompletedList(['']);
    setPendingList(['']);
    setWorkDescription('');
    setRemarks('');
  }, [open, lockedTeacher, teachers]);

  const activeTeacher =
    lockedTeacher || teachers.find((t) => t.teacherId === selectedTeacherId);

  const updateListItem = (setter, index, value) => {
    setter((prev) => prev.map((item, idx) => (idx === index ? value : item)));
  };

  const removeListItem = (setter, index) => {
    setter((prev) => (prev.length === 1 ? [''] : prev.filter((_, idx) => idx !== index)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!activeTeacher) {
      setError('Please select a teacher.');
      return;
    }
    const cleanCompleted = completedList.map((t) => t.trim()).filter(Boolean);
    const cleanPending = pendingList.map((t) => t.trim()).filter(Boolean);
    if (cleanCompleted.length === 0 && cleanPending.length === 0) {
      setError('Add at least one completed or pending task.');
      return;
    }
    if (!workDescription.trim()) {
      setError('Please enter a brief work description.');
      return;
    }

    const res = await addTeacherReport({
      teacherId: activeTeacher.teacherId,
      teacherName: activeTeacher.name,
      department: activeTeacher.department,
      reportDate,
      tasksAssigned: cleanCompleted.length + cleanPending.length,
      tasksCompleted: cleanCompleted,
      pendingTasks: cleanPending,
      workDescription: workDescription.trim(),
      remarks: remarks.trim(),
    });
    if (!res?.ok) {
      setError(res?.error || 'Could not submit report.');
      return;
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Submit Daily Work Report"
      subtitle="Log completed tasks, pending items, and daily academic summary."
      maxWidth="max-w-2xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="teacher-report-form"
            className="rounded-lg bg-[#0F2137] px-4 py-2 text-sm font-medium text-white hover:bg-[#183251] whitespace-nowrap"
          >
            Submit Report
          </button>
        </>
      }
    >
      <form id="teacher-report-form" onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-[#B91C1C]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Teacher <span className="text-[#B91C1C]">*</span>
            </span>
            {lockedTeacher ? (
              <input
                type="text"
                readOnly
                value={`${lockedTeacher.name} (${lockedTeacher.teacherId})`}
                className={`${inputClass} bg-slate-50 text-slate-600`}
              />
            ) : (
              <select
                value={selectedTeacherId}
                onChange={(e) => setSelectedTeacherId(e.target.value)}
                className={inputClass}
              >
                {teachers.map((t) => (
                  <option key={t.id} value={t.teacherId}>
                    {t.name} ({t.department} · {t.teacherId})
                  </option>
                ))}
              </select>
            )}
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Report Date <span className="text-[#B91C1C]">*</span>
            </span>
            <input
              type="date"
              value={reportDate}
              onChange={(e) => setReportDate(e.target.value)}
              className={`${inputClass} font-mono`}
              required
            />
          </label>
        </div>

        {/* Completed Tasks */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#15803D]">
              Tasks Completed
            </span>
            <button
              type="button"
              onClick={() => setCompletedList((prev) => [...prev, ''])}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0F2137] hover:underline"
            >
              <Plus className="h-3.5 w-3.5" /> Add Task
            </button>
          </div>
          {completedList.map((val, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={val}
                onChange={(e) => updateListItem(setCompletedList, idx, e.target.value)}
                placeholder={`Completed task ${idx + 1}`}
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => removeListItem(setCompletedList, idx)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:bg-red-50 hover:text-[#B91C1C]"
                aria-label="Remove completed task"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Pending Tasks */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#B45309]">
              Pending Tasks
            </span>
            <button
              type="button"
              onClick={() => setPendingList((prev) => [...prev, ''])}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0F2137] hover:underline"
            >
              <Plus className="h-3.5 w-3.5" /> Add Pending Item
            </button>
          </div>
          {pendingList.map((val, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={val}
                onChange={(e) => updateListItem(setPendingList, idx, e.target.value)}
                placeholder={`Pending task ${idx + 1} (leave empty if none)`}
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => removeListItem(setPendingList, idx)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:bg-red-50 hover:text-[#B91C1C]"
                aria-label="Remove pending task"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">
            Work Description <span className="text-[#B91C1C]">*</span>
          </span>
          <textarea
            rows={3}
            value={workDescription}
            onChange={(e) => setWorkDescription(e.target.value)}
            placeholder="Summarize lectures delivered, lab sessions, evaluations, and student mentoring conducted today."
            className={inputClass}
            required
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">
            Remarks
          </span>
          <input
            type="text"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Optional notes for the HOD / Admin"
            className={inputClass}
          />
        </label>
      </form>
    </Modal>
  );
}

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#23466E] focus:outline-none';
