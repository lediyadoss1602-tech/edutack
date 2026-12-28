import React, { useState, useEffect } from 'react';
import { Modal } from './Modal.jsx';
import { useEduTrack } from '../context/EduTrackContext.jsx';

const EMPTY_DEPT = {
  code: '',
  name: '',
  hod: '',
  block: '',
  established: 2026,
  intake: 60,
  email: '',
  description: '',
};

export function DepartmentFormModal({ open, onClose, department = null }) {
  const { addDepartment, updateDepartment } = useEduTrack();
  const [form, setForm] = useState(EMPTY_DEPT);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (department) {
      setForm({
        code: department.code || '',
        name: department.name || '',
        hod: department.hod || '',
        block: department.block || '',
        established: department.established || 2000,
        intake: department.intake || 60,
        email: department.email || '',
        description: department.description || '',
      });
    } else {
      setForm(EMPTY_DEPT);
    }
  }, [open, department]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.code.trim() || !form.name.trim()) {
      setError('Department Code and Department Name are required.');
      return;
    }
    const res = department
      ? await updateDepartment(department.id, form)
      : await addDepartment(form);
    if (!res?.ok) {
      setError(res?.error || 'Could not save department.');
      return;
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={department ? 'Edit Department Details' : 'Add New Department'}
      subtitle={
        department
          ? `Updating ${department.code} – ${department.name}`
          : 'Create a new academic department in EduTrack.'
      }
      maxWidth="max-w-xl"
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
            form="dept-form"
            className="rounded-lg bg-[#0F2137] px-4 py-2 text-sm font-medium text-white hover:bg-[#183251] whitespace-nowrap"
          >
            {department ? 'Save Changes' : 'Create Department'}
          </button>
        </>
      }
    >
      <form id="dept-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-[#B91C1C]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Department Code <span className="text-[#B91C1C]">*</span>
            </span>
            <input
              type="text"
              value={form.code}
              onChange={(e) => handleChange('code', e.target.value)}
              placeholder="e.g., AIDS"
              className={`${inputClass} font-mono uppercase`}
              required
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Established Year
            </span>
            <input
              type="number"
              value={form.established}
              onChange={(e) => handleChange('established', e.target.value)}
              min={1950}
              max={2030}
              className={`${inputClass} font-mono`}
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Department Name <span className="text-[#B91C1C]">*</span>
            </span>
            <input
              type="text"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="e.g., Artificial Intelligence and Data Science"
              className={inputClass}
              required
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Head of Department (HOD)
            </span>
            <input
              type="text"
              value={form.hod}
              onChange={(e) => handleChange('hod', e.target.value)}
              placeholder="e.g., Dr. Suresh Babu"
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Sanctioned Intake
            </span>
            <input
              type="number"
              value={form.intake}
              onChange={(e) => handleChange('intake', e.target.value)}
              min={10}
              max={600}
              className={`${inputClass} font-mono`}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Building / Block
            </span>
            <input
              type="text"
              value={form.block}
              onChange={(e) => handleChange('block', e.target.value)}
              placeholder="e.g., Block E – Innovation Wing"
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Department Email
            </span>
            <input
              type="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="hod.dept@edutrack.edu"
              className={inputClass}
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              Description
            </span>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Brief overview of academic programs and laboratories."
              className={inputClass}
            />
          </label>
        </div>
      </form>
    </Modal>
  );
}

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#23466E] focus:outline-none';
