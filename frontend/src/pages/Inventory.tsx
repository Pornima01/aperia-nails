import React, { useEffect, useState } from 'react';
import { Package, AlertTriangle, Minus, Plus, Check, RefreshCw } from 'lucide-react';
import { api } from '../services/api';
import { InventoryItem } from '../types';
import Sidebar from '../components/Sidebar';

const CATEGORY_COLORS: Record<string, string> = {
  Polish:    'bg-rose-100 text-rose-600 border border-rose-200',
  Adhesive:  'bg-amber-100 text-amber-700 border border-amber-200',
  Acrylic:   'bg-purple-100 text-purple-600 border border-purple-200',
  Equipment: 'bg-blue-100 text-blue-600 border border-blue-200',
  Care:      'bg-green-100 text-green-600 border border-green-200',
  Tools:     'bg-lavender-100 text-lavender-600 border border-lavender-200',
};

export default function Inventory() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const data = await api.getInventory();
    setItems(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const getQty = (item: InventoryItem) =>
    editing[item.id] !== undefined ? editing[item.id] : item.quantity;

  const adjust = (id: string, current: number, delta: number) => {
    const next = Math.max(0, current + delta);
    setEditing(prev => ({ ...prev, [id]: next }));
  };

  const handleSave = async (item: InventoryItem) => {
    const qty = editing[item.id];
    if (qty === undefined || qty === item.quantity) return;
    setSaving(item.id);
    await api.updateInventory(item.id, qty);
    setSaving(null);
    setSaved(item.id);
    setTimeout(() => setSaved(null), 1800);
    // update local state
    setItems(prev => prev.map(i => i.id === item.id ? { ...i, quantity: qty } : i));
    setEditing(prev => { const next = { ...prev }; delete next[item.id]; return next; });
  };

  const lowStock = items.filter(i => i.quantity <= i.low_stock_limit);

  return (
    <div className="flex min-h-screen bg-cream-100">
      <Sidebar />

      <main className="flex-1 pt-14 lg:pt-0 overflow-x-hidden">
        <div className="p-4 sm:p-6 lg:p-8 page-enter">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 lg:mb-8">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl text-lavender-800">Inventory</h1>
              <p className="text-sm text-lavender-400 mt-0.5">{items.length} products tracked</p>
            </div>
            <button
              onClick={load}
              className="flex items-center gap-2 text-sm font-medium px-4 py-2.5 rounded-xl border border-lavender-200 bg-white text-lavender-600 hover:bg-lavender-50 shadow-soft self-start sm:self-auto"
            >
              <RefreshCw size={14} />
              Refresh
            </button>
          </div>

          {/* Low stock alert banner */}
          {!loading && lowStock.length > 0 && (
            <div className="mb-5 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
              <AlertTriangle size={18} className="text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-amber-700">
                  {lowStock.length} item{lowStock.length > 1 ? 's' : ''} running low
                </p>
                <p className="text-xs text-amber-500 mt-0.5">
                  {lowStock.map(i => i.product_name).join(', ')}
                </p>
              </div>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {Array(6).fill(0).map((_, i) => <div key={i} className="skeleton h-36 rounded-2xl" />)}
            </div>
          )}

          {/* Grid */}
          {!loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {items.map(item => {
                const qty = getQty(item);
                const isLow = qty <= item.low_stock_limit;
                const isDirty = editing[item.id] !== undefined && editing[item.id] !== item.quantity;
                const pct = Math.min(100, (qty / (item.low_stock_limit * 3)) * 100);
                const catStyle = CATEGORY_COLORS[item.category] ?? 'bg-lavender-100 text-lavender-600 border border-lavender-200';

                return (
                  <div
                    key={item.id}
                    className={`bg-white rounded-2xl border shadow-soft hover:shadow-card transition-all p-4 sm:p-5 ${isLow ? 'border-amber-200' : 'border-lavender-100'}`}
                  >
                    {/* Top row */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0 mr-2">
                        <h3 className="font-semibold text-lavender-800 text-sm truncate">{item.product_name}</h3>
                        <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full font-medium ${catStyle}`}>
                          {item.category}
                        </span>
                      </div>
                      {isLow && (
                        <div className="flex-shrink-0 bg-amber-100 p-1.5 rounded-lg">
                          <AlertTriangle size={13} className="text-amber-500" />
                        </div>
                      )}
                    </div>

                    {/* Stock bar */}
                    <div className="mb-3">
                      <div className="flex items-center justify-between text-xs text-lavender-400 mb-1.5">
                        <span>Stock level</span>
                        <span className={isLow ? 'text-amber-500 font-semibold' : 'text-lavender-500'}>
                          {qty} / min {item.low_stock_limit}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-lavender-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${isLow ? 'bg-amber-400' : 'bg-lavender-400'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {/* Qty control */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => adjust(item.id, qty, -1)}
                        disabled={qty === 0}
                        className="w-8 h-8 rounded-xl border border-lavender-200 bg-lavender-50 flex items-center justify-center text-lavender-600 hover:bg-lavender-100 disabled:opacity-30 transition-colors"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="flex-1 text-center font-bold text-lavender-800 text-base">
                        {qty}
                      </span>
                      <button
                        onClick={() => adjust(item.id, qty, 1)}
                        className="w-8 h-8 rounded-xl border border-lavender-200 bg-lavender-50 flex items-center justify-center text-lavender-600 hover:bg-lavender-100 transition-colors"
                      >
                        <Plus size={13} />
                      </button>
                      {isDirty && (
                        <button
                          onClick={() => handleSave(item)}
                          disabled={saving === item.id}
                          className="flex items-center gap-1 text-xs bg-lavender-500 hover:bg-lavender-600 text-white px-3 py-1.5 rounded-xl transition-colors font-medium disabled:opacity-60"
                        >
                          {saving === item.id ? '…' : <><Check size={12} /> Save</>}
                        </button>
                      )}
                      {saved === item.id && !isDirty && (
                        <span className="text-xs text-green-600 font-medium flex items-center gap-1">
                          <Check size={12} /> Saved
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </main>
    </div>
  );
}