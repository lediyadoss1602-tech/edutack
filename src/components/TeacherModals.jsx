import React, { useState, useEffect } from 'react';
import { Printer, RefreshCw, Send, Wand2, Eye, EyeOff } from 'lucide-react';
import { Modal } from './Modal.jsx';
import { PrintHeader, PrintSignatures } from './PrintHeader.jsx';
import { useEduTrack } from '../context/EduTrackContext.jsx';
import { formatReadableDate, triggerScopedPrint } from '../utils/dateUtils.js';
import {
  generateTeacherEmail,
  generateTeacherPassword,
} from '../utils/credentialUtils.js';

export function TeacherViewModal({
  teacher,
  open,
  onClose,
  onEdit,
  onSendCredentials,
}) {
  const { getDepartmentByIdOrCode, teacherReports } = useEduTrack();
  const [showPass, setShowPass] = useState(false);

  useEffect(() => {
    if (!open) setShowPass(false);
  }, [open]);

  if (!teacher) return null;

  const dept = getDepartmentByIdOrCode(teacher.department);
  const reports = teacherReports.filter((r) => r.teacherId === teacher.teacherId);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Faculty Profile"
      subtitle={`${teacher.teacherId} · ${teacher.department}`}
      maxWidth="max-w-2xl"
      isPrintable
      footer={
        <>
          <button
            type="button"
            onClick={() => triggerScopedPrint(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Printer className="h-4 w-4" />
            Print Profile
          </button>
          {onSendCredentials && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onSendCredentials(teacher);
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-700 bg-emerald-50 px-4 py-2 text-sm font-medium text-[#15803D] hover:bg-emerald-100 whitespace-nowrap"
            >
              <Send className="h-4 w-4" />
              Send Login
            </button>
          )}
          {onEdit && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(teacher);
              }}
              className="rounded-lg border border-[#0F2137] bg-white px-4 py-2 text-sm font-medium text-[#0F2137] hover:bg-slate-50 whitespace-nowrap"
            >
              Edit Details
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#0F2137] px-4 py-2 text-sm font-medium text-white hover:bg-[#183251] whitespace-nowrap"
          >
            Close
          </button>
        </>
      }
    >
      <PrintHeader
        title="Faculty Profile Record"
        departmentName={dept ? `${dept.name} (${dept.code})` : teacher.department}
        metaItems={[{ label: 'Teacher ID', value: teacher.teacherId }]}
      />

      <div className="space-y-5">
        <div className="border-b border-slate-200 pb-4">
          <h3 className="text-xl font-bold text-[#0F2137]">{teacher.name}</h3>
          <p className="mt-1 text-sm text-slate-600">
            {teacher.designation || 'Faculty Member'}
            <span className="mx-2 text-slate-300">·</span>
            {dept ? dept.name : teacher.department}
          </p>
        </div>

        <dl className="grid grid-cols-1 gap-x-8 gap-y-4 border-b border-slate-200 pb-5 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-slate-500">Teacher ID</dt>
            <dd className="mt-0.5 font-mono text-sm font-semibold text-[#0F2137]">
              {teacher.teacherId}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Department</dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-900">
              {dept ? `${dept.name} (${dept.code})` : teacher.department}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Email Address</dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-900">
              {teacher.email}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Phone Number</dt>
            <dd className="mt-0.5 font-mono text-sm font-medium text-slate-900 tabular-nums">
              {teacher.phone || '—'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Primary Subject</dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-900">
              {teacher.subject || '—'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Qualification</dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-900">
              {teacher.qualification || '—'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Teaching Experience</dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-900">
              {teacher.experience || '—'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Reports Submitted</dt>
            <dd className="mt-0.5 font-mono text-sm font-semibold text-[#0F2137] tabular-nums">
              {reports.length}
            </dd>
          </div>
          <div className="no-print sm:col-span-2 border-t border-slate-100 pt-3">
            <dt className="text-xs font-medium text-slate-500">
              Portal Login Password
            </dt>
            <dd className="mt-1 flex items-center gap-2.5">
              <span className="font-mono text-sm font-semibold text-[#0F2137]">
                {showPass ? teacher.password || 'teacher123' : '••••••••'}
              </span>
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#23466E] hover:underline"
              >
                {showPass ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" /> Hide
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" /> Show
                  </>
                )}
              </button>
            </dd>
          </div>
        </dl>

        {reports.length > 0 && (
          <div>
            <h4 className="mb-2 text-xs font-semibold text-slate-500">
              Recent Daily Work Reports
            </h4>
            <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
              {reports.slice(0, 4).map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-4 px-4 py-2.5 text-sm">
                  <div className="min-w-0">
                    <div className="font-mono text-xs text-slate-500 tabular-nums">
                      {formatReadableDate(r.reportDate)}
                    </div>
                    <div className="truncate text-slate-800">{r.workDescription}</div>
                  </div>
                  <div className="shrink-0 text-right text-xs font-mono tabular-nums text-slate-600">
                    <span className="text-[#15803D] font-semibold">
                      {r.tasksCompleted.length} done
                    </span>
                    <span className="mx-1.5 text-slate-300">·</span>
                    <span className="text-[#B45309] font-semibold">
                      {r.pendingTasks.length} pending
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <PrintSignatures leftLabel="Faculty Signature" rightLabel="Principal / HOD" />
    </Modal>
  );
}

const EMPTY_TEACHER = {
  teacherId: '',
  name: '',
  email: '',
  password: '',
  phone: '',
  subject: '',
  department: 'CSE',
  designation: 'Assistant Professor',
  qualification: '',
  experience: '',
};

export function TeacherFormModal({
  open,
  onClose,
  teacher = null,
  defaultDepartment = '',
  onCreated = null,
}) {
  const { departments, teachers, addTeacher, updateTeacher } = useEduTrack();
  const [form, setForm] = useState(EMPTY_TEACHER);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (teacher) {
      setForm({
        teacherId: teacher.teacherId || '',
        name: teacher.name || '',
        email: teacher.email || '',
        password: teacher.password || 'teacher123',
        phone: teacher.phone || '',
        subject: teacher.subject || '',
        department: teacher.department || departments[0]?.code || 'CSE',
        designation: teacher.designation || 'Assistant Professor',
        qualification: teacher.qualification || '',
        experience: teacher.experience || '',
      });
    } else {
      setForm({
        ...EMPTY_TEACHER,
        password: generateTeacherPassword(),
        department: defaultDepartment || departments[0]?.code || 'CSE',
      });
    }
  }, [open, teacher, defaultDepartment, departments]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const handleAutoGenerateCredentials = () => {
    const existingEmails = teachers
      .filter((t) => t.id !== teacher?.id)
      .map((t) => t.email);
    const nextEmail = generateTeacherEmail(
      form.name,
      form.department,
      existingEmails
    );
    const nextPassword = generateTeacherPassword();
    setForm((prev) => ({
      ...prev,
      email: nextEmail,
      password: nextPassword,
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.teacherId.trim()) {
      setError('Teacher Name and Teacher ID are required.');
      return;
    }

    const existingEmails = teachers
      .filter((t) => t.id !== teacher?.id)
      .map((t) => t.email);

    const payload = {
      ...form,
      email:
        form.email.trim() ||
        generateTeacherEmail(form.name, form.department, existingEmails),
      password: form.password.trim() || generateTeacherPassword(),
    };

    const result = teacher
      ? await updateTeacher(teacher.id, payload)
      : await addTeacher(payload);
    if (!result?.ok) {
      setError(result?.error || 'Could not save teacher record.');
      return;
    }
    onClose();
    if (!teacher && onCreated && result.teacher) {
      onCreated(result.teacher);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={teacher ? 'Edit Teacher Record' : 'Add New Teacher'}
      subtitle={
        teacher
          ? `Updating profile for ${teacher.teacherId}`
          : 'Register a new faculty member in a department.'
      }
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
            form="teacher-form"
            className="rounded-lg bg-[#0F2137] px-4 py-2 text-sm font-medium text-white hover:bg-[#183251] whitespace-nowrap"
          >
            {teacher ? 'Save Changes' : 'Add Teacher & Send Login'}
          </button>
        </>
      }
    >
      <form id="teacher-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-[#B91C1C]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Teacher Name <span className="text-[#B91C1C]">*</span>
            </span>
            <input
              type="text"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="e.g., Prof. Anand Kumar"
              className={inputClass}
              required
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Teacher ID <span className="text-[#B91C1C]">*</span>
            </span>
            <input
              type="text"
              value={form.teacherId}
              onChange={(e) => handleChange('teacherId', e.target.value)}
              placeholder="e.g., FAC-CSE-03"
              className={`${inputClass} font-mono uppercase`}
              required
            />
          </label>

          <label className="block">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Email ID <span className="text-slate-400 font-normal">(auto-created if blank)</span>
              </span>
              <button
                type="button"
                onClick={handleAutoGenerateCredentials}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#23466E] hover:underline whitespace-nowrap"
              >
                <Wand2 className="h-3 w-3" />
                Auto-Generate
              </button>
            </div>
            <input
              type="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="Leave blank to auto-generate email"
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Phone Number
            </span>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              placeholder="e.g., 98401 55500"
              className={`${inputClass} font-mono`}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Department <span className="text-[#B91C1C]">*</span>
            </span>
            <select
              value={form.department}
              onChange={(e) => handleChange('department', e.target.value)}
              className={inputClass}
            >
              {departments.map((d) => (
                <option key={d.id} value={d.code}>
                  {d.code} – {d.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Subject Handled
            </span>
            <input
              type="text"
              value={form.subject}
              onChange={(e) => handleChange('subject', e.target.value)}
              placeholder="e.g., Operating Systems"
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Designation
            </span>
            <input
              type="text"
              value={form.designation}
              onChange={(e) => handleChange('designation', e.target.value)}
              placeholder="Assistant Professor"
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Qualification
            </span>
            <input
              type="text"
              value={form.qualification}
              onChange={(e) => handleChange('qualification', e.target.value)}
              placeholder="e.g., M.E., Ph.D."
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Experience
            </span>
            <input
              type="text"
              value={form.experience}
              onChange={(e) => handleChange('experience', e.target.value)}
              placeholder="e.g., 8 Years"
              className={inputClass}
            />
          </label>

          <label className="block">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Login Password (auto-generated)
              </span>
              <button
                type="button"
                onClick={() => handleChange('password', generateTeacherPassword())}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#23466E] hover:underline whitespace-nowrap"
              >
                <RefreshCw className="h-3 w-3" />
                New Password
              </button>
            </div>
            <input
              type="text"
              value={form.password}
              onChange={(e) => handleChange('password', e.target.value)}
              placeholder="Auto-generated password"
              className={`${inputClass} font-mono`}
            />
          </label>
        </div>
        {!teacher && (
          <p className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
            Right after you add this teacher, a ready-to-send message with their
            Email ID and Password will open so you can share it via Email,
            WhatsApp, or SMS.
          </p>
        )}
      </form>
    </Modal>
  );
}

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#23466E] focus:outline-none';
