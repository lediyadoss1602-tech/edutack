import React, { useState, useEffect } from 'react';
import { Printer, RefreshCw, Send, Wand2, Eye, EyeOff } from 'lucide-react';
import { Modal } from './Modal.jsx';
import { PrintHeader, PrintSignatures } from './PrintHeader.jsx';
import { useEduTrack } from '../context/EduTrackContext.jsx';
import {
  formatReadableDate,
  getYearLabel,
  triggerScopedPrint,
} from '../utils/dateUtils.js';
import {
  generateStudentEmail,
  generateStudentPassword,
} from '../utils/credentialUtils.js';

export function StudentViewModal({ student, open, onClose, onEdit, onSendCredentials }) {
  const { getStudentAttendanceStats, getDepartmentByIdOrCode } = useEduTrack();
  const [showPass, setShowPass] = useState(false);

  useEffect(() => {
    if (!open) setShowPass(false);
  }, [open]);

  if (!student) return null;

  const stats = getStudentAttendanceStats(student.id);
  const dept = getDepartmentByIdOrCode(student.department);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Student Profile"
      subtitle={`${student.registerNumber} · ${student.department}`}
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
            Print Profile
          </button>
          {onSendCredentials && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onSendCredentials(student);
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
                onEdit(student);
              }}
              className="rounded-lg border border-[#0F2137] bg-white px-4 py-2 text-sm font-medium text-[#0F2137] hover:bg-slate-50 whitespace-nowrap"
            >
              Edit Student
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
        title="Student Individual Profile Sheet"
        departmentName={dept ? `${dept.name} (${dept.code})` : student.department}
        metaItems={[
          { label: 'Register No', value: student.registerNumber },
          { label: 'Year / Section', value: `${getYearLabel(student.year)} – ${student.section}` },
        ]}
      />

      <div className="space-y-6">
        {/* Identity Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <h3 className="text-xl font-bold text-[#0F2137]">{student.name}</h3>
            <p className="mt-1 text-sm text-slate-600">
              {dept ? dept.name : student.department}
              <span className="mx-2 text-slate-300">·</span>
              {getYearLabel(student.year)} – Section {student.section}
            </p>
            <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums">
              Register No: {student.registerNumber}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <div className="text-xs font-medium text-slate-500">Overall Attendance</div>
            <div
              className={`mt-0.5 font-mono text-2xl font-semibold tabular-nums ${
                stats.percentage >= 75
                  ? 'text-[#15803D]'
                  : stats.percentage >= 65
                  ? 'text-[#B45309]'
                  : 'text-[#B91C1C]'
              }`}
            >
              {stats.percentage.toFixed(1)}%
            </div>
            <div className="text-xs text-slate-500 tabular-nums">
              {stats.presentDays} present / {stats.totalWorkingDays} working days
            </div>
          </div>
        </div>

        {/* Complete 10-Field Record Grid */}
        <div>
          <h4 className="mb-3 text-xs font-semibold tracking-wide text-slate-500">
            Personal & Academic Information
          </h4>
          <dl className="grid grid-cols-1 gap-x-8 gap-y-4 border-b border-slate-200 pb-5 sm:grid-cols-2">
            <InfoRow label="Student Name" value={student.name} />
            <InfoRow label="Register Number" value={student.registerNumber} mono />
            <InfoRow label="Email ID" value={student.email} />
            <InfoRow
              label="Department"
              value={dept ? `${dept.name} (${dept.code})` : student.department}
            />
            <InfoRow label="Year" value={getYearLabel(student.year)} />
            <InfoRow label="Section" value={`Section ${student.section}`} />
            <InfoRow label="Phone Number" value={student.phone} mono />
            <InfoRow label="Gender" value={student.gender} />
            <InfoRow label="Date of Birth" value={formatReadableDate(student.dob)} mono />
            <InfoRow label="Address" value={student.address} fullWidth />
            <div className="no-print sm:col-span-2 border-t border-slate-100 pt-3">
              <dt className="text-xs font-medium text-slate-500">
                Portal Login Password
              </dt>
              <dd className="mt-1 flex items-center gap-2.5">
                <span className="font-mono text-sm font-semibold text-[#0F2137]">
                  {showPass ? student.password || 'student123' : '••••••••'}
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
        </div>

        {/* Attendance Breakdown */}
        <div className="grid grid-cols-2 gap-4 border-b border-slate-200 pb-5 sm:grid-cols-4">
          <StatMini label="Working Days" value={stats.totalWorkingDays} />
          <StatMini label="Present (incl. Late)" value={stats.presentDays} tone="text-[#15803D]" />
          <StatMini label="Absent Days" value={stats.absentDays} tone="text-[#B91C1C]" />
          <StatMini label="Late Arrivals" value={stats.lateDays} tone="text-[#B45309]" />
        </div>

        {/* Preserved Marks Data */}
        {student.marks && student.marks.length > 0 && (
          <div>
            <h4 className="mb-2.5 text-xs font-semibold tracking-wide text-slate-500">
              Recent Academic Marks
            </h4>
            <div className="overflow-x-auto">
              <table className="print-table w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="px-3 py-2">Subject</th>
                    <th className="px-3 py-2 text-right">Internal (50)</th>
                    <th className="px-3 py-2 text-right">External (50)</th>
                    <th className="px-3 py-2 text-right">Total (100)</th>
                    <th className="px-3 py-2 text-right">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {student.marks.map((m) => (
                    <tr key={m.subject}>
                      <td className="px-3 py-2 font-medium text-slate-800">{m.subject}</td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-600">
                        {m.internal}
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-600">
                        {m.external}
                      </td>
                      <td className="px-3 py-2 text-right font-mono font-semibold tabular-nums text-[#0F2137]">
                        {m.total}
                      </td>
                      <td className="px-3 py-2 text-right font-mono font-semibold text-[#0F2137]">
                        {m.grade}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <PrintSignatures />
    </Modal>
  );
}

function InfoRow({ label, value, mono = false, fullWidth = false }) {
  return (
    <div className={fullWidth ? 'sm:col-span-2' : ''}>
      <dt className="text-xs font-medium text-slate-500">{label}</dt>
      <dd
        className={`mt-0.5 text-sm font-medium text-slate-900 ${
          mono ? 'font-mono tabular-nums' : ''
        }`}
      >
        {value || '—'}
      </dd>
    </div>
  );
}

function StatMini({ label, value, tone = 'text-[#0F2137]' }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2.5">
      <div className="text-xs text-slate-500">{label}</div>
      <div className={`mt-1 font-mono text-lg font-semibold tabular-nums ${tone}`}>
        {value}
      </div>
    </div>
  );
}

const EMPTY_STUDENT = {
  name: '',
  registerNumber: '',
  email: '',
  password: '',
  department: 'CSE',
  year: 1,
  section: 'A',
  phone: '',
  gender: 'Male',
  dob: '',
  address: '',
};

export function StudentFormModal({
  open,
  onClose,
  student = null,
  defaultDepartment = '',
  lockDepartment = '',
  onCreated = null,
}) {
  const { departments, students, addStudent, updateStudent } = useEduTrack();
  const [form, setForm] = useState(EMPTY_STUDENT);
  const [emailManuallyEdited, setEmailManuallyEdited] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (student) {
      setEmailManuallyEdited(true);
      setForm({
        name: student.name || '',
        registerNumber: student.registerNumber || '',
        email: student.email || '',
        password: student.password || 'student123',
        department: student.department || departments[0]?.code || 'CSE',
        year: student.year || 1,
        section: student.section || 'A',
        phone: student.phone || '',
        gender: student.gender || 'Male',
        dob: student.dob || '',
        address: student.address || '',
      });
    } else {
      setEmailManuallyEdited(false);
      setForm({
        ...EMPTY_STUDENT,
        email: '',
        password: generateStudentPassword(),
        department: lockDepartment || defaultDepartment || departments[0]?.code || 'CSE',
      });
    }
  }, [open, student, defaultDepartment, lockDepartment, departments]);

  const handleChange = (field, value) => {
    if (field === 'email') {
      setEmailManuallyEdited(value.trim() !== '');
      setForm((prev) => ({ ...prev, email: value }));
      if (error) setError('');
      return;
    }

    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (
        !student &&
        !emailManuallyEdited &&
        (field === 'name' || field === 'registerNumber' || field === 'department')
      ) {
        const existingEmails = students.map((s) => s.email);
        if (next.name.trim() || next.registerNumber.trim()) {
          next.email = generateStudentEmail(
            next.name,
            next.registerNumber,
            lockDepartment || next.department,
            existingEmails
          );
        } else {
          next.email = '';
        }
      }
      return next;
    });
    if (error) setError('');
  };

  const handleAutoGenerateCredentials = () => {
    const existingEmails = students
      .filter((s) => s.id !== student?.id)
      .map((s) => s.email);
    const nextEmail = generateStudentEmail(
      form.name,
      form.registerNumber,
      lockDepartment || form.department,
      existingEmails
    );
    const nextPassword = generateStudentPassword();
    setEmailManuallyEdited(false);
    setForm((prev) => ({
      ...prev,
      email: nextEmail,
      password: nextPassword,
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.registerNumber.trim()) {
      setError('Student Name and Register Number are required.');
      return;
    }

    const existingEmails = students
      .filter((s) => s.id !== student?.id)
      .map((s) => s.email);
    const effectiveDept = lockDepartment || form.department;

    const payload = {
      ...form,
      department: effectiveDept,
      email:
        form.email.trim() ||
        generateStudentEmail(
          form.name,
          form.registerNumber,
          effectiveDept,
          existingEmails
        ),
      password: form.password.trim() || generateStudentPassword(),
    };

    const result = student
      ? await updateStudent(student.id, payload)
      : await addStudent(payload);
    if (!result?.ok) {
      setError(result?.error || 'Could not save student record.');
      return;
    }
    onClose();
    if (!student && onCreated && result.student) {
      onCreated(result.student);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={student ? 'Edit Student Record' : 'Add New Student'}
      subtitle={
        student
          ? `Updating details for ${student.registerNumber}`
          : 'Email ID and password are automatically created from student details.'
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
            form="student-form"
            className="rounded-lg bg-[#0F2137] px-4 py-2 text-sm font-medium text-white hover:bg-[#183251] whitespace-nowrap"
          >
            {student ? 'Save Changes' : 'Add Student & Send Login'}
          </button>
        </>
      }
    >
      <form id="student-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-[#B91C1C]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Student Name" required>
            <input
              type="text"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="e.g., Aarav Subramanian"
              className={inputClass}
              required
            />
          </Field>

          <Field label="Register Number" required>
            <input
              type="text"
              value={form.registerNumber}
              onChange={(e) => handleChange('registerNumber', e.target.value)}
              placeholder="e.g., 23CSE045"
              className={`${inputClass} font-mono uppercase`}
              required
            />
          </Field>

          <label className="block">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Email ID <span className="font-normal text-slate-400">(auto-created)</span>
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
              placeholder="Auto-fills from student name"
              className={inputClass}
            />
          </label>

          <Field label="Department" required>
            <select
              value={lockDepartment || form.department}
              disabled={Boolean(lockDepartment)}
              onChange={(e) => handleChange('department', e.target.value)}
              className={`${inputClass} ${lockDepartment ? 'bg-slate-50 text-slate-600' : ''}`}
            >
              {departments.map((d) => (
                <option key={d.id} value={d.code}>
                  {d.code} – {d.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Year" required>
            <select
              value={form.year}
              onChange={(e) => handleChange('year', Number(e.target.value))}
              className={inputClass}
            >
              <option value={1}>I Year</option>
              <option value={2}>II Year</option>
              <option value={3}>III Year</option>
              <option value={4}>IV Year</option>
            </select>
          </Field>

          <Field label="Section" required>
            <select
              value={form.section}
              onChange={(e) => handleChange('section', e.target.value)}
              className={inputClass}
            >
              <option value="A">Section A</option>
              <option value="B">Section B</option>
              <option value="C">Section C</option>
            </select>
          </Field>

          <Field label="Phone Number">
            <input
              type="text"
              value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              placeholder="e.g., 94440 12345"
              className={`${inputClass} font-mono`}
            />
          </Field>

          <Field label="Gender">
            <select
              value={form.gender}
              onChange={(e) => handleChange('gender', e.target.value)}
              className={inputClass}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </Field>

          <Field label="Date of Birth">
            <input
              type="date"
              value={form.dob}
              onChange={(e) => handleChange('dob', e.target.value)}
              className={`${inputClass} font-mono`}
            />
          </Field>

          <label className="block">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Login Password <span className="font-normal text-slate-400">(auto-generated)</span>
              </span>
              <button
                type="button"
                onClick={() => handleChange('password', generateStudentPassword())}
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

          <div className="sm:col-span-2">
            <Field label="Address">
              <textarea
                rows={2}
                value={form.address}
                onChange={(e) => handleChange('address', e.target.value)}
                placeholder="Complete residential address"
                className={inputClass}
              />
            </Field>
          </div>
        </div>
        {!student && (
          <p className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
            Right after you add this student, a ready-to-send message with their
            auto-generated Email ID and Password will open so you can share it
            via Email, WhatsApp, or SMS.
          </p>
        )}
      </form>
    </Modal>
  );
}

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#23466E] focus:outline-none';

function Field({ label, required = false, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-slate-700">
        {label}
        {required && <span className="ml-0.5 text-[#B91C1C]">*</span>}
      </span>
      {children}
    </label>
  );
}
