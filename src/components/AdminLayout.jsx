import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  ClipboardList,
  Building2,
  CalendarCheck,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { CollegeCrest } from './CollegeCrest.jsx';
import { useEduTrack } from '../context/EduTrackContext.jsx';

// Exact 7-item Admin Dashboard sidebar as required
const NAV_ITEMS = [
  { label: 'Dashboard', to: '/admin/dashboard/profile', icon: LayoutDashboard, matchPrefix: ['/admin/dashboard/profile', '/admin/dashboard'] },
  { label: 'Student Management', to: '/admin/dashboard/students', icon: GraduationCap },
  { label: 'Teacher Management', to: '/admin/dashboard/teachers', icon: Users },
  { label: 'Teacher Daily Reports', to: '/admin/dashboard/teacher-reports', icon: ClipboardList },
  { label: 'Department Management', to: '/admin/dashboard/departments', icon: Building2 },
  { label: 'Attendance Reports', to: '/admin/dashboard/attendance', icon: CalendarCheck },
];

function getBreadcrumbLabel(pathname) {
  if (pathname.startsWith('/admin/dashboard/departments/')) return 'Department Details';
  if (pathname.startsWith('/admin/dashboard/departments')) return 'Department Management';
  if (pathname.startsWith('/admin/dashboard/students')) return 'Student Management';
  if (pathname.startsWith('/admin/dashboard/teacher-reports')) return 'Teacher Daily Reports';
  if (pathname.startsWith('/admin/dashboard/teachers')) return 'Teacher Management';
  if (pathname.startsWith('/admin/dashboard/attendance')) return 'Attendance Reports';
  return 'Dashboard Profile';
}

export function AdminLayout() {
  const { currentUser, adminAccount, logout, college } = useEduTrack();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const adminName = currentUser?.name || adminAccount?.name || 'Administrator';
  const adminEmail = currentUser?.email || adminAccount?.email || '';
  const initials = adminName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('') || 'A';

  const handleLogout = async () => {
    await logout();
    navigate('/login?role=admin');
  };

  const isNavItemActive = (item) => {
    if (item.matchPrefix) {
      return item.matchPrefix.includes(location.pathname);
    }
    return location.pathname.startsWith(item.to);
  };

  const activeBreadcrumb = getBreadcrumbLabel(location.pathname);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#0B1A2D] via-[#0F2137] to-[#132A45] text-slate-200">
      {/* Brand Block */}
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-6">
        <div className="flex items-center gap-3 min-w-0">
          <CollegeCrest className="h-9 w-9 shrink-0" variant="dark" />
          <div className="min-w-0">
            <div className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap truncate leading-tight">
              EduTrack
            </div>
            <div className="text-[11px] text-[#E8CFA0]/90 whitespace-nowrap truncate">
              {college.shortName} Admin
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3.5 py-6" aria-label="Admin Navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isNavItemActive(item);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={`group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 whitespace-nowrap ${
                active
                  ? 'bg-white/12 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                  : 'text-slate-300/90 hover:bg-white/6 hover:text-white'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#E3B866]"
                />
              )}
              <Icon
                className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                  active ? 'text-[#E3B866]' : 'text-slate-400 group-hover:text-slate-200'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Logout Menu Item (#7) */}
      <div className="border-t border-white/10 px-3.5 py-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300/90 transition-colors hover:bg-red-500/15 hover:text-red-200 whitespace-nowrap"
        >
          <LogOut className="h-[18px] w-[18px] shrink-0 text-slate-400" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="app-shell flex min-h-screen bg-[#F3F6FA]">
      {/* Desktop Fixed Sidebar */}
      <aside className="no-print hidden w-[264px] shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div
          className="no-print fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-[#0B192C]/60 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-[268px] max-w-[82vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Clean Single-Row Top Bar */}
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/75 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden text-slate-400 sm:inline whitespace-nowrap">
                EduTrack
              </span>
              <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-[#0F2137] truncate whitespace-nowrap">
                {activeBreadcrumb}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden text-right sm:block">
              <div className="text-sm font-semibold text-[#0F2137] leading-tight whitespace-nowrap">
                {adminName}
              </div>
              <div className="text-[11px] text-slate-500 whitespace-nowrap">
                {adminEmail || `Academic Year ${college.academicYear}`}
              </div>
            </div>
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F2137] to-[#1E4068] font-display text-xs font-bold text-[#F0D5A0] shadow-sm"
              aria-hidden="true"
            >
              {initials}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-9 lg:py-8">
          <div className="mx-auto max-w-[1280px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
