import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Mail, Lock, User } from 'lucide-react';
import { useEduTrack } from '../context/EduTrackContext.jsx';
import { CollegeCrest } from '../components/CollegeCrest.jsx';
import { COLLEGE_INFO } from '../data/seedData.js';

export function LoginPage() {
  const {
    login,
    loginAutoByEmail,
    hasAdmin,
    publicCampusStats,
  } = useEduTrack();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [role, setRole] = useState('auto'); // 'auto' | 'admin' | 'teacher' | 'student'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const qRole = searchParams.get('role');
    const qEmail = searchParams.get('email');
    if (qRole && ['admin', 'teacher', 'student', 'auto'].includes(qRole)) {
      setRole(qRole);
    }
    if (qEmail) {
      setEmail(qEmail);
    }
  }, [searchParams]);

  const isFirstTimeAdminSetup = !hasAdmin && (role === 'admin' || role === 'auto');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const result =
        role === 'auto'
          ? await loginAutoByEmail(email, password)
          : await login(role, email, password, fullName);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      if (result.user.role === 'admin') navigate('/admin/dashboard/profile');
      else if (result.user.role === 'teacher') navigate('/teacher/dashboard');
      else navigate('/student/dashboard');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F6FA] lg:grid lg:grid-cols-12">
      {/* Left Architectural Visual Panel */}
      <div className="relative hidden overflow-hidden bg-[#0B1B2E] lg:col-span-6 lg:flex lg:flex-col lg:justify-between">
        <img
          src="/src/assets/images/college_campus_hall_1797934632636.jpg"
          alt="College campus courtyard"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover scale-[1.01]"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#081524]/95 via-[#0F2137]/55 to-[#0B1B2E]/45" />

        <div className="relative z-10 flex items-center gap-3 p-10">
          <CollegeCrest className="h-11 w-11" variant="dark" />
          <div>
            <div className="font-display text-xl font-bold tracking-tight text-white">
              EduTrack
            </div>
            <div className="text-xs text-[#E8CFA0]">
              {COLLEGE_INFO.shortName} · Campus Management
            </div>
          </div>
        </div>

        <div className="relative z-10 p-10 pb-12">
          <p className="text-xs font-semibold tracking-wider text-[#E8CFA0]">
            Academic Workspace
          </p>
          <h1 className="mt-2 max-w-md font-display text-4xl font-bold leading-[1.12] tracking-tight text-white">
            Start fresh with your own faculty &amp; students.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-200/90">
            Create your administrator workspace using any email ID, then add
            teachers, enroll students, collect daily work reports, and print
            department-wise attendance sheets.
          </p>

          <div className="mt-8 grid max-w-md grid-cols-3 gap-6 border-t border-white/15 pt-6 text-white">
            <div>
              <div className="font-mono text-2xl font-semibold tabular-nums text-[#E8CFA0]">
                {publicCampusStats.teachers_count}
              </div>
              <div className="mt-0.5 text-xs text-slate-300">Teachers</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-semibold tabular-nums text-[#E8CFA0]">
                {publicCampusStats.students_count}
              </div>
              <div className="mt-0.5 text-xs text-slate-300">Students</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-semibold tabular-nums text-[#E8CFA0]">
                Email
              </div>
              <div className="mt-0.5 text-xs text-slate-300">Unified Login</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div className="flex min-h-screen flex-col items-center justify-center px-5 py-10 sm:px-8 lg:col-span-6 lg:px-14">
        <div className="w-full max-w-[440px]">
          <Link
            to="/"
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition-colors hover:text-[#0F2137]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to EduTrack Website
          </Link>

          <div className="mb-7 flex items-center gap-3 lg:hidden">
            <CollegeCrest className="h-9 w-9" variant="light" />
            <div>
              <div className="font-display text-lg font-bold text-[#0F2137]">
                EduTrack
              </div>
              <div className="text-xs text-slate-500">{COLLEGE_INFO.shortName}</div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-[0_2px_6px_rgba(15,33,55,0.03),0_22px_48px_-26px_rgba(15,33,55,0.22)] sm:p-9">
            <div className="mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-[#0F2137]">
                {isFirstTimeAdminSetup
                  ? 'Create Admin Account'
                  : 'Sign in with Email'}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                {isFirstTimeAdminSetup
                  ? 'Enter your email ID and password to set up your EduTrack workspace.'
                  : 'Use your registered email ID to open your dashboard.'}
              </p>
            </div>

            {/* Role Filter Tabs */}
            <div className="mb-6 grid grid-cols-4 gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1">
              {[
                { id: 'auto', label: 'Any' },
                { id: 'admin', label: 'Admin' },
                { id: 'teacher', label: 'Teacher' },
                { id: 'student', label: 'Student' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setRole(tab.id);
                    setError('');
                  }}
                  className={`rounded-md py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    role === tab.id
                      ? 'bg-white text-[#0F2137] shadow-sm'
                      : 'text-slate-600 hover:text-[#0F2137]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-[#B91C1C]">
                  {error}
                </div>
              )}

              {isFirstTimeAdminSetup && (
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Full Name
                  </span>
                  <div className="relative">
                    <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Dr. Kavitha Sundaram"
                      className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#23466E] focus:outline-none"
                    />
                  </div>
                </label>
              )}

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {role === 'teacher'
                    ? 'Teacher Email ID or Teacher ID'
                    : role === 'student'
                    ? 'Student Email ID or Register No.'
                    : 'Email ID'}
                </span>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={role === 'teacher' || role === 'student' ? 'text' : 'email'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={
                      role === 'teacher'
                        ? 'e.g., ravi@edutrack.edu or FAC-CSE-01'
                        : role === 'student'
                        ? 'e.g., aarav@edutrack.edu or 23CSE001'
                        : 'you@college.edu'
                    }
                    required
                    autoComplete="email"
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#23466E] focus:outline-none"
                  />
                </div>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Password
                </span>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      isFirstTimeAdminSetup
                        ? 'Create a password (min 6 characters)'
                        : 'Enter your password'
                    }
                    required
                    autoComplete={isFirstTimeAdminSetup ? 'new-password' : 'current-password'}
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#23466E] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F2137] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#183251] disabled:opacity-60"
              >
                {submitting
                  ? 'Please wait...'
                  : isFirstTimeAdminSetup
                  ? 'Create Workspace & Sign In'
                  : 'Sign In'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Helpful Dynamic Guidance */}
            <div className="mt-6 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500">
              {role === 'teacher' && publicCampusStats.teachers_count === 0 ? (
                <p>
                  No teachers have been added yet. Switch to{' '}
                  <button
                    type="button"
                    onClick={() => setRole('admin')}
                    className="font-semibold text-[#0F2137] hover:underline"
                  >
                    Admin
                  </button>{' '}
                  to create the workspace and add teachers with their email ID.
                </p>
              ) : role === 'student' && publicCampusStats.students_count === 0 ? (
                <p>
                  No students have been added yet. Switch to{' '}
                  <button
                    type="button"
                    onClick={() => setRole('teacher')}
                    className="font-semibold text-[#0F2137] hover:underline"
                  >
                    Teacher
                  </button>{' '}
                  to sign in and enroll students with auto-generated login credentials.
                </p>
              ) : hasAdmin ? (
                <p>
                  Connected to <strong>Supabase</strong>. Sign in with your registered
                  email ID (or Teacher ID / Register Number) and password.
                </p>
              ) : (
                <p>
                  First-time setup: create your Administrator account in Supabase.
                  Every teacher and student you add will get instant login access.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
