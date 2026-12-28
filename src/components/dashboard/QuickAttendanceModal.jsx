import React, { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, CheckCircle2 } from 'lucide-react';
import { Modal } from '../Modal.jsx';
import { useEduTrack } from '../../context/EduTrackContext.jsx';
import {
  dedupeStudents,
  getTodayISO,
  getYearLabel,
  formatReadableDate,
} from '../../utils/dateUtils.js';

export function QuickAttendanceModal({
  open,
  onClose,
  initialDept = 'ALL',
  initialYear = 'ALL',
  initialDate = '',
}) {
  const { departments, students, attendance, saveAttendanceBatch } = useEduTrack();
  const [deptFilter, setDeptFilter] = useState(initialDept);
  const [yearFilter, setYearFilter] = useState(initialYear);
  const [date, setDate] = useState(initialDate || getTodayISO());
  const [draft, setDraft] = useState({});

  useEffect(() => {
    if (!open) return;
    setDeptFilter(initialDept || 'ALL');
    setYearFilter(initialYear || 'ALL');
    setDate(initialDate || getTodayISO());
  }, [open, initialDept, initialYear, initialDate]);

  const filteredStudents = useMemo(() => {
    return dedupeStudents(students)
      .filter((s) => (deptFilter === 'ALL' ? true : s.department === deptFilter))
      .filter((s) => (yearFilter === 'ALL' ? true : String(s.year) === yearFilter))
      .sort((a, b) => a.registerNumber.localeCompare(b.registerNumber));
  }, [students, deptFilter, yearFilter]);

  useEffect(() => {
    if (!open) return;
    const dayMap = attendance[date] || {};
    const next = {};
    filteredStudents.forEach((s) => {
      next[s.id] = dayMap[s.id] || 'Present';
    });
    setDraft(next);
  }, [open, date, attendance, filteredStudents]);

  const counts = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    filteredStudents.forEach((s) => {
      const st = draft[s.id] || 'Present';
      if (st === 'Present') present += 1;
      else if (st === 'Absent') absent += 1;
      else if (st === 'Late') late += 1;
    });
    return { present, absent, late };
  }, [filteredStudents, draft]);

  const handleMarkAll = (status) => {
    const next = {};
    filteredStudents.forEach((s) => {
      next[s.id] = status;
    });
    setDraft((prev) => ({ ...prev, ...next }));
  };

  const handleSave = () => {
    if (filteredStudents.length === 0) return;
    const payload = {};
    filteredStudents.forEach((s) => {
      payload[s.id] = draft[s.id] || 'Present';
    });
    saveAttendanceBatch(date, payload);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Mark Attendance"
      subtitle={`Quick attendance register for ${formatReadableDate(date)}`}
      maxWidth="max-w-3xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={filteredStudents.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0F2137] px-4 py-2 text-sm font-semibold text-white hover:bg-[#183251] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCircle2 className="h-4 w-4" />
            Save Attendance ({filteredStudents.length})
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-600">
              Department
            </span>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#23466E] focus:outline-none"
            >
              <option value="ALL">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.code}>
                  {d.code} – {d.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-600">
              Year
            </span>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#23466E] focus:outline-none"
            >
              <option value="ALL">All Years</option>
              <option value="1">I Year</option>
              <option value="2">II Year</option>
              <option value="3">III Year</option>
              <option value="4">IV Year</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-600">
              Date
            </span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-800 focus:border-[#23466E] focus:outline-none"
            />
          </label>
        </div>

        {filteredStudents.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center">
            <CalendarCheck className="mx-auto h-9 w-9 text-slate-300" />
            <div className="mt-2.5 text-sm font-semibold text-[#0F2137]">
              No students match these filters
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Add a student first or adjust the Department and Year filters above.
            </p>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums">
                <span className="font-semibold text-[#15803D]">
                  Present: {counts.present}
                </span>
                <span className="font-semibold text-[#B91C1C]">
                  Absent: {counts.absent}
                </span>
                <span className="font-semibold text-[#B45309]">
                  Late: {counts.late}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleMarkAll('Present')}
                  className="font-semibold text-[#15803D] hover:underline"
                >
                  All Present
                </button>
                <button
                  type="button"
                  onClick={() => handleMarkAll('Absent')}
                  className="font-semibold text-[#B91C1C] hover:underline"
                >
                  All Absent
                </button>
              </div>
            </div>

            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 max-h-[340px] overflow-y-auto">
              {filteredStudents.map((s) => {
                const current = draft[s.id] || 'Present';
                return (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 hover:bg-slate-50/70"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-[#0F2137] truncate">
                        {s.name}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        {s.registerNumber} · {s.department} · {getYearLabel(s.year)} – {s.section}
                      </div>
                    </div>
                    <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 shrink-0">
                      {['Present', 'Absent', 'Late'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              [s.id]: st,
                            }))
                          }
                          className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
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
          </>
        )}
      </div>
    </Modal>
  );
}
