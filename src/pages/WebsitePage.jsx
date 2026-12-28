import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Users,
  CalendarCheck,
  BookOpen,
  UserCheck,
  Building2,
  TrendingUp,
  ShieldCheck,
  RefreshCw,
  ArrowRight,
  Menu,
  X,
  CheckCircle2,
  Target,
  Eye,
  Cpu,
  Globe,
  Radio,
  Zap,
  Cog,
  Landmark,
  Sparkles,
  Lock,
  Layers,
  Clock,
  LayoutDashboard,
  Mail,
  MapPin,
  Phone,
  Copy,
  Check,
  AlertCircle,
  Info,
  Send,
  BarChart3,
} from 'lucide-react';
import { useEduTrack } from '../context/EduTrackContext.jsx';

const FEATURES = [
  {
    icon: Users,
    title: 'Student Management',
    description:
      'Maintain organized student records with register numbers, department assignments, academic years, and portal credentials.',
    iconBg: 'bg-[#172B4D] text-[#F2B84B]',
  },
  {
    icon: CalendarCheck,
    title: 'Attendance Management',
    description:
      'Record daily attendance efficiently with automatic percentage calculation, status tracking, and shortage visibility.',
    iconBg: 'bg-[#315EAA] text-white',
  },
  {
    icon: BookOpen,
    title: 'Academic Marks Management',
    description:
      'Enter internal and external subject marks with automatic totals, percentage summaries, and printable marksheets.',
    iconBg: 'bg-[#15803D] text-white',
  },
  {
    icon: UserCheck,
    title: 'Student Profile Management',
    description:
      'Keep personal, contact, academic, and enrollment details structured and easy to access for authorized users.',
    iconBg: 'bg-[#1E4068] text-white',
  },
  {
    icon: Building2,
    title: 'Department Management',
    description:
      'Organize faculty, students, reports, and attendance sheets cleanly across each engineering department.',
    iconBg: 'bg-[#F2B84B] text-[#172B4D]',
  },
  {
    icon: TrendingUp,
    title: 'Academic Performance Tracking',
    description:
      'Track attendance trends, subject performance, and 75% compliance benchmarks across classes and departments.',
    iconBg: 'bg-[#315EAA] text-[#EAF2FF]',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Authentication',
    description:
      'Role-based access ensures administrators, teachers, and students only access their authorized portals and records.',
    iconBg: 'bg-[#172B4D] text-white',
  },
  {
    icon: RefreshCw,
    title: 'Real-Time Information Updates',
    description:
      'Attendance saves, mark updates, student changes, and reports reflect immediately across connected views.',
    iconBg: 'bg-[#0F766E] text-white',
  },
];

const DEPARTMENT_DETAILS = [
  {
    code: 'CSE',
    name: 'Computer Science Engineering',
    icon: Cpu,
    description:
      'Core computing, algorithms, distributed systems, database engineering, and modern software development.',
    accent: 'from-[#172B4D] to-[#315EAA]',
  },
  {
    code: 'IT',
    name: 'Information Technology',
    icon: Globe,
    description:
      'Enterprise networks, cloud infrastructure, cybersecurity fundamentals, and scalable web technologies.',
    accent: 'from-[#1E3A6D] to-[#315EAA]',
  },
  {
    code: 'ECE',
    name: 'Electronics and Communication Engineering',
    icon: Radio,
    description:
      'VLSI design, embedded systems, digital signal processing, and modern communication networks.',
    accent: 'from-[#172B4D] to-[#23466E]',
  },
  {
    code: 'EEE',
    name: 'Electrical and Electronics Engineering',
    icon: Zap,
    description:
      'Power systems, electrical machines, control engineering, and sustainable renewable energy grids.',
    accent: 'from-[#203B66] to-[#315EAA]',
  },
  {
    code: 'MECH',
    name: 'Mechanical Engineering',
    icon: Cog,
    description:
      'Thermodynamics, manufacturing automation, CAD/CAM design, robotics, and structural mechanics.',
    accent: 'from-[#172B4D] to-[#2E4E7E]',
  },
  {
    code: 'CIVIL',
    name: 'Civil Engineering',
    icon: Landmark,
    description:
      'Structural analysis, geotechnical engineering, transportation planning, and modern urban surveying.',
    accent: 'from-[#1C355A] to-[#315EAA]',
  },
];

