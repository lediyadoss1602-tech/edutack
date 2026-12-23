import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Printer } from 'lucide-react';
import { Modal } from './Modal.jsx';
import { PrintHeader, PrintSignatures } from './PrintHeader.jsx';
import { useEduTrack } from '../context/EduTrackContext.jsx';
import { getYearLabel, triggerScopedPrint } from '../utils/dateUtils.js';

export function computeGrade(total) {
  if (total >= 90) return 'O';
  if (total >= 80) return 'A+';
  if (total >= 70) return 'A';
  if (total >= 60) return 'B+';
  if (total >= 50) return 'B';
  if (total >= 45) return 'C';
  return 'RA';
}

function clampMark(value, max = 50) {
  if (value === '') return '';
  const n = Number(value);
  if (Number.isNaN(n)) return 0;
  return Math.max(0, Math.min(max, n));
}

export function StudentMarksModal({ student, open, onClose }) {
  const { updateStudentMarks, getDepartmentByIdOrCode } = useEduTrack();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || !student) return;
    setError('');
    if (student.marks && student.marks.length > 0) {
      setRows(
        student.marks.map((m) => ({
          subject: m.subject || '',
          internal: m.internal ?? '',
          external: m.external ?? '',
        }))
      );
    } else {
      setRows([{ subject: '', internal: '', external: '' }]);
    }
  }, [open, student]);

  if (!student) return null;

  const dept = getDepartmentByIdOrCode(student.department);

  const handleRowChange = (idx, field, value) => {
    setError('');
    setRows((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        if (field === 'subject') return { ...row, subject: value };
        return { ...row, [field]: clampMark(value, 50) };
      })
    );
  };

  const handleAddRow = () => {
    setRows((prev) => [...prev, { subject: '', internal: '', external: '' }]);
  };

  const handleRemoveRow = (idx) => {
    setRows((prev) =>
      prev.length === 1
        ? [{ subject: '', internal: '', external: '' }]
        : prev.filter((_, i) => i !== idx)
    );
  };

  const handleSave = (e) => {
    e.preventDefault();
    const cleaned = rows
      .filter((r) => r.subject.trim() !== '')
      .map((r) => {
        const internal = Number(r.internal) || 0;
        const external = Number(r.external) || 0;
        const total = internal + external;
        return {
          subject: r.subject.trim(),
          internal,
          external,
          total,
          grade: computeGrade(total),
        };
      });

    if (cleaned.length === 0) {
      setError('Enter at least one subject name to save marks.');
      return;
    }

    updateStudentMarks(student.id, cleaned);
    onClose();
  };

  const overallTotal = rows.reduce((sum, r) => {
    if (!r.subject.trim()) return sum;
    return sum + (Number(r.internal) || 0) + (Number(r.external) || 0);
  }, 0);
  const subjectCount = rows.filter((r) => r.subject.trim()).length;
  const average = subjectCount > 0 ? Math.round((overallTotal / subjectCount) * 10) / 10 : 0;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit Student Marks"
      subtitle={`${student.name} (${student.registerNumber}) · ${getYearLabel(student.year)} – Section ${student.section}`}
      maxWidth="max-w-3xl"
      isPrintable
      footer={
        <>
          <button
            type="button"
            onClick={() => triggerScopedPrint(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Printer className="h-4 w-4" />
            Print Marksheet
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="student-marks-form"
            className="rounded-lg bg-[#0F2137] px-4 py-2 text-sm font-medium text-white hover:bg-[#183251] whitespace-nowrap"
          >
            Save Marks
          </button>
        </>
      }
    >
      <PrintHeader
        title="Student Internal & External Marks Statement"
        departmentName={dept ? `${dept.name} (${dept.code})` : student.department}
        metaItems={[
          { label: 'Register No', value: student.registerNumber },
          { label: 'Student', value: student.name },
          { label: 'Year / Section', value: `${getYearLabel(student.year)} – ${student.section}` },
        ]}
      />

      <form id="student-marks-form" onSubmit={handleSave} className="space-y-4">
        {error && (
          <div className="no-print rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-[#B91C1C]">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="print-table w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="px-3 py-2.5">Subject Name</th>
                <th className="px-3 py-2.5 w-28 text-right">Internal (50)</th>
                <th className="px-3 py-2.5 w-28 text-right">External (50)</th>
                <th className="px-3 py-2.5 w-24 text-right">Total (100)</th>
                <th className="px-3 py-2.5 w-20 text-center">Grade</th>
                <th className="no-print px-2 py-2.5 w-12 text-center"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row, idx) => {
                const total = (Number(row.internal) || 0) + (Number(row.external) || 0);
                const grade = row.subject.trim() ? computeGrade(total) : '—';
                return (
                  <tr key={idx}>
                    <td className="px-2 py-2">
                      <input
                        type="text"
                        value={row.subject}
                        onChange={(e) => handleRowChange(idx, 'subject', e.target.value)}
                        placeholder="e.g., Data Structures"
                        className="no-print w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-[#23466E] focus:outline-none"
                      />
                      <span className="print-only">{row.subject || '—'}</span>
                    </td>
                    <td className="px-2 py-2 text-right">
                      <input
                        type="number"
                        min={0}
                        max={50}
                        value={row.internal}
                        onChange={(e) => handleRowChange(idx, 'internal', e.target.value)}
                        placeholder="0"
                        className="no-print w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-right font-mono text-sm tabular-nums focus:border-[#23466E] focus:outline-none"
                      />
                      <span className="print-only font-mono">{row.internal === '' ? 0 : row.internal}</span>
                    </td>
                    <td className="px-2 py-2 text-right">
                      <input
                        type="number"
                        min={0}
                        max={50}
                        value={row.external}
                        onChange={(e) => handleRowChange(idx, 'external', e.target.value)}
                        placeholder="0"
                        className="no-print w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-right font-mono text-sm tabular-nums focus:border-[#23466E] focus:outline-none"
                      />
                      <span className="print-only font-mono">{row.external === '' ? 0 : row.external}</span>
                    </td>
                    <td className="px-3 py-2 text-right font-mono font-semibold tabular-nums text-[#0F2137]">
                      {row.subject.trim() ? total : '—'}
                    </td>
                    <td
                      className={`px-3 py-2 text-center font-mono font-semibold ${
                        grade === 'RA'
                          ? 'text-[#B91C1C]'
                          : grade === 'O' || grade === 'A+'
                          ? 'text-[#15803D]'
                          : 'text-[#0F2137]'
                      }`}
                    >
                      {grade}
                    </td>
                    <td className="no-print px-2 py-2 text-center">
                      <button
                        type="button"
                        onClick={() => handleRemoveRow(idx)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-[#B91C1C]"
                        aria-label="Remove subject row"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3">
          <button
            type="button"
            onClick={handleAddRow}
            className="no-print inline-flex items-center gap-1.5 text-sm font-medium text-[#23466E] hover:underline"
          >
            <Plus className="h-4 w-4" />
            Add Subject
          </button>

          <div className="flex items-center gap-6 text-sm">
            <span className="text-slate-600">
              Subjects: <strong className="font-mono text-[#0F2137] tabular-nums">{subjectCount}</strong>
            </span>
            <span className="text-slate-600">
              Total: <strong className="font-mono text-[#0F2137] tabular-nums">{overallTotal}</strong>
            </span>
            <span className="text-slate-600">
              Average: <strong className="font-mono text-[#0F2137] tabular-nums">{average.toFixed(1)}%</strong>
            </span>
          </div>
        </div>
      </form>

      <PrintSignatures leftLabel="Subject Faculty / Advisor" rightLabel="Head of Department (HOD)" />
    </Modal>
  );
}
