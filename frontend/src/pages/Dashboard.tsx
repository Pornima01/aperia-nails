import React, { useEffect, useState } from 'react';
import { Users, TrendingUp, AlertTriangle, Star, Calendar, Clock, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { DashboardStats } from '../types';
import Sidebar from '../components/Sidebar';

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDashboard().then(s => { setStats(s); setLoading(false); });
  }, []);

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  const cards = stats ? [
    {
      label: "Today's Clients",
      value: stats.today_clients,
      icon: Users,
      bg: 'bg-lavender-100',
      iconColor: 'text-lavender-600',
      accent: '#7c3aed',
      trend: '+2 vs yesterday',
    },
    {
      label: "Today's Revenue",
      value: `₹${stats.today_revenue.toLocaleString('en-IN')}`,
      icon: TrendingUp,
      bg: 'bg-butter-100',
      iconColor: 'text-amber-600',
      accent: '#d97706',
      trend: 'Completed services',
    },
    {
      label: 'Low Stock Alerts',
      value: stats.low_stock_count,
      icon: AlertTriangle,
      bg: 'bg-rose-50',
      iconColor: 'text-rose-500',
      accent: '#f43f5e',
      trend: 'Items need restock',
    },
    {
      label: 'Top Performer',
      value: stats.best_employee,
      icon: Star,
      bg: 'bg-green-50',
      iconColor: 'text-green-600',
      accent: '#16a34a',
      trend: 'Most completions today',
      small: true,
    },
  ] : [];

  return (
    <div className="flex min-h-screen bg-cream-100">
      <Sidebar />

      <main className="flex-1 pt-14 lg:pt-0 overflow-x-hidden">
        <div className="p-4 sm:p-6 lg:p-8 page-enter">

          {/* Header */}
          <div className="mb-6 lg:mb-8">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles size={18} className="text-lavender-400" />
              <h1 className="font-display text-2xl sm:text-3xl text-lavender-800">Dashboard</h1>
            </div>
            <p className="text-sm text-lavender-400 flex items-center gap-1.5">
              <Calendar size={13} />
              {today}
            </p>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 lg:mb-8">
            {loading
              ? Array(4).fill(0).map((_, i) => (
                  <div key={i} className="skeleton h-32 rounded-2xl" />
                ))
              : cards.map(({ label, value, icon: Icon, bg, iconColor, trend, small }) => (
                  <div
                    key={label}
                    className="bg-white rounded-2xl p-4 sm:p-5 border border-lavender-100 shadow-soft hover:shadow-card transition-all hover:-translate-y-0.5"
                  >
                    <div className={`inline-flex p-2.5 rounded-xl ${bg} mb-3`}>
                      <Icon size={18} className={iconColor} />
                    </div>
                    <p className="text-xs text-lavender-400 font-medium mb-1">{label}</p>
                    <p className={`font-bold text-lavender-800 ${small ? 'text-base leading-tight' : 'text-xl sm:text-2xl'}`}>
                      {value}
                    </p>
                    <p className="text-xs text-lavender-300 mt-1 hidden sm:block">{trend}</p>
                  </div>
                ))
            }
          </div>

          {/* Quick actions */}
          <div className="bg-white rounded-2xl border border-lavender-100 shadow-soft p-5 sm:p-6 mb-6">
            <h2 className="font-semibold text-lavender-700 text-sm mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: 'New Appointment', href: '/appointments', icon: Calendar, color: 'bg-lavender-500 text-white' },
                { label: 'Add Client',      href: '/clients',      icon: Users,    color: 'bg-butter-300 text-amber-800' },
                { label: 'Check Inventory', href: '/inventory',    icon: AlertTriangle, color: 'bg-cream-200 text-lavender-600' },
              ].map(({ label, href, icon: Icon, color }) => (
                <a
                  key={label}
                  href={href}
                  className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-medium transition-all hover:shadow-md hover:-translate-y-0.5 ${color}`}
                >
                  <Icon size={16} />
                  {label}
                </a>
              ))}
            </div>
          </div>

          {/* Today summary bar */}
          <div className="bg-gradient-to-r from-lavender-500 to-lavender-600 rounded-2xl p-5 sm:p-6 text-white">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="font-display text-xl mb-1">Today at a Glance</h2>
                <p className="text-lavender-200 text-sm">Your studio performance for today</p>
              </div>
              <div className="flex items-center gap-1.5 bg-white/20 px-4 py-2 rounded-xl self-start sm:self-auto">
                <Clock size={14} />
                <span className="text-sm font-medium">Live</span>
                <span className="w-2 h-2 rounded-full bg-butter-300 animate-pulse" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 mt-5">
              {[
                { label: 'Bookings', val: stats?.today_clients ?? '—' },
                { label: 'Revenue',  val: stats ? `₹${stats.today_revenue.toLocaleString('en-IN')}` : '—' },
                { label: 'Alerts',   val: stats?.low_stock_count ?? '—' },
              ].map(({ label, val }) => (
                <div key={label} className="bg-white/15 rounded-xl px-3 py-3 text-center">
                  <p className="text-lavender-100 text-xs mb-1">{label}</p>
                  <p className="font-bold text-lg">{val}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}