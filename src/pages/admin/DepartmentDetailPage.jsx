import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  Printer,
  CalendarCheck,
  Send,
} from 'lucide-react';
import { useEduTrack } from '../../context/EduTrackContext.jsx';
import { StudentViewModal } from '../../components/StudentModals.jsx';
import {
  TeacherViewModal,
  TeacherFormModal,
} from '../../components/TeacherModals.jsx';
import { TeacherCredentialsModal } from '../../components/TeacherCredentialsModal.jsx';
import { ConfirmDialog } from '../../components/ConfirmDialog.jsx';
import { PrintHeader, PrintSignatures } from '../../components/PrintHeader.jsx';
import { getYearLabel, triggerScopedPrint } from '../../utils/dateUtils.js';

export function DepartmentDetailPage() {
  const { deptId } = useParams();
  const {
    getDepartmentByIdOrCode,
    students,
    teachers,
    deleteTeacher,
    getStudentAttendanceStats,
  } = useEduTrack();

  const department = getDepartmentByIdOrCode(deptId);
  const [activeTab, setActiveTab] = useState('students');

  // Student tab filters
  const [studentSearch, setStudentSearch] = useState('');
  const [yearFilter, setYearFilter] = useState('ALL');
  const [sectionFilter, setSectionFilter] = useState('ALL');

  // Teacher tab filter
  const [teacherSearch, setTeacherSearch] = useState('');

  // Modals
  const [viewStudent, setViewStudent] = useState(null);

  const [viewTeacher, setViewTeacher] = useState(null);
  const [editTeacher, setEditTeacher] = useState(null);
  const [addTeacherOpen, setAddTeacherOpen] = useState(false);
  const [deleteTeacherTarget, setDeleteTeacherTarget] = useState(null);
  const [inviteTeacher, setInviteTeacher] = useState(null);
  const [inviteIsNew, setInviteIsNew] = useState(false);

  const deptStudents = useMemo(() => {
    if (!department) return [];
    return students.filter((s) => s.department === department.code);
  }, [students, department]);

  const deptTeachers = useMemo(() => {
    if (!department) return [];
    return teachers.filter((t) => t.department === department.code);
  }, [teachers, department]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    return deptStudents.filter((s) => {
      if (yearFilter !== 'ALL' && String(s.year) !== yearFilter) return false;
      if (sectionFilter !== 'ALL' && s.section !== sectionFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.registerNumber.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
      );
    });
  }, [deptStudents, studentSearch, yearFilter, sectionFilter]);

  const filteredTeachers = useMemo(() => {
    const q = teacherSearch.trim().toLowerCase();
    return deptTeachers.filter((t) => {
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.teacherId.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        (t.subject || '').toLowerCase().includes(q)
      );
    });
  }, [deptTeachers, teacherSearch]);

  const deptAvgAttendance = useMemo(() => {
    if (deptStudents.length === 0) return 0;
    const sum = deptStudents.reduce(
      (acc, s) => acc + getStudentAttendanceStats(s.id).percentage,
      0
    );
    return Math.round((sum / deptStudents.length) * 10) / 10;
  }, [deptStudents, getStudentAttendanceStats]);

  if (!department) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
        <h1 className="text-xl font-bold text-[#0F2137]">Department Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The requested department could not be located in local records.
        </p>
        <Link
          to="/admin/dashboard/departments"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0F2137] px-4 py-2 text-sm font-medium text-white hover:bg-[#183251]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Departments
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb Back Link */}
      <div className="no-print">
        <Link
          to="/admin/dashboard/departments"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F2137]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Department Management
        </Link>
      </div>

      {/* Department Hero Summary */}
      <section className="no-print rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-1.5">
            <div className="font-mono text-xs font-semibold text-[#B8862D]">
              Department Code: {department.code} · Established {department.established}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0F2137]">
              {department.name}
            </h1>
            <p className="max-w-2xl text-sm text-slate-600 leading-relaxed">
              {department.description}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-600">
              <span>
                <span className="text-slate-400">HOD:</span>{' '}
                <span className="font-semibold text-slate-800">
                  {department.hod || 'Unassigned'}
                </span>
              </span>
              <span>
                <span className="text-slate-400">Block:</span>{' '}
                <span className="font-medium text-slate-800">
                  {department.block || '—'}
                </span>
              </span>
              <span>
                <span className="text-slate-400">Intake:</span>{' '}
                <span className="font-mono tabular-nums font-medium text-slate-800">
                  {department.intake}
                </span>
              </span>
              <span>
                <span className="text-slate-400">Email:</span>{' '}
                <span className="font-medium text-slate-800">
                  {department.email || '—'}
                </span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:flex-col lg:items-end shrink-0">
            <Link
              to={`/admin/dashboard/attendance?dept=${department.code}`}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F2137] px-4 py-2 text-sm font-medium text-white hover:bg-[#183251] whitespace-nowrap"
            >
              <CalendarCheck className="h-4 w-4" />
              Department Attendance Report
            </Link>
            <div className="flex items-center gap-6 pt-1 text-xs">
              <div>
                <div className="text-slate-500">Students</div>
                <div className="font-mono text-lg font-semibold tabular-nums text-[#0F2137]">
                  {deptStudents.length}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Teachers</div>
                <div className="font-mono text-lg font-semibold tabular-nums text-[#0F2137]">
                  {deptTeachers.length}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Avg. Attendance</div>
                <div className="font-mono text-lg font-semibold tabular-nums text-[#15803D]">
                  {deptAvgAttendance.toFixed(1)}%
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Segmented Tabs */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1"
          role="tablist"
          aria-label="Department sections"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'students'}
            onClick={() => setActiveTab('students')}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === 'students'
                ? 'bg-white text-[#0F2137] shadow-sm'
                : 'text-slate-600 hover:text-[#0F2137]'
            }`}
          >
            Students ({deptStudents.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'teachers'}
            onClick={() => setActiveTab('teachers')}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === 'teachers'
                ? 'bg-white text-[#0F2137] shadow-sm'
                : 'text-slate-600 hover:text-[#0F2137]'
            }`}
          >
            Teachers ({deptTeachers.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => triggerScopedPrint(false)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Printer className="h-4 w-4" />
            {activeTab === 'students'
              ? 'Print Student List'
              : 'Print Teacher List'}
          </button>
          {activeTab === 'teachers' && (
            <button
              type="button"
              onClick={() => setAddTeacherOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F2137] px-4 py-2 text-sm font-medium text-white hover:bg-[#183251] whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              Add Teacher
            </button>
          )}
        </div>
      </div>

      {/* STUDENTS TAB */}
      {activeTab === 'students' && (
        <div className="space-y-4">
          <div className="no-print flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder={`Search ${department.code} students by name, register no, or email...`}
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#23466E] focus:outline-none"
              />
            </div>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              aria-label="Filter by year"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 sm:w-36"
            >
              <option value="ALL">All Years</option>
              <option value="1">I Year</option>
              <option value="2">II Year</option>
              <option value="3">III Year</option>
              <option value="4">IV Year</option>
            </select>
            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              aria-label="Filter by section"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 sm:w-36"
            >
              <option value="ALL">All Sections</option>
              <option value="A">Section A</option>
              <option value="B">Section B</option>
              <option value="C">Section C</option>
            </select>
          </div>

          <PrintHeader
            title={`${department.code} Department-Wise Student List`}
            departmentName={`${department.name} (${department.code})`}
            metaItems={[
              { label: 'Year', value: yearFilter === 'ALL' ? 'All Years' : getYearLabel(yearFilter) },
              { label: 'Section', value: sectionFilter === 'ALL' ? 'All' : sectionFilter },
              { label: 'Students', value: filteredStudents.length },
            ]}
          />

          <div className="print-surface rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="table-scroll overflow-x-auto">
              <table className="print-table w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                    <th className="px-4 py-3">S.No</th>
                    <th className="px-4 py-3">Register Number</th>
                    <th className="px-4 py-3">Student Name</th>
                    <th className="px-4 py-3">Year</th>
                    <th className="px-4 py-3">Section</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3 text-right">Attendance %</th>
                    <th className="no-print px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center text-sm text-slate-500">
                        No students found in {department.code} matching the selected filters.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((s, idx) => {
                      const att = getStudentAttendanceStats(s.id);
                      return (
                        <tr key={s.id} className="transition-colors hover:bg-slate-50/80">
                          <td className="px-4 py-3 font-mono text-xs text-slate-500 tabular-nums">
                            {idx + 1}
                          </td>
                          <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0F2137] whitespace-nowrap">
                            {s.registerNumber}
                          </td>
                          <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">
                            {s.name}
                          </td>
                          <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                            {getYearLabel(s.year)}
                          </td>
                          <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                            {s.section}
                          </td>
                          <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                            {s.email}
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
                          <td className="no-print px-4 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setViewStudent(s)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-[#23466E] hover:bg-slate-100 hover:text-[#0F2137]"
                                title="View student profile"
                                aria-label={`View ${s.name}`}
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setViewStudent(s);
                                  setTimeout(() => triggerScopedPrint(true), 120);
                                }}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-[#23466E] hover:bg-slate-100 hover:text-[#0F2137]"
                                title="Print student profile"
                                aria-label={`Print ${s.name}`}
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
              </table>
            </div>
          </div>

          <PrintSignatures />
        </div>
      )}

      {/* TEACHERS TAB */}
      {activeTab === 'teachers' && (
        <div className="space-y-4">
          <div className="no-print rounded-xl border border-slate-200 bg-white p-4">
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={teacherSearch}
                onChange={(e) => setTeacherSearch(e.target.value)}
                placeholder={`Search ${department.code} faculty by name, ID, email, or subject...`}
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#23466E] focus:outline-none"
              />
            </div>
          </div>

          <PrintHeader
            title={`${department.code} Department-Wise Faculty List`}
            departmentName={`${department.name} (${department.code})`}
            metaItems={[{ label: 'Total Faculty', value: filteredTeachers.length }]}
          />

          <div className="print-surface rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="table-scroll overflow-x-auto">
              <table className="print-table w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                    <th className="px-4 py-3">S.No</th>
                    <th className="px-4 py-3">Teacher ID</th>
                    <th className="px-4 py-3">Teacher Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Phone Number</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="no-print px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTeachers.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center text-sm text-slate-500">
                        No teachers found in {department.code}.
                      </td>
                    </tr>
                  ) : (
                    filteredTeachers.map((t, idx) => (
                      <tr key={t.id} className="transition-colors hover:bg-slate-50/80">
                        <td className="px-4 py-3 font-mono text-xs text-slate-500 tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0F2137] whitespace-nowrap">
                          {t.teacherId}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900 whitespace-nowrap">
                            {t.name}
                          </div>
                          <div className="text-xs text-slate-500">{t.designation}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                          {t.email}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                          {t.phone || '—'}
                        </td>
                        <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                          {t.subject || '—'}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-700 whitespace-nowrap">
                          {t.department}
                        </td>
                        <td className="no-print px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setInviteIsNew(false);
                                setInviteTeacher(t);
                              }}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50/70 text-[#15803D] hover:border-emerald-400 hover:bg-emerald-100"
                              title="Send login credentials"
                              aria-label={`Send login details to ${t.name}`}
                            >
                              <Send className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setViewTeacher(t)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-[#23466E] hover:bg-slate-100 hover:text-[#0F2137]"
                              title="View teacher profile"
                              aria-label={`View ${t.name}`}
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditTeacher(t)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-[#23466E] hover:bg-slate-100 hover:text-[#0F2137]"
                              title="Edit teacher"
                              aria-label={`Edit ${t.name}`}
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTeacherTarget(t)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-red-300 hover:bg-red-50 hover:text-[#B91C1C]"
                              title="Delete teacher"
                              aria-label={`Delete ${t.name}`}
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

          <PrintSignatures leftLabel="Faculty Coordinator" rightLabel="Head of Department (HOD)" />
        </div>
      )}

      {/* Modals */}
      <StudentViewModal
        student={viewStudent}
        open={Boolean(viewStudent)}
        onClose={() => setViewStudent(null)}
      />

      <TeacherViewModal
        teacher={viewTeacher}
        open={Boolean(viewTeacher)}
        onClose={() => setViewTeacher(null)}
        onEdit={(t) => setEditTeacher(t)}
        onSendCredentials={(t) => {
          setInviteIsNew(false);
          setInviteTeacher(t);
        }}
      />

      <TeacherFormModal
        open={addTeacherOpen || Boolean(editTeacher)}
        onClose={() => {
          setAddTeacherOpen(false);
          setEditTeacher(null);
        }}
        teacher={editTeacher}
        defaultDepartment={department.code}
        onCreated={(newTeacher) => {
          setInviteIsNew(true);
          setInviteTeacher(newTeacher);
        }}
      />

      <TeacherCredentialsModal
        teacher={inviteTeacher}
        open={Boolean(inviteTeacher)}
        isNewlyCreated={inviteIsNew}
        onClose={() => {
          setInviteTeacher(null);
          setInviteIsNew(false);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTeacherTarget)}
        onClose={() => setDeleteTeacherTarget(null)}
        onConfirm={() => {
          if (deleteTeacherTarget) deleteTeacher(deleteTeacherTarget.id);
        }}
        title="Delete Teacher"
        message={
          deleteTeacherTarget
            ? `Remove ${deleteTeacherTarget.name} (${deleteTeacherTarget.teacherId}) from ${department.code}?`
            : ''
        }
      />
    </div>
  );
}
