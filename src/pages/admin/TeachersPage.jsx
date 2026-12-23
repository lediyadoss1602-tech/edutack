import React, { useMemo, useState } from 'react';
import { Search, Plus, Eye, Pencil, Trash2, Printer, Users, Send } from 'lucide-react';
import { useEduTrack } from '../../context/EduTrackContext.jsx';
import {
  TeacherViewModal,
  TeacherFormModal,
} from '../../components/TeacherModals.jsx';
import { TeacherCredentialsModal } from '../../components/TeacherCredentialsModal.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { PrintHeader, PrintSignatures } from '../../components/PrintHeader.jsx';
import { triggerScopedPrint } from '../../utils/dateUtils.js';

export function TeachersPage() {
  const { teachers, departments, deleteTeacher } = useEduTrack();

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [viewTeacher, setViewTeacher] = useState(null);
  const [editTeacher, setEditTeacher] = useState(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [inviteTarget, setInviteTarget] = useState(null);
  const [inviteIsNew, setInviteIsNew] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teachers.filter((t) => {
      if (deptFilter !== 'ALL' && t.department !== deptFilter) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.teacherId.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        (t.subject || '').toLowerCase().includes(q) ||
        t.department.toLowerCase().includes(q)
      );
    });
  }, [teachers, search, deptFilter]);

  const selectedDeptObj =
    deptFilter === 'ALL' ? null : departments.find((d) => d.code === deptFilter);

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F2137]">
            Teacher Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Showing <span className="font-mono tabular-nums font-medium">{filtered.length}</span> of{' '}
            <span className="font-mono tabular-nums font-medium">{teachers.length}</span> faculty members
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => triggerScopedPrint(false)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Printer className="h-4 w-4" />
            Print List
          </button>
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0F2137] px-4 py-2 text-sm font-medium text-white hover:bg-[#183251] whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            Add Teacher
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="no-print surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by teacher name, ID, email, or subject..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#23466E] focus:outline-none"
          />
        </div>
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          aria-label="Filter teachers by department"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#23466E] focus:outline-none sm:w-56"
        >
          <option value="ALL">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.code}>
              {d.code} – {d.name}
            </option>
          ))}
        </select>
      </div>

      <PrintHeader
        title="Faculty Directory"
        departmentName={
          selectedDeptObj
            ? `${selectedDeptObj.name} (${selectedDeptObj.code})`
            : 'All Departments'
        }
        metaItems={[{ label: 'Total Faculty', value: filtered.length }]}
      />

      {/* Table */}
      <div className="print-surface surface-card overflow-hidden">
        <div className="table-scroll overflow-x-auto">
          <table className="print-table w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="px-4 py-3">Teacher ID</th>
                <th className="px-4 py-3">Teacher Name</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="no-print px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-14 text-center">
                    <Users className="mx-auto h-9 w-9 text-slate-300" />
                    <div className="mt-3 text-sm font-semibold text-[#0F2137]">
                      {teachers.length === 0
                        ? 'No teachers added yet'
                        : 'No matching teachers found'}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {teachers.length === 0
                        ? 'Add faculty members with their email ID so they can log in and submit daily work reports.'
                        : 'Try clearing your search or department filter.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsAddOpen(true)}
                      className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#0F2137] px-4 py-2 text-sm font-medium text-white hover:bg-[#183251]"
                    >
                      <Plus className="h-4 w-4" />
                      Add Teacher
                    </button>
                  </td>
                </tr>
              ) : (
                filtered.map((teacher) => (
                  <tr key={teacher.id} className="transition-colors hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0F2137] whitespace-nowrap">
                      {teacher.teacherId}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900 whitespace-nowrap">
                        {teacher.name}
                      </div>
                      <div className="text-xs text-slate-500">
                        {teacher.designation || 'Faculty'}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-700 whitespace-nowrap">
                      {teacher.department}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      {teacher.subject || '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                      <div>{teacher.email}</div>
                      {teacher.inviteSentAt && (
                        <div className="no-print text-[11px] text-[#15803D]">
                          Sent via {teacher.inviteChannel || 'link'}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {teacher.phone || '—'}
                    </td>
                    <td className="no-print px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setInviteIsNew(false);
                            setInviteTarget(teacher);
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50/70 text-[#15803D] hover:border-emerald-400 hover:bg-emerald-100"
                          title="Send login credentials"
                          aria-label={`Send login details to ${teacher.name}`}
                        >
                          <Send className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewTeacher(teacher)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-[#23466E] hover:bg-slate-100 hover:text-[#0F2137]"
                          title="View teacher profile"
                          aria-label={`View ${teacher.name}`}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditTeacher(teacher)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-[#23466E] hover:bg-slate-100 hover:text-[#0F2137]"
                          title="Edit teacher"
                          aria-label={`Edit ${teacher.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(teacher)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-red-300 hover:bg-red-50 hover:text-[#B91C1C]"
                          title="Delete teacher"
                          aria-label={`Delete ${teacher.name}`}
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

      <PrintSignatures leftLabel="Administrative Officer" rightLabel="Principal" />

      <TeacherViewModal
        teacher={viewTeacher}
        open={Boolean(viewTeacher)}
        onClose={() => setViewTeacher(null)}
        onEdit={(t) => setEditTeacher(t)}
        onSendCredentials={(t) => {
          setInviteIsNew(false);
          setInviteTarget(t);
        }}
      />

      <TeacherFormModal
        open={isAddOpen || Boolean(editTeacher)}
        onClose={() => {
          setIsAddOpen(false);
          setEditTeacher(null);
        }}
        teacher={editTeacher}
        defaultDepartment={deptFilter !== 'ALL' ? deptFilter : ''}
        onCreated={(newTeacher) => {
          setInviteIsNew(true);
          setInviteTarget(newTeacher);
        }}
      />

      <TeacherCredentialsModal
        teacher={inviteTarget}
        open={Boolean(inviteTarget)}
        isNewlyCreated={inviteIsNew}
        onClose={() => {
          setInviteTarget(null);
          setInviteIsNew(false);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteTeacher(deleteTarget.id);
        }}
        title="Delete Teacher Record"
        message={
          deleteTarget
            ? `Are you sure you want to remove ${deleteTarget.name} (${deleteTarget.teacherId})?`
            : ''
        }
      />
    </div>
  );
}
