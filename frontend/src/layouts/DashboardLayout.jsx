import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, Stethoscope, Calendar, FileText,
  CreditCard, User, LogOut, Menu, X, Heart, Bell, ChevronDown,
} from 'lucide-react';

// Navigation config keyed by required roles (empty array = all roles)
const NAV_ITEMS = [
  { to: '/dashboard',          label: 'Dashboard',     icon: LayoutDashboard, roles: [] },
  { to: '/patients',           label: 'Patients',      icon: Users,           roles: ['admin', 'receptionist', 'doctor'] },
  { to: '/doctors',            label: 'Doctors',       icon: Stethoscope,     roles: ['admin', 'receptionist', 'patient'] },
  { to: '/appointments',       label: 'Appointments',  icon: Calendar,        roles: ['admin', 'receptionist'] },
  { to: '/appointments/my',    label: 'My Appointments', icon: Calendar,      roles: ['doctor', 'patient'] },
  { to: '/prescriptions',      label: 'Prescriptions', icon: FileText,        roles: ['admin'] },
  { to: '/prescriptions/my',   label: 'My Prescriptions', icon: FileText,     roles: ['doctor', 'patient'] },
  { to: '/prescriptions/new',  label: 'Write Prescription', icon: FileText,   roles: ['doctor'] },
  { to: '/billing',            label: 'Billing',       icon: CreditCard,      roles: ['admin', 'receptionist'] },
  { to: '/billing/my',         label: 'My Bills',      icon: CreditCard,      roles: ['patient'] },
  { to: '/profile',            label: 'Profile',       icon: User,            roles: [] },
];

// Group items for sidebar sections
const SECTIONS = [
  { label: 'Overview', items: ['Dashboard'] },
  { label: 'Clinical', items: ['Patients', 'Doctors', 'Appointments', 'My Appointments', 'Write Prescription'] },
  { label: 'Records',  items: ['Prescriptions', 'My Prescriptions'] },
  { label: 'Finance',  items: ['Billing', 'My Bills'] },
  { label: 'Account',  items: ['Profile'] },
];

const ROLE_COLORS = {
  admin:        'bg-purple-100 text-purple-700',
  doctor:       'bg-blue-100 text-blue-700',
  receptionist: 'bg-green-100 text-green-700',
  patient:      'bg-orange-100 text-orange-700',
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleItems = NAV_ITEMS.filter(
    (item) => item.roles.length === 0 || item.roles.includes(user?.role)
  );
  const visibleLabels = new Set(visibleItems.map((i) => i.label));

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* ── Mobile overlay ── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ── */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-30 w-64 flex-shrink-0
          bg-white border-r border-slate-100 flex flex-col
          transform transition-transform duration-200
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-5 py-5 border-b border-slate-100">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <Heart size={16} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 leading-tight">MediCare HMS</p>
            <p className="text-[10px] text-slate-400 font-medium tracking-wide uppercase">Hospital System</p>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="ml-auto lg:hidden text-slate-400 hover:text-slate-600"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          {SECTIONS.map((section) => {
            const sectionItems = visibleItems.filter((item) =>
              section.items.includes(item.label)
            );
            if (sectionItems.length === 0) return null;
            return (
              <div key={section.label} className="mb-5">
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest px-3 mb-1.5">
                  {section.label}
                </p>
                {sectionItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/dashboard'}
                    className={({ isActive }) =>
                      `sidebar-link ${isActive ? 'active' : ''}`
                    }
                    onClick={() => setSidebarOpen(false)}
                  >
                    <item.icon size={17} className="flex-shrink-0" />
                    {item.label}
                  </NavLink>
                ))}
              </div>
            );
          })}
        </nav>

        {/* User card */}
        <div className="border-t border-slate-100 p-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">{user?.name}</p>
              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded capitalize ${ROLE_COLORS[user?.role] || 'bg-slate-100 text-slate-500'}`}>
                {user?.role}
              </span>
            </div>
            <button
              onClick={logout}
              title="Logout"
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* ── Main area ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-100 px-6 py-3.5 flex items-center justify-between flex-shrink-0 sticky top-0 z-10">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 -ml-2"
          >
            <Menu size={20} />
          </button>

          <div className="hidden lg:flex items-center gap-2 text-sm text-slate-500">
            <span className="font-medium text-slate-900">Welcome back,</span>
            <span>{user?.name?.split(' ')[0]}</span>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <button className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors">
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-blue-500 rounded-full" />
            </button>

            <div className="flex items-center gap-2 pl-3 border-l border-slate-100">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-semibold">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <ChevronDown size={14} className="text-slate-400" />
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
