import React, { useEffect, useState } from 'react';
import { Plus, Search, Users, Phone, StickyNote, X } from 'lucide-react';
import { api } from '../services/api';
import { Client } from '../types';
import Sidebar from '../components/Sidebar';

export default function Clients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', notes: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Partial<typeof form>>({});

  const load = async () => {
    setLoading(true);
    const data = await api.getClients();
    setClients(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const validate = () => {
    const e: Partial<typeof form> = {};
    if (!form.name.trim())  e.name  = 'Name is required';
    if (!form.phone.trim()) e.phone = 'Phone is required';
    return e;
  };

  const handleAdd = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSaving(true);
    await api.createClient(form);
    setSaving(false);
    setShowForm(false);
    setForm({ name: '', phone: '', notes: '' });
    setErrors({});
    load();
  };

  const filtered = clients?.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search)
  ) ?? [];

  return (
    <div className="flex min-h-screen bg-cream-100">
      <Sidebar />

      <main className="flex-1 pt-14 lg:pt-0 overflow-x-hidden">
        <div className="p-4 sm:p-6 lg:p-8 page-enter">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 lg:mb-8">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl text-lavender-800">Clients</h1>
              <p className="text-sm text-lavender-400 mt-0.5">{clients.length} total clients</p>
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-xl text-white shadow-[0_4px_14px_rgba(139,92,246,0.25)] hover:shadow-[0_6px_18px_rgba(139,92,246,0.35)] hover:-translate-y-0.5 transition-all self-start sm:self-auto"
              style={{ background: 'linear-gradient(135deg, #a78bfa, #7c3aed)' }}
            >
              <Plus size={16} />
              Add Client
            </button>
          </div>

          {/* Search */}
          <div className="relative mb-5">
            <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-lavender-300" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name or phone…"
              className="w-full bg-white border border-lavender-100 rounded-2xl pl-11 pr-4 py-3 text-sm text-lavender-700 placeholder-lavender-300 shadow-soft focus:outline-none focus:ring-2 focus:ring-lavender-300"
            />
          </div>

          {/* Loading */}
          {loading && (
            <div className="space-y-2">
              {Array(5).fill(0).map((_, i) => <div key={i} className="skeleton h-16 rounded-2xl" />)}
            </div>
          )}

          {/* Empty */}
          {!loading && filtered.length === 0 && (
            <div className="bg-white rounded-2xl border border-lavender-100 shadow-soft p-12 text-center">
              <div className="w-14 h-14 rounded-2xl bg-lavender-100 flex items-center justify-center mx-auto mb-4">
                <Users size={24} className="text-lavender-400" />
              </div>
              <h3 className="font-semibold text-lavender-700 mb-1">No clients found</h3>
              <p className="text-sm text-lavender-400">{search ? 'Try a different search' : 'Add your first client above'}</p>
            </div>
          )}

          {/* Desktop Table */}
          {!loading && filtered.length > 0 && (
            <>
              {/* Desktop */}
              <div className="hidden sm:block bg-white rounded-2xl border border-lavender-100 shadow-soft overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-lavender-50 border-b border-lavender-100">
                      <th className="text-left px-5 py-3.5 text-xs font-semibold text-lavender-500 uppercase tracking-wider">Name</th>
                      <th className="text-left px-5 py-3.5 text-xs font-semibold text-lavender-500 uppercase tracking-wider">Phone</th>
                      <th className="text-left px-5 py-3.5 text-xs font-semibold text-lavender-500 uppercase tracking-wider hidden md:table-cell">Notes</th>
                      <th className="text-left px-5 py-3.5 text-xs font-semibold text-lavender-500 uppercase tracking-wider hidden lg:table-cell">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-lavender-50">
                    {filtered.map(c => (
                      <tr key={c.id} className="hover:bg-lavender-50/50 transition-colors group">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-lavender-100 flex items-center justify-center text-xs font-bold text-lavender-600 flex-shrink-0">
                              {c.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="font-medium text-lavender-800">{c.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-lavender-500">
                          <div className="flex items-center gap-1.5">
                            <Phone size={12} className="text-lavender-300" />
                            {c.phone}
                          </div>
                        </td>
                        <td className="px-5 py-4 text-lavender-400 hidden md:table-cell max-w-xs truncate">
                          {c.notes || <span className="text-lavender-200">—</span>}
                        </td>
                        <td className="px-5 py-4 text-lavender-400 hidden lg:table-cell text-xs">
                          {new Date(c.created_at).toLocaleDateString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="sm:hidden space-y-3">
                {filtered.map(c => (
                  <div key={c.id} className="bg-white rounded-2xl border border-lavender-100 shadow-soft p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-9 h-9 rounded-full bg-lavender-100 flex items-center justify-center text-sm font-bold text-lavender-600">
                        {c.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-lavender-800 text-sm">{c.name}</p>
                        <p className="text-xs text-lavender-400">{new Date(c.created_at).toLocaleDateString('en-IN')}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-lavender-500 mb-1">
                      <Phone size={11} />
                      {c.phone}
                    </div>
                    {c.notes && (
                      <div className="flex items-start gap-1.5 text-xs text-lavender-400">
                        <StickyNote size={11} className="mt-0.5 flex-shrink-0" />
                        <span>{c.notes}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

        </div>
      </main>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl sm:rounded-2xl p-6 sm:p-8 w-full max-w-md shadow-2xl border border-lavender-100">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-xl text-lavender-800">Add New Client</h2>
              <button onClick={() => { setShowForm(false); setErrors({}); }} className="p-1.5 rounded-lg hover:bg-lavender-100 text-lavender-400">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              {[
                { field: 'name' as const,  label: 'Full Name',    placeholder: 'Riya Sharma' },
                { field: 'phone' as const, label: 'Phone Number', placeholder: '9876543210' },
                { field: 'notes' as const, label: 'Notes',        placeholder: 'Prefers gel nails, allergic to…' },
              ].map(({ field, label, placeholder }) => (
                <div key={field}>
                  <label className="block text-xs font-semibold text-lavender-600 uppercase tracking-wider mb-1.5">{label}</label>
                  <input
                    value={form[field]}
                    onChange={e => { setForm({ ...form, [field]: e.target.value }); setErrors({ ...errors, [field]: '' }); }}
                    placeholder={placeholder}
                    className={`w-full border rounded-xl px-4 py-2.5 text-sm text-lavender-700 placeholder-lavender-300 focus:outline-none focus:ring-2 focus:ring-lavender-300 ${errors[field] ? 'border-red-300 bg-red-50' : 'border-lavender-200 bg-lavender-50/40'}`}
                  />
                  {errors[field] && <p className="text-xs text-red-500 mt-1">{errors[field]}</p>}
                </div>
              ))}
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => { setShowForm(false); setErrors({}); }}
                className="flex-1 border border-lavender-200 py-2.5 rounded-xl text-sm font-medium text-lavender-600 hover:bg-lavender-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAdd}
                disabled={saving}
                className="flex-1 text-white py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-60 shadow-[0_4px_14px_rgba(139,92,246,0.25)]"
                style={{ background: 'linear-gradient(135deg, #a78bfa, #7c3aed)' }}
              >
                {saving ? 'Saving…' : 'Add Client'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}