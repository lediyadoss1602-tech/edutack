import React, { useMemo, useState, useEffect } from 'react';
import { Search, BookOpen, ArrowRight } from 'lucide-react';
import { Modal } from '../Modal.jsx';
import { useEduTrack } from '../../context/EduTrackContext.jsx';
import { dedupeStudents, getYearLabel } from '../../utils/dateUtils.js';

export function QuickMarksModal({
  open,
  onClose,
  onSelectStudent,
  initialDept = 'ALL',
  initialYear = 'ALL',
}) {
  const { students, departments } = useEduTrack();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState(initialDept);
  const [yearFilter, setYearFilter] = useState(initialYear);

  useEffect(() => {
    if (!open) return;
    setSearch('');
    setDeptFilter(initialDept || 'ALL');
    setYearFilter(initialYear || 'ALL');
  }, [open, initialDept, initialYear]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dedupeStudents(students)
      .filter((s) => (deptFilter === 'ALL' ? true : s.department === deptFilter))
      .filter((s) => (yearFilter === 'ALL' ? true : String(s.year) === yearFilter))
      .filter((s) => {
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.registerNumber.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        // Put students missing marks first for quick entry
        const aMissing = (a.marks || []).length === 0 ? 0 : 1;
        const bMissing = (b.marks || []).length === 0 ? 0 : 1;
        if (aMissing !== bMissing) return aMissing - bMissing;
        return a.registerNumber.localeCompare(b.registerNumber);
      });
  }, [students, search, deptFilter, yearFilter]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Enter Student Marks"
      subtitle="Select a student to enter or update internal and external marks."
      maxWidth="max-w-2xl"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Close
        </button>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="relative sm:col-span-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-800 focus:border-[#23466E] focus:outline-none"
            />
          </div>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#23466E] focus:outline-none"
          >
            <option value="ALL">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.code}>
                {d.code}
              </option>
            ))}
          </select>
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#23466E] focus:outline-none"
          >
            <option value="ALL">All Years</option>
            <option value="1">I Year</option>
            <option value="2">II Year</option>
            <option value="3">III Year</option>
            <option value="4">IV Year</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center">
            <BookOpen className="mx-auto h-9 w-9 text-slate-300" />
            <div className="mt-2.5 text-sm font-semibold text-[#0F2137]">
              No students available
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Add students first or clear the filters above to enter marks.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 max-h-[340px] overflow-y-auto">
            {filtered.map((s) => {
              const markCount = (s.marks || []).length;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectStudent(s);
                  }}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-[#0F2137] truncate">
                      {s.name}
                    </div>
                    <div className="font-mono text-[11px] text-slate-500">
                      {s.registerNumber} · {s.department} · {getYearLabel(s.year)} – {s.section}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    {markCount === 0 ? (
                      <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309]">
                        Pending
                      </span>
                    ) : (
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                        {markCount} subj.
                      </span>
                    )}
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
