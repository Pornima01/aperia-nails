import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Calendar, Users,
  Package, LogOut, Sparkles, Menu, X,
  ShieldCheck, GitBranch, ChevronDown, ChevronRight, Settings,
} from 'lucide-react';

const mainLinks = [
  { to: '/dashboard',    label: 'Dashboard',    icon: LayoutDashboard },
  { to: '/appointments', label: 'Appointments', icon: Calendar },
  { to: '/clients',      label: 'Clients',      icon: Users },
  { to: '/inventory',    label: 'Inventory',    icon: Package },
];

const adminLinks = [
  { to: '/branches', label: 'Branches', icon: GitBranch },
  { to: '/users',    label: 'Users',    icon: Users },
  { to: '/roles',    label: 'Roles',    icon: ShieldCheck },
];

function SidebarContent({ onClose }: { onClose?: () => void }) {
  const { pathname } = useLocation();
  const { logout, user } = useAuth();
  const [adminOpen, setAdminOpen] = useState(
    adminLinks.some(l => pathname === l.to)
  );

  const NavLink = ({ to, label, icon: Icon, indent = false }: {
    to: string; label: string; icon: React.ElementType; indent?: boolean;
  }) => {
    const active = pathname === to;
    return (
      <Link
        to={to}
        onClick={onClose}
        className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
          indent ? 'ml-3 pl-3' : ''
        } ${
          active
            ? 'bg-lavender-500 text-white shadow-[0_4px_14px_rgba(139,92,246,0.35)]'
            : 'text-lavender-700 hover:bg-lavender-100 hover:text-lavender-800'
        }`}
      >
        <Icon size={16} />
        {label}
        {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white/60" />}
      </Link>
    );
  };

  return (
    <div className="flex flex-col h-full">

      {/* Logo */}
      <div className="px-6 py-5 border-b border-lavender-100 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-lavender-400 to-lavender-600 flex items-center justify-center shadow-md">
            <Sparkles size={18} className="text-white" />
          </div>
          <div>
            <span className="font-display text-lg text-lavender-700 leading-none">Nail Studio</span>
            <p className="text-xs text-lavender-400 mt-0.5">Management</p>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="lg:hidden p-1.5 rounded-lg hover:bg-lavender-100 text-lavender-500">
            <X size={18} />
          </button>
        )}
      </div>

      {/* User pill */}
      <div className="mx-4 mt-4 mb-2 px-4 py-3 rounded-2xl bg-lavender-50 border border-lavender-100 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-butter-300 to-butter-400 flex items-center justify-center text-sm font-bold text-amber-800 flex-shrink-0">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-lavender-800 truncate">{user?.name}</p>
            <p className="text-xs text-lavender-400 capitalize">{user?.role}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">

        {/* Main links */}
        {mainLinks.map(({ to, label, icon }) => (
          <NavLink key={to} to={to} label={label} icon={icon} />
        ))}

        {/* Admin section divider */}
        <div className="pt-3 pb-1">
          <p className="px-4 text-xs font-bold text-lavender-300 uppercase tracking-widest">Admin</p>
        </div>

        {/* Collapsible Settings group */}
        <button
          onClick={() => setAdminOpen(o => !o)}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-lavender-700 hover:bg-lavender-100 transition-all"
        >
          <Settings size={16} />
          <span className="flex-1 text-left">Settings</span>
          {adminOpen
            ? <ChevronDown size={14} className="text-lavender-400" />
            : <ChevronRight size={14} className="text-lavender-400" />
          }
        </button>

        {adminOpen && (
          <div className="space-y-0.5 ml-2 pl-2 border-l-2 border-lavender-100">
            {adminLinks.map(({ to, label, icon }) => (
              <NavLink key={to} to={to} label={label} icon={icon} />
            ))}
          </div>
        )}
      </nav>

      {/* Logout */}
      <div className="px-3 pb-5 pt-2 border-t border-lavender-100 flex-shrink-0">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-sm font-medium text-lavender-500 hover:bg-red-50 hover:text-red-500 transition-all"
        >
          <LogOut size={17} />
          Sign Out
        </button>
      </div>
    </div>
  );
}

export default function Sidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-30 h-14 bg-cream-50 border-b border-lavender-100 flex items-center px-4 gap-3">
        <button onClick={() => setOpen(true)} className="p-2 rounded-xl bg-lavender-100 text-lavender-600">
          <Menu size={18} />
        </button>
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-lavender-500" />
          <span className="font-display text-lavender-700">Nail Studio</span>
        </div>
      </div>

      {/* Mobile overlay */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={() => setOpen(false)} />
      )}

      {/* Mobile drawer */}
      <div className={`lg:hidden fixed top-0 left-0 z-50 h-full w-72 bg-cream-50 shadow-2xl transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <SidebarContent onClose={() => setOpen(false)} />
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:flex w-64 min-h-screen bg-cream-50 border-r border-lavender-100 flex-col sticky top-0 h-screen overflow-y-auto">
        <SidebarContent />
      </div>
    </>
  );
}