const WHY_CHOOSE = [
  {
    icon: Sparkles,
    title: 'Simple and user-friendly interface',
    text: 'Clean layouts and intuitive workflows designed for everyday use by faculty and students.',
  },
  {
    icon: Lock,
    title: 'Secure student information',
    text: 'Role-protected routes ensure each user views only the records meant for their account.',
  },
  {
    icon: Layers,
    title: 'Organized academic records',
    text: 'Student profiles, attendance logs, marks, and reports stay structured in one place.',
  },
  {
    icon: Clock,
    title: 'Efficient attendance tracking',
    text: 'Batch marking, automatic percentages, and printable A4 reports save hours of manual work.',
  },
  {
    icon: Users,
    title: 'Easy access for teachers and students',
    text: 'Dedicated Teacher and Student portals present the exact tools and data each role needs.',
  },
  {
    icon: BarChart3,
    title: 'Better academic monitoring',
    text: 'Instant visibility into 75% attendance targets, pending marks, and department summaries.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: ShieldCheck,
    title: 'Login securely',
    description:
      'Sign in using your registered email ID or ID number through the protected Admin, Teacher, or Student portal.',
  },
  {
    step: '02',
    icon: LayoutDashboard,
    title: 'Access your personalized dashboard',
    description:
      'Land directly on the dashboard built for your role with live summaries, quick actions, and clean navigation.',
  },
  {
    step: '03',
    icon: TrendingUp,
    title: 'Manage and monitor academic information',
    description:
      'Update student profiles, mark attendance, manage marks, track progress, and print A4 reports effortlessly.',
  },
];

function getDashboardRoute(user) {
  if (!user) return '/login';
  if (user.role === 'teacher') return '/teacher/dashboard';
  if (user.role === 'student') return '/student/dashboard';
  return '/admin/dashboard/profile';
}

