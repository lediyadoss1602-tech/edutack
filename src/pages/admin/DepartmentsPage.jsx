import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  ArrowRight,
  Users,
  GraduationCap,
  CalendarCheck,
} from 'lucide-react';
import { useEduTrack } from '../../context/EduTrackContext.jsx';
import { DepartmentFormModal } from '../../components/DepartmentModal.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { getTodayISO } from '../../utils/dateUtils.js';

export function DepartmentsPage() {
  const {
    departments,
    students,
    teachers,
    attendance,
    deleteDepartment,
  } = useEduTrack();

  const [search, setSearch] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editDept, setEditDept] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const todayISO = getTodayISO();

  const enriched = useMemo(() => {
    const todayMap = attendance[todayISO] || {};
    const q = search.trim().toLowerCase();

    return departments
      .map((dept) => {
        const deptStudents = students.filter((s) => s.department === dept.code);
        const deptTeachers = teachers.filter((t) => t.department === dept.code);
        let present = 0;
        let recorded = 0;
        deptStudents.forEach((s) => {
          const st = todayMap[s.id];
          if (!st) return;
          recorded += 1;
          if (st === 'Present' || st === 'Late') present += 1;
        });
        const attendanceRate =
          recorded > 0 ? Math.round((present / recorded) * 1000) / 10 : 0;

        return {
          ...dept,
          studentCount: deptStudents.length,
          teacherCount: deptTeachers.length,
          attendanceRate,
        };
      })
      .filter((d) => {
        if (!q) return true;
        return (
          d.name.toLowerCase().includes(q) ||
          d.code.toLowerCase().includes(q) ||
          (d.hod || '').toLowerCase().includes(q) ||
          (d.block || '').toLowerCase().includes(q)
        );
      });
  }, [departments, students, teachers, attendance, todayISO, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F2137]">
            Department Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Select a department card to view its dedicated students, faculty, and attendance records.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0F2137] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#183251] whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          Add Department
        </button>
      </div>

      {/* Search */}
      <div className="surface-card p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by department name, code, HOD, or block..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pr-3 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#23466E] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Department Cards Grid */}
      {enriched.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-700">
            No departments match your search.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {enriched.map((dept) => (
            <article
              key={dept.id}
              className="group surface-card surface-card-interactive flex flex-col justify-between overflow-hidden"
            >
              <Link
                to={`/admin/dashboard/departments/${dept.id}`}
                className="block flex-1 p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 min-w-[3.25rem] items-center justify-center rounded-xl bg-gradient-to-br from-[#0F2137] to-[#1E4068] px-2.5 font-mono text-xs font-bold text-[#F0D5A0]">
                      {dept.code}
                    </div>
                    <div className="text-xs text-slate-500">
                      Est. {dept.established}
                    </div>
                  </div>
                  <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#0F2137]" />
                </div>

                <h2 className="mt-4 text-lg font-bold leading-snug text-[#0F2137] group-hover:text-[#183251]">
                  {dept.name}
                </h2>
                <p className="mt-1.5 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                  {dept.description || 'Academic engineering department.'}
                </p>

                <dl className="mt-4 space-y-1 border-t border-slate-100 pt-3.5 text-xs text-slate-600">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">HOD</dt>
                    <dd className="font-medium text-slate-800 truncate">
                      {dept.hod || 'Unassigned'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Location</dt>
                    <dd className="font-medium text-slate-700 truncate">
                      {dept.block || '—'}
                    </dd>
                  </div>
                </dl>

                {/* Inline Numeric Stats */}
                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3.5">
                  <div>
                    <div className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                      <GraduationCap className="h-3.5 w-3.5" />
                      Students
                    </div>
                    <div className="mt-0.5 font-mono text-base font-semibold tabular-nums text-[#0F2137]">
                      {dept.studentCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      Teachers
                    </div>
                    <div className="mt-0.5 font-mono text-base font-semibold tabular-nums text-[#0F2137]">
                      {dept.teacherCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                      <CalendarCheck className="h-3.5 w-3.5" />
                      Today
                    </div>
                    <div
                      className={`mt-0.5 font-mono text-base font-semibold tabular-nums ${
                        dept.studentCount === 0
                          ? 'text-slate-400'
                          : dept.attendanceRate >= 75
                          ? 'text-[#15803D]'
                          : dept.attendanceRate >= 65
                          ? 'text-[#B45309]'
                          : 'text-[#B91C1C]'
                      }`}
                    >
                      {dept.studentCount === 0 ? '—' : `${dept.attendanceRate.toFixed(0)}%`}
                    </div>
                  </div>
                </div>
              </Link>

              {/* Card Action Footer */}
              <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-5 py-2.5 rounded-b-xl">
                <Link
                  to={`/admin/dashboard/departments/${dept.id}`}
                  className="text-xs font-semibold text-[#0F2137] hover:underline whitespace-nowrap"
                >
                  Open Department Page
                </Link>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setEditDept(dept)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:text-[#0F2137]"
                    title={`Edit ${dept.code}`}
                    aria-label={`Edit ${dept.name}`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(dept)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-[#B91C1C]"
                    title={`Delete ${dept.code}`}
                    aria-label={`Delete ${dept.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <DepartmentFormModal
        open={isAddOpen || Boolean(editDept)}
        onClose={() => {
          setIsAddOpen(false);
          setEditDept(null);
        }}
        department={editDept}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteDepartment(deleteTarget.id);
        }}
        title="Delete Department"
        message={
          deleteTarget
            ? `Are you sure you want to delete ${deleteTarget.name} (${deleteTarget.code})?`
            : ''
        }
        warningNote={
          deleteTarget && (deleteTarget.studentCount > 0 || deleteTarget.teacherCount > 0)
            ? `This department currently has ${deleteTarget.studentCount} student(s) and ${deleteTarget.teacherCount} teacher(s). Their records will remain stored and can be reassigned.`
            : undefined
        }
      />
    </div>
  );
}