export function WebsitePage() {
  const { college, currentUser, publicCampusStats, departments } = useEduTrack();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Contact form state (honest client-side validation + mailto/copy draft, no fake delivery claim)
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [contactErrors, setContactErrors] = useState({});
  const [preparedDraft, setPreparedDraft] = useState(null);
  const [copiedDraft, setCopiedDraft] = useState(false);

  const uniqueStudentCount = publicCampusStats.students_count;
  const teacherCount = publicCampusStats.teachers_count;
  const departmentCount = publicCampusStats.departments_count || departments.length;
  const dashboardRoute = getDashboardRoute(currentUser);

  const handleContactChange = (field, value) => {
    setContactForm((prev) => ({ ...prev, [field]: value }));
    if (contactErrors[field]) {
      setContactErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (preparedDraft) setPreparedDraft(null);
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    const name = contactForm.name.trim();
    const email = contactForm.email.trim();
    const subject = contactForm.subject.trim();
    const message = contactForm.message.trim();

    if (name.length < 2) nextErrors.name = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (subject.length < 3) nextErrors.subject = 'Please enter a short subject.';
    if (message.length < 10) {
      nextErrors.message = 'Please enter a message of at least 10 characters.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setContactErrors(nextErrors);
      setPreparedDraft(null);
      return;
    }

    setContactErrors({});
    const formattedText = `From: ${name} <${email}>\nSubject: ${subject}\n\n${message}`;
    const mailtoHref = `mailto:admin@edutrack.edu?subject=${encodeURIComponent(
      `[EduTrack Inquiry] ${subject}`
    )}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`)}`;

    setPreparedDraft({ name, email, subject, message, formattedText, mailtoHref });
    setCopiedDraft(false);
  };

  const handleCopyDraft = async () => {
    if (!preparedDraft) return;
    try {
      await navigator.clipboard.writeText(preparedDraft.formattedText);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = preparedDraft.formattedText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedDraft(true);
    setTimeout(() => setCopiedDraft(false), 2500);
  };

  return (
    <div id="home" className="min-h-screen bg-[#F5F7FB] text-[#172B4D]">
      {/* Sticky Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a href="#home" className="flex items-center gap-3 min-w-0 group">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#172B4D] to-[#315EAA] text-[#F2B84B] shadow-sm transition-transform duration-200 group-hover:scale-105">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="font-display text-lg font-bold tracking-tight text-[#172B4D] leading-tight">
                EduTrack
              </div>
              <div className="text-[11px] font-medium text-slate-500 truncate">
                {college.shortName} · Academic Management
              </div>
            </div>
          </a>

          <nav
            className="hidden items-center gap-7 text-sm font-medium text-slate-600 lg:flex"
            aria-label="Primary navigation"
          >
            <a href="#home" className="transition-colors hover:text-[#315EAA]">
              Home
            </a>
            <a href="#about" className="transition-colors hover:text-[#315EAA]">
              About Us
            </a>
            <a href="#features" className="transition-colors hover:text-[#315EAA]">
              Features
            </a>
            <a href="#departments" className="transition-colors hover:text-[#315EAA]">
              Departments
            </a>
            <a href="#contact" className="transition-colors hover:text-[#315EAA]">
              Contact Us
            </a>
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex shrink-0">
            {currentUser ? (
              <Link
                to={dashboardRoute}
                className="inline-flex items-center gap-2 rounded-xl bg-[#172B4D] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#315EAA] whitespace-nowrap"
              >
                <LayoutDashboard className="h-4 w-4 text-[#F2B84B]" />
                Go to Dashboard
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-[#172B4D] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#315EAA] whitespace-nowrap"
              >
                Login
                <ArrowRight className="h-4 w-4 text-[#F2B84B]" />
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#172B4D] hover:bg-[#EAF2FF] lg:hidden"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 shadow-xl lg:hidden animate-fade-in">
            <nav className="flex flex-col gap-1 text-sm font-medium text-[#172B4D]">
              {[
                { label: 'Home', href: '#home' },
                { label: 'About Us', href: '#about' },
                { label: 'Features', href: '#features' },
                { label: 'Departments', href: '#departments' },
                { label: 'Contact Us', href: '#contact' },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 transition-colors hover:bg-[#EAF2FF] hover:text-[#315EAA]"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mt-4 border-t border-slate-100 pt-4">
              <Link
                to={currentUser ? dashboardRoute : '/login'}
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-4 py-2.5 text-sm font-semibold text-white"
              >
                {currentUser ? 'Go to Dashboard' : 'Login'}
                <ArrowRight className="h-4 w-4 text-[#F2B84B]" />
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#172B4D] via-[#1C3866] to-[#315EAA] text-white">
        <img
          src="/src/assets/images/college_campus_hall_1797934632636.jpg"
          alt="College campus architecture"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-15"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -right-32 h-[420px] w-[420px] rounded-full bg-[#F2B84B]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-[360px] w-[360px] rounded-full bg-[#EAF2FF]/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7 animate-scale-in">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#F2B84B]/40 bg-[#F2B84B]/15 px-3.5 py-1.5 text-xs font-semibold text-[#FBE1A6]">
                <GraduationCap className="h-3.5 w-3.5" />
                {college.name}
              </div>

              <h1 className="mt-5 font-display text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[54px]">
                Smart Education. Better Management.{' '}
                <span className="text-[#F2B84B]">Brighter Futures.</span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#EAF2FF]/90 sm:text-lg">
                EduTrack is an intelligent student management platform designed to simplify
                academic administration, improve attendance monitoring and make student
                information accessible in one organized digital platform.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to={currentUser ? dashboardRoute : '/login'}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F2B84B] px-6 py-3.5 text-sm font-bold text-[#172B4D] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F7C768]"
                >
                  {currentUser ? 'Open My Dashboard' : 'Get Started'}
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <a
                  href="#features"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition-all duration-200 hover:bg-white/20"
                >
                  Explore Features
                </a>
              </div>

              {/* Clean Real Workspace Counts */}
              <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/15 pt-6">
                <div>
                  <div className="font-mono text-2xl font-bold tabular-nums text-[#F2B84B] sm:text-3xl">
                    {departmentCount}
                  </div>
                  <div className="mt-0.5 text-xs text-[#EAF2FF]/80">Departments</div>
                </div>
                <div>
                  <div className="font-mono text-2xl font-bold tabular-nums text-white sm:text-3xl">
                    {teacherCount}
                  </div>
                  <div className="mt-0.5 text-xs text-[#EAF2FF]/80">Registered Faculty</div>
                </div>
                <div>
                  <div className="font-mono text-2xl font-bold tabular-nums text-white sm:text-3xl">
                    {uniqueStudentCount}
                  </div>
                  <div className="mt-0.5 text-xs text-[#EAF2FF]/80">Enrolled Students</div>
                </div>
              </div>
            </div>

            {/* Education-Related Vector Illustration + Platform Preview */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur-md shadow-2xl">
                <svg
                  viewBox="0 0 380 230"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Illustration of EduTrack smart academic management platform"
                >
                  <defs>
                    <linearGradient id="heroCardGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
                      <stop offset="100%" stopColor="#EAF2FF" stopOpacity="0.96" />
                    </linearGradient>
                    <linearGradient id="heroNavyGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#172B4D" />
                      <stop offset="100%" stopColor="#315EAA" />
                    </linearGradient>
                  </defs>

                  {/* Main Dashboard Card Illustration */}
                  <rect x="14" y="16" width="352" height="198" rx="18" fill="url(#heroCardGrad)" />
                  <rect x="14" y="16" width="352" height="44" rx="18" fill="url(#heroNavyGrad)" />
                  <rect x="14" y="42" width="352" height="18" fill="url(#heroNavyGrad)" />

                  {/* Window Dots */}
                  <circle cx="38" cy="38" r="5" fill="#F2B84B" />
                  <circle cx="54" cy="38" r="5" fill="#FFFFFF" fillOpacity="0.35" />
                  <circle cx="70" cy="38" r="5" fill="#FFFFFF" fillOpacity="0.35" />
                  <text
                    x="92"
                    y="42"
                    fill="#FFFFFF"
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    EduTrack Academic Portal
                  </text>

                  {/* Mini Stat Tiles */}
                  <rect x="30" y="76" width="100" height="54" rx="10" fill="#FFFFFF" stroke="#CBD5E1" />
                  <rect x="42" y="88" width="44" height="6" rx="3" fill="#94A3B8" />
                  <rect x="42" y="102" width="60" height="14" rx="4" fill="#172B4D" />

                  <rect x="140" y="76" width="100" height="54" rx="10" fill="#FFFFFF" stroke="#CBD5E1" />
                  <rect x="152" y="88" width="48" height="6" rx="3" fill="#94A3B8" />
                  <rect x="152" y="102" width="52" height="14" rx="4" fill="#315EAA" />

                  <rect x="250" y="76" width="100" height="54" rx="10" fill="#FFFFFF" stroke="#CBD5E1" />
                  <rect x="262" y="88" width="42" height="6" rx="3" fill="#94A3B8" />
                  <rect x="262" y="102" width="58" height="14" rx="4" fill="#F2B84B" />

                  {/* Mini Attendance Chart Bars */}
                  <rect x="30" y="142" width="210" height="56" rx="10" fill="#FFFFFF" stroke="#CBD5E1" />
                  <rect x="46" y="172" width="16" height="18" rx="4" fill="#315EAA" />
                  <rect x="72" y="160" width="16" height="30" rx="4" fill="#172B4D" />
                  <rect x="98" y="166" width="16" height="24" rx="4" fill="#315EAA" />
                  <rect x="124" y="154" width="16" height="36" rx="4" fill="#172B4D" />
                  <rect x="150" y="162" width="16" height="28" rx="4" fill="#F2B84B" />
                  <rect x="176" y="156" width="16" height="34" rx="4" fill="#172B4D" />
                  <rect x="202" y="150" width="16" height="40" rx="4" fill="#315EAA" />

                  {/* Circular Attendance Ring Graphic */}
                  <rect x="250" y="142" width="100" height="56" rx="10" fill="#FFFFFF" stroke="#CBD5E1" />
                  <circle cx="300" cy="170" r="19" fill="none" stroke="#E2E8F0" strokeWidth="6" />
                  <circle
                    cx="300"
                    cy="170"
                    r="19"
                    fill="none"
                    stroke="#15803D"
                    strokeWidth="6"
                    strokeDasharray="92 120"
                    strokeLinecap="round"
                    transform="rotate(-90 300 170)"
                  />
                  <circle cx="300" cy="170" r="6" fill="#F2B84B" />
                </svg>

                <div className="mt-5 grid grid-cols-2 gap-3 text-xs text-[#EAF2FF]">
                  <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2.5">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#F2B84B]" />
                    <span>Protected Portals</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2.5">
                    <CalendarCheck className="h-4 w-4 shrink-0 text-[#F2B84B]" />
                    <span>A4 Print Reports</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About EduTrack Section */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-18 sm:px-6 sm:py-22 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#EAF2FF] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#315EAA]">
              About EduTrack
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#172B4D] sm:text-4xl">
              What is EduTrack?
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              EduTrack is a modern college Student Attendance and Management System built to
              replace scattered spreadsheets and paper registers with one dependable, organized
              academic workspace.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              From onboarding faculty and enrolling students to recording daily attendance,
              managing internal and external marks, and generating official printable A4 reports,
              every academic workflow lives together seamlessly.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF2FF] text-[#315EAA]">
                  <Target className="h-5 w-5" />
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-[#172B4D]">
                  Our Purpose
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Simplify everyday academic administration and eliminate errors in attendance
                  calculation, mark compilation, and record sharing.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF7E6] text-[#B8862D]">
                  <Eye className="h-5 w-5" />
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-[#172B4D]">
                  Our Vision
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Empower educational institutions with transparent, accessible digital tools that
                  help both educators and learners thrive.
                </p>
              </div>
            </div>
          </div>

          {/* How EduTrack helps Teachers & Students */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#172B4D] text-[#F2B84B]">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-xl font-bold text-[#172B4D]">
                How EduTrack Helps Teachers
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                {[
                  'Enroll students and share auto-generated login credentials in seconds.',
                  'Mark daily Present, Absent, and Late status with batch controls.',
                  'Enter internal and external marks with instant totals and grades.',
                  'Submit structured daily work reports and print class registers cleanly.',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#315EAA]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#315EAA] text-white">
                <GraduationCap className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-xl font-bold text-[#172B4D]">
                How EduTrack Helps Students
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                {[
                  'View personal academic profile details anytime in one portal.',
                  'Monitor live attendance percentage and stay ahead of the 75% target.',
                  'Review subject-wise internal, external, total marks, and grades.',
                  'Print clean, official A4 attendance reports and marksheets as PDF.',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>

            <div className="sm:col-span-2 rounded-2xl border border-[#315EAA]/20 bg-gradient-to-r from-[#EAF2FF] to-white p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#315EAA]">
                  Built For Colleges
                </div>
                <div className="mt-1 font-display text-lg font-bold text-[#172B4D]">
                  Ready for {college.shortName} · Academic Year {college.academicYear}
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {college.affiliation}
                </p>
              </div>
              <Link
                to="/login"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#172B4D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#315EAA] whitespace-nowrap"
              >
                Open Portal
                <ArrowRight className="h-4 w-4 text-[#F2B84B]" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8 Features Section */}
      <section id="features" className="border-y border-slate-200/80 bg-white py-18 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#EAF2FF] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#315EAA]">
              Core Features
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#172B4D] sm:text-4xl">
              Powerful modules designed for academic excellence
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Eight integrated capabilities covering everything from enrollment to printable A4
              performance reports.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <article
                  key={feat.title}
                  className="group flex flex-col rounded-2xl border border-slate-200/90 bg-[#F5F7FB]/65 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#315EAA]/35 hover:bg-white hover:shadow-lg"
                >
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl shadow-xs transition-transform duration-200 group-hover:scale-105 ${feat.iconBg}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-base font-bold text-[#172B4D]">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {feat.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Departments Section */}
      <section id="departments" className="mx-auto max-w-7xl px-4 py-18 sm:px-6 sm:py-22 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FEF7E6] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#9A6E1F]">
              Academic Wings
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#172B4D] sm:text-4xl">
              Departments supported by EduTrack
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Dedicated organization for faculty, students, attendance sheets, and daily reports
              across engineering disciplines.
            </p>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {DEPARTMENT_DETAILS.map((dept) => {
            const Icon = dept.icon;
            return (
              <article
                key={dept.code}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-[#315EAA]/40 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br text-[#F2B84B] shadow-xs ${dept.accent}`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="rounded-lg bg-[#EAF2FF] px-3 py-1 font-mono text-xs font-bold text-[#315EAA]">
                      {dept.code}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-[#172B4D] leading-snug">
                    {dept.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {dept.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Why Choose EduTrack & How It Works */}
      <section className="border-y border-slate-200/80 bg-[#EAF2FF]/55 py-18 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#315EAA] shadow-xs">
              Why Choose EduTrack?
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#172B4D] sm:text-4xl">
              Built for clarity, accuracy and ease of use
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-[#315EAA]/35 hover:shadow-sm"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF2FF] text-[#315EAA]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#172B4D]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.text}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* How It Works */}
          <div className="mt-16 rounded-3xl bg-gradient-to-br from-[#172B4D] to-[#23457A] p-8 text-white shadow-xl sm:p-10">
            <div className="text-center max-w-xl mx-auto">
              <div className="text-xs font-bold uppercase tracking-wider text-[#F2B84B]">
                How It Works
              </div>
              <h3 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
                Get started in three simple steps
              </h3>
            </div>

            <div className="mt-9 grid grid-cols-1 gap-6 md:grid-cols-3">
              {HOW_IT_WORKS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="relative rounded-2xl border border-white/15 bg-white/8 p-6 backdrop-blur-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-3xl font-bold text-[#F2B84B]">
                        {item.step}
                      </span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/12 text-[#EAF2FF]">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                    <h4 className="mt-4 font-display text-lg font-bold text-white">
                      {item.title}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-[#EAF2FF]/85">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Teacher & Student Login Portal Cards */}
      <section id="portals" className="mx-auto max-w-7xl px-4 py-18 sm:px-6 sm:py-22 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#EAF2FF] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#315EAA]">
            Portal Access
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#172B4D] sm:text-4xl">
            Access your EduTrack portal
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Select your role below to sign in securely with your existing credentials.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 max-w-4xl mx-auto">
          {/* Teacher Portal Card */}
          <article className="flex flex-col justify-between rounded-3xl border border-[#172B4D]/15 bg-gradient-to-br from-[#172B4D] to-[#264778] p-8 text-white shadow-lg transition-transform duration-200 hover:-translate-y-1">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[#F2B84B] text-[#172B4D]">
                  <Users className="h-6 w-6" />
                </div>
                <span className="rounded-full border border-[#F2B84B]/35 bg-[#F2B84B]/15 px-3 py-1 text-[11px] font-semibold text-[#FBE1A6]">
                  Faculty Access
                </span>
              </div>
              <h3 className="mt-6 font-display text-2xl font-bold text-white">
                Teacher Portal
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#EAF2FF]/90">
                Manage student information, attendance records and academic marks through one
                organized platform.
              </p>
            </div>
            <Link
              to="/login?role=teacher"
              className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F2B84B] px-5 py-3 text-sm font-bold text-[#172B4D] transition-colors hover:bg-[#F7C768]"
            >
              Teacher Login
              <ArrowRight className="h-4 w-4" />
            </Link>
          </article>

          {/* Student Portal Card */}
          <article className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-8 text-[#172B4D] shadow-lg transition-transform duration-200 hover:-translate-y-1">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[#315EAA] text-white">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <span className="rounded-full border border-[#315EAA]/25 bg-[#EAF2FF] px-3 py-1 text-[11px] font-semibold text-[#315EAA]">
                  Student Access
                </span>
              </div>
              <h3 className="mt-6 font-display text-2xl font-bold text-[#172B4D]">
                Student Portal
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Access your personal information, attendance records and academic performance.
              </p>
            </div>
            <Link
              to="/login?role=student"
              className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#315EAA] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#172B4D]"
            >
              Student Login
              <ArrowRight className="h-4 w-4" />
            </Link>
          </article>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          College administrator? Open{' '}
          <Link to="/admin" className="font-semibold text-[#315EAA] hover:underline">
            Admin Login (/admin)
          </Link>
          .
        </p>
      </section>

      {/* Contact Section */}
      <section id="contact" className="border-t border-slate-200/80 bg-white py-18 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#EAF2FF] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#315EAA]">
                Contact Us
              </span>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#172B4D] sm:text-4xl">
                Have a question about EduTrack?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Reach out for academic portal assistance, account onboarding, or department
                support. Prepare your inquiry using the form to open in your email app or copy.
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF2FF] text-[#315EAA]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#172B4D]">Campus Address</div>
                    <div className="mt-0.5 text-sm text-slate-600">{college.address}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEF7E6] text-[#9A6E1F]">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#172B4D]">Email</div>
                    <div className="mt-0.5 text-sm text-slate-600">admin@edutrack.edu</div>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF2FF] text-[#315EAA]">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#172B4D]">Academic Office</div>
                    <div className="mt-0.5 text-sm text-slate-600">
                      Mon – Sat, 9:00 AM – 4:30 PM
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleContactSubmit}
                noValidate
                className="rounded-3xl border border-slate-200 bg-[#F5F7FB] p-6 shadow-xs sm:p-8 space-y-4"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-[#172B4D]">
                      Name <span className="text-red-600">*</span>
                    </span>
                    <input
                      type="text"
                      value={contactForm.name}
                      onChange={(e) => handleContactChange('name', e.target.value)}
                      placeholder="Your full name"
                      className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#172B4D] placeholder:text-slate-400 focus:outline-none ${
                        contactErrors.name
                          ? 'border-red-400 focus:border-red-500'
                          : 'border-slate-200 focus:border-[#315EAA]'
                      }`}
                    />
                    {contactErrors.name && (
                      <span className="mt-1 flex items-center gap-1 text-xs text-red-600">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {contactErrors.name}
                      </span>
                    )}
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-[#172B4D]">
                      Email <span className="text-red-600">*</span>
                    </span>
                    <input
                      type="email"
                      value={contactForm.email}
                      onChange={(e) => handleContactChange('email', e.target.value)}
                      placeholder="you@college.edu"
                      className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#172B4D] placeholder:text-slate-400 focus:outline-none ${
                        contactErrors.email
                          ? 'border-red-400 focus:border-red-500'
                          : 'border-slate-200 focus:border-[#315EAA]'
                      }`}
                    />
                    {contactErrors.email && (
                      <span className="mt-1 flex items-center gap-1 text-xs text-red-600">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {contactErrors.email}
                      </span>
                    )}
                  </label>
                </div>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-[#172B4D]">
                    Subject <span className="text-red-600">*</span>
                  </span>
                  <input
                    type="text"
                    value={contactForm.subject}
                    onChange={(e) => handleContactChange('subject', e.target.value)}
                    placeholder="e.g., Portal login assistance"
                    className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#172B4D] placeholder:text-slate-400 focus:outline-none ${
                      contactErrors.subject
                        ? 'border-red-400 focus:border-red-500'
                        : 'border-slate-200 focus:border-[#315EAA]'
                    }`}
                  />
                  {contactErrors.subject && (
                    <span className="mt-1 flex items-center gap-1 text-xs text-red-600">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {contactErrors.subject}
                    </span>
                  )}
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-[#172B4D]">
                    Message <span className="text-red-600">*</span>
                  </span>
                  <textarea
                    rows={4}
                    value={contactForm.message}
                    onChange={(e) => handleContactChange('message', e.target.value)}
                    placeholder="Write your inquiry here..."
                    className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#172B4D] placeholder:text-slate-400 focus:outline-none ${
                      contactErrors.message
                        ? 'border-red-400 focus:border-red-500'
                        : 'border-slate-200 focus:border-[#315EAA]'
                    }`}
                  />
                  {contactErrors.message && (
                    <span className="mt-1 flex items-center gap-1 text-xs text-red-600">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {contactErrors.message}
                    </span>
                  )}
                </label>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#315EAA] sm:w-auto"
                >
                  <Send className="h-4 w-4 text-[#F2B84B]" />
                  Submit Message
                </button>

                {/* Honest Submission Feedback (No fake backend delivery claim) */}
                {preparedDraft && (
                  <div
                    role="status"
                    className="rounded-2xl border border-[#315EAA]/25 bg-[#EAF2FF] p-4 text-sm text-[#172B4D]"
                  >
                    <div className="flex items-start gap-2.5">
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#315EAA]" />
                      <div className="flex-1">
                        <div className="font-semibold">
                          Direct message submission is not connected to a backend server
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-700">
                          Your message was validated locally and has <strong>not</strong> been sent
                          automatically. Use either button below to send it via your email app or
                          copy the draft.
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <a
                            href={preparedDraft.mailtoHref}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#172B4D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#315EAA]"
                          >
                            <Mail className="h-3.5 w-3.5 text-[#F2B84B]" />
                            Open in Email App
                          </a>
                          <button
                            type="button"
                            onClick={handleCopyDraft}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#172B4D] hover:bg-slate-50"
                          >
                            {copiedDraft ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#15803D]" />
                                Draft Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                Copy Message
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#172B4D] text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-1">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F2B84B] text-[#172B4D]">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-display text-lg font-bold text-white">EduTrack</div>
                  <div className="text-[11px] text-[#F2B84B]">{college.shortName}</div>
                </div>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-slate-300/85">
                An intelligent student attendance and academic management platform designed for
                clear, organized, and dependable college administration.
              </p>
            </div>

            <div>
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#F2B84B]">
                Quick Links
              </h4>
              <ul className="mt-3 space-y-2 text-xs">
                <li>
                  <a href="#home" className="hover:text-white">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#about" className="hover:text-white">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="#departments" className="hover:text-white">
                    Departments
                  </a>
                </li>
                <li>
                  <a href="#contact" className="hover:text-white">
                    Contact Us
                  </a>
                </li>
                <li>
                  <Link to="/admin" className="text-[#F2B84B] hover:underline">
                    Admin Login
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#F2B84B]">
                Features
              </h4>
              <ul className="mt-3 space-y-2 text-xs">
                <li>
                  <a href="#features" className="hover:text-white">
                    Student Management
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-white">
                    Attendance Tracking
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-white">
                    Academic Marks
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-white">
                    Performance Reports
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#F2B84B]">
                Contact
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-slate-300/85">
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F2B84B]" />
                  <span>{college.address}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[#F2B84B]" />
                  <span>admin@edutrack.edu</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-6 text-xs text-slate-400">
            <span>
              &copy; {new Date().getFullYear()} EduTrack · {college.name}. All rights reserved.
            </span>
            <span>Student Attendance &amp; Management System</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
