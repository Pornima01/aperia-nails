import React, { useEffect, useState } from 'react';
import {
  Calendar, Clock, CheckCircle, XCircle,
  ChevronLeft, ChevronRight, Plus, X,
  User, Scissors, Tag, UserCheck, StickyNote,
  Trash2, Pencil, AlertTriangle, History, Mail, Phone,
  RotateCcw, ArrowLeft,
} from 'lucide-react';
import { api } from '../services/api';
import { Appointment, Service, Client } from '../types';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';

/* ── colour tokens ───────────────────────────────── */
const C = {
  lav50:  '#f5f3ff', lav100: '#ede9fe', lav200: '#ddd6fe',
  lav300: '#c4b5fd', lav400: '#a78bfa', lav500: '#8b5cf6',
  lav600: '#7c3aed', lav700: '#6d28d9', lav800: '#2d2640',
  cream:  '#faf8f4', butter100: '#fefce8', butter300: '#fef08a',
  muted: '#9e95b8', text: '#2d2640',
};

const STATUS: Record<string, { bg: string; color: string; label: string }> = {
  pending:   { bg: '#fefce8', color: '#92400e', label: 'Pending'   },
  confirmed: { bg: C.lav100,  color: C.lav700,  label: 'Confirmed' },
  completed: { bg: '#d1fae5', color: '#065f46',  label: 'Completed' },
  cancelled: { bg: '#fef2f2', color: '#b91c1c',  label: 'Cancelled' },
};

const TIME_SLOTS = [
  '9:00 AM','9:30 AM','10:00 AM','10:30 AM',
  '11:00 AM','11:30 AM','12:00 PM','12:30 PM',
  '1:00 PM','2:00 PM','3:00 PM','4:00 PM',
  '5:00 PM','6:00 PM','7:00 PM',
];

function fmtDisplay(d: string) {
  return new Date(d + 'T00:00:00').toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short',
  });
}
function stepDate(d: string, delta: number) {
  const dt = new Date(d + 'T00:00:00');
  dt.setDate(dt.getDate() + delta);
  return dt.toISOString().split('T')[0];
}

/* ── shared input style ───────────────────────────── */
const inputSx: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box',
  border: `1.5px solid ${C.lav200}`, borderRadius: 10,
  padding: '9px 13px', fontSize: 13,
  background: C.lav50, color: C.text, outline: 'none',
  transition: 'border 0.18s, box-shadow 0.18s',
};
const fi = (e: React.FocusEvent<any>) => {
  e.currentTarget.style.border = `1.5px solid ${C.lav400}`;
  e.currentTarget.style.boxShadow = `0 0 0 3px rgba(167,139,250,0.15)`;
};
const fo = (e: React.FocusEvent<any>) => {
  e.currentTarget.style.border = `1.5px solid ${C.lav200}`;
  e.currentTarget.style.boxShadow = 'none';
};
function FL({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize:11, fontWeight:700, color:C.lav600, textTransform:'uppercase', letterSpacing:'0.06em', margin:'0 0 5px' }}>{children}</p>;
}

/* ════════════════════════════════════════════════════
   REASON MODAL  (used for both delete & cancel)
════════════════════════════════════════════════════ */
interface ReasonModalProps {
  title: string;
  subtitle: string;
  confirmLabel: string;
  confirmColor: string;
  onConfirm: (reason: string) => Promise<void>;
  onClose: () => void;
}
function ReasonModal({ title, subtitle, confirmLabel, confirmColor, onConfirm, onClose }: ReasonModalProps) {
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const submit = async () => {
    if (!reason.trim()) { setErr('Please provide a reason'); return; }
    setLoading(true);
    await onConfirm(reason.trim());
    setLoading(false);
  };

  return (
    <div onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      style={{ position:'fixed', inset:0, zIndex:60, background:'rgba(45,38,64,0.5)',
        backdropFilter:'blur(3px)', display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
      <div onClick={e => e.stopPropagation()}
        style={{ width:'100%', maxWidth:420, background:'#fff', borderRadius:18,
          border:`1px solid ${C.lav100}`, boxShadow:'0 20px 50px rgba(139,92,246,0.2)',
          overflow:'hidden' }}>
        {/* header */}
        <div style={{ padding:'18px 20px 14px', background:`linear-gradient(135deg,${C.lav50},#fefce8)`,
          borderBottom:`1px solid ${C.lav100}`, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:34, height:34, borderRadius:10, background:'rgba(239,68,68,0.1)',
              display:'flex', alignItems:'center', justifyContent:'center' }}>
              <AlertTriangle size={17} color="#ef4444" />
            </div>
            <div>
              <p style={{ fontWeight:700, fontSize:14, color:C.text, margin:0 }}>{title}</p>
              <p style={{ fontSize:12, color:C.muted, margin:0 }}>{subtitle}</p>
            </div>
          </div>
          <button onClick={onClose} style={{ width:28, height:28, borderRadius:7, background:C.lav100,
            border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <X size={14} color={C.lav600} />
          </button>
        </div>
        {/* body */}
        <div style={{ padding:'18px 20px' }}>
          <FL>Reason *</FL>
          <textarea
            value={reason} onChange={e => { setReason(e.target.value); setErr(''); }}
            rows={3} placeholder="Describe the reason clearly…"
            style={{ ...inputSx, resize:'none' } as React.CSSProperties}
            onFocus={fi} onBlur={fo}
          />
          {err && <p style={{ fontSize:12, color:'#ef4444', marginTop:4 }}>{err}</p>}
        </div>
        {/* footer */}
        <div style={{ padding:'0 20px 18px', display:'flex', gap:8 }}>
          <button onClick={onClose}
            style={{ flex:1, padding:'10px', borderRadius:10, border:`1.5px solid ${C.lav200}`,
              background:'#fff', fontSize:13, fontWeight:600, color:C.lav600, cursor:'pointer' }}>
            Cancel
          </button>
          <button onClick={submit} disabled={loading}
            style={{ flex:1.5, padding:'10px', borderRadius:10, border:'none',
              fontSize:13, fontWeight:700, color:'#fff', cursor:loading?'not-allowed':'pointer',
              background:confirmColor, opacity:loading?0.7:1 }}>
            {loading ? 'Saving…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════
   ADD / EDIT APPOINTMENT MODAL
════════════════════════════════════════════════════ */
interface Employee { id: string; name: string; }
interface ApptModalProps {
  defaultDate: string;
  editAppt?: Appointment | null;
  onClose: () => void;
  onSaved: () => void;
}

function ApptModal({ defaultDate, editAppt, onClose, onSaved }: ApptModalProps) {
  const isEdit = !!editAppt;
  const [services,  setServices]  = useState<Service[]>([]);
  const [clients,   setClients]   = useState<Client[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [step, setStep] = useState<1|2|3>(isEdit ? 2 : 1);

  /* client */
  const [isNewClient,  setIsNewClient]  = useState(false);
  const [clientSearch, setClientSearch] = useState(editAppt?.client_name ?? '');
  const [clientId,     setClientId]     = useState(editAppt?.client_id ?? '');
  const [newName,  setNewName]  = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newNotes, setNewNotes] = useState('');

  /* schedule */
  const [serviceId,  setServiceId]  = useState(editAppt?.service_id  ?? '');
  const [employeeId, setEmployeeId] = useState(editAppt?.employee_id ?? '');
  const [selDate,    setSelDate]    = useState(editAppt?.date ?? defaultDate);
  const [selTime,    setSelTime]    = useState(editAppt?.time ?? '');
  const [discount,   setDiscount]   = useState(String(editAppt?.discount ?? 0));
  const [aptStatus,  setAptStatus]  = useState(editAppt?.status ?? 'pending');

  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    api.getServices().then(setServices);
    api.getClients().then(setClients);
    fetch('http://localhost:8080/api/employees', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token') ?? ''}` },
    }).then(r => r.json()).then(d => setEmployees(Array.isArray(d) ? d : []));
  }, []);

  const filteredClients = clients.filter(c =>
    c.name.toLowerCase().includes(clientSearch.toLowerCase()) ||
    c.phone.includes(clientSearch)
  ).slice(0, 5);

  const selService  = services.find(s => s.id === serviceId);
  const selEmployee = employees.find(e => e.id === employeeId);
  const selClient   = clients.find(c => c.id === clientId);

  const validate = (s: number) => {
    const e: Record<string, string> = {};
    if (s === 1 && !isEdit) {
      if (isNewClient) {
        if (!newName.trim())  e.newName  = 'Name required';
        if (!newPhone.trim()) e.newPhone = 'Phone required';
      } else {
        if (!clientId) e.clientId = 'Select a client';
      }
    }
    if (s === 2) {
      if (!serviceId) e.serviceId = 'Select a service';
      if (!selDate)   e.selDate   = 'Pick a date';
      if (!selTime)   e.selTime   = 'Pick a time slot';
    }
    return e;
  };

  const next = () => {
    const e = validate(step);
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setStep(p => Math.min(3, p + 1) as 1|2|3);
  };
  const back = () => { setErrors({}); setStep(p => Math.max(1, p - 1) as 1|2|3); };

  const handleSave = async () => {
    setSaving(true);
    if (isEdit) {
      await api.updateAppointment(editAppt!.id, {
        service_id: serviceId, employee_id: employeeId,
        date: selDate, time: selTime,
        discount: parseFloat(discount) || 0, status: aptStatus,
      });
    } else {
      let cid = clientId;
      if (isNewClient) {
        const res = await api.createClient({ name: newName, phone: newPhone, email: newEmail, notes: newNotes });
        cid = res.id;
      }
      await api.createAppointment({
        client_id: cid, service_id: serviceId, employee_id: employeeId,
        date: selDate, time: selTime, discount: parseFloat(discount) || 0,
      });
    }
    setSaving(false);
    onSaved();
    onClose();
  };

  const STEPS = isEdit ? ['Schedule', 'Review'] : ['Client', 'Schedule', 'Review'];
  const stepCount = STEPS.length;
  const stepOffset = isEdit ? 1 : 0;

  return (
    <div onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      style={{ position:'fixed', inset:0, zIndex:50, background:'rgba(45,38,64,0.45)',
        backdropFilter:'blur(3px)', display:'flex', alignItems:'center',
        justifyContent:'center', padding:'20px 16px' }}>
      <div onClick={e => e.stopPropagation()}
        style={{ width:'100%', maxWidth:560, maxHeight:'calc(100vh - 40px)',
          background:'#fff', borderRadius:20, border:`1px solid ${C.lav100}`,
          boxShadow:'0 24px 60px rgba(139,92,246,0.22)',
          display:'flex', flexDirection:'column', overflow:'hidden' }}>

        {/* header */}
        <div style={{ padding:'18px 20px 14px', borderBottom:`1px solid ${C.lav100}`,
          background:`linear-gradient(135deg,${C.lav50} 0%,#fefce8 100%)`, flexShrink:0 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <div style={{ width:36, height:36, borderRadius:10,
                background:`linear-gradient(135deg,${C.lav400},${C.lav600})`,
                display:'flex', alignItems:'center', justifyContent:'center' }}>
                {isEdit ? <Pencil size={17} color="#fff" /> : <Plus size={18} color="#fff" />}
              </div>
              <div>
                <p style={{ fontWeight:700, fontSize:15, color:C.text, margin:0 }}>
                  {isEdit ? 'Edit Appointment' : 'Add Appointment'}
                </p>
                <p style={{ fontSize:12, color:C.muted, margin:0 }}>
                  {isEdit ? `${editAppt?.client_name} · ${editAppt?.date}` : 'Internal booking by staff'}
                </p>
              </div>
            </div>
            <button onClick={onClose} style={{ width:30, height:30, borderRadius:8, background:C.lav100,
              border:'none', display:'flex', alignItems:'center', justifyContent:'center',
              cursor:'pointer', color:C.lav600 }}>
              <X size={15} />
            </button>
          </div>

          {/* step indicators */}
          <div style={{ display:'flex', alignItems:'center' }}>
            {STEPS.map((label, i) => {
              const realStep = i + 1 + stepOffset;
              const active  = step === realStep;
              const done    = step > realStep;
              return (
                <React.Fragment key={label}>
                  <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                    <div onClick={() => { if (done) setStep(realStep as 1|2|3); }}
                      style={{ width:24, height:24, borderRadius:'50%', flexShrink:0,
                        display:'flex', alignItems:'center', justifyContent:'center',
                        fontSize:11, fontWeight:700, transition:'all 0.2s',
                        background: active||done ? `linear-gradient(135deg,${C.lav400},${C.lav600})` : C.lav100,
                        color: active||done ? '#fff' : C.muted,
                        cursor: done ? 'pointer' : 'default' }}>
                      {done ? '✓' : i + 1}
                    </div>
                    <span style={{ fontSize:12, fontWeight:active?700:400,
                      color:active?C.lav700:C.muted, whiteSpace:'nowrap' }}>
                      {label}
                    </span>
                  </div>
                  {i < stepCount - 1 && (
                    <div style={{ flex:1, height:1, margin:'0 8px',
                      background: done ? C.lav300 : C.lav100, transition:'background 0.3s' }} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* body */}
        <div style={{ flex:1, overflowY:'auto', padding:'18px 20px' }}>

          {/* ── STEP 1: CLIENT (add mode only) ── */}
          {step === 1 && !isEdit && (
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              {/* toggle */}
              <div style={{ display:'flex', gap:6, background:C.lav50, borderRadius:12, padding:4 }}>
                {[{val:false,label:'Existing Client'},{val:true,label:'+ New Client'}].map(opt => (
                  <button key={String(opt.val)}
                    onClick={() => { setIsNewClient(opt.val); setClientId(''); setClientSearch(''); setErrors({}); }}
                    style={{ flex:1, padding:'8px 0', borderRadius:9, border:'none', fontSize:13,
                      fontWeight:600, cursor:'pointer', transition:'all 0.18s',
                      background: isNewClient===opt.val ? `linear-gradient(135deg,${C.lav400},${C.lav600})` : 'transparent',
                      color: isNewClient===opt.val ? '#fff' : C.muted,
                      boxShadow: isNewClient===opt.val ? `0 2px 10px rgba(139,92,246,0.25)` : 'none' }}>
                    {opt.label}
                  </button>
                ))}
              </div>

              {!isNewClient && (
                <div>
                  <FL>Search Client</FL>
                  <input value={clientSearch}
                    onChange={e => { setClientSearch(e.target.value); setClientId(''); }}
                    placeholder="Name or phone…" style={inputSx} onFocus={fi} onBlur={fo} />
                  {errors.clientId && <p style={{ fontSize:12, color:'#ef4444', marginTop:4 }}>{errors.clientId}</p>}
                  {clientSearch.length > 0 && (
                    <div style={{ marginTop:4, borderRadius:12, border:`1.5px solid ${C.lav200}`,
                      background:'#fff', overflow:'hidden', boxShadow:`0 6px 20px rgba(139,92,246,0.12)` }}>
                      {filteredClients.length === 0
                        ? <p style={{ padding:'12px 14px', fontSize:13, color:C.muted, textAlign:'center', margin:0 }}>No match — try New Client</p>
                        : filteredClients.map((c, idx) => (
                            <button key={c.id}
                              onClick={() => { setClientId(c.id); setClientSearch(c.name); }}
                              style={{ width:'100%', textAlign:'left', padding:'10px 14px', border:'none',
                                borderBottom: idx < filteredClients.length-1 ? `1px solid ${C.lav50}` : 'none',
                                cursor:'pointer', display:'flex', alignItems:'center', gap:10,
                                background: clientId===c.id ? C.lav50 : '#fff', transition:'background 0.12s' }}
                              onMouseEnter={e=>(e.currentTarget.style.background=C.lav50)}
                              onMouseLeave={e=>(e.currentTarget.style.background=clientId===c.id?C.lav50:'#fff')}>
                              <div style={{ width:30,height:30,borderRadius:'50%',background:C.lav100,
                                display:'flex',alignItems:'center',justifyContent:'center',
                                fontSize:12,fontWeight:800,color:C.lav600,flexShrink:0 }}>
                                {c.name.charAt(0).toUpperCase()}
                              </div>
                              <div style={{ flex:1 }}>
                                <p style={{ margin:0, fontSize:13, fontWeight:600, color:C.text }}>{c.name}</p>
                                <p style={{ margin:0, fontSize:12, color:C.muted }}>{c.phone}{c.email ? ` · ${c.email}` : ''}</p>
                              </div>
                              {clientId===c.id && <CheckCircle size={14} color={C.lav500} />}
                            </button>
                          ))}
                    </div>
                  )}
                  {clientId && selClient && clientSearch===selClient.name && (
                    <div style={{ marginTop:8, padding:'9px 13px', borderRadius:10,
                      background:C.lav50, border:`1.5px solid ${C.lav200}`,
                      display:'flex', alignItems:'center', gap:8 }}>
                      <UserCheck size={14} color={C.lav600} />
                      <div>
                        <p style={{ margin:0, fontSize:13, fontWeight:700, color:C.text }}>{selClient.name}</p>
                        <p style={{ margin:0, fontSize:12, color:C.muted }}>{selClient.phone}{selClient.email ? ` · ${selClient.email}` : ''}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {isNewClient && (
                <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                    <div>
                      <FL>Full Name *</FL>
                      <input value={newName} onChange={e=>setNewName(e.target.value)}
                        placeholder="Riya Sharma" style={inputSx} onFocus={fi} onBlur={fo} />
                      {errors.newName && <p style={{ fontSize:12, color:'#ef4444', marginTop:3 }}>{errors.newName}</p>}
                    </div>
                    <div>
                      <FL>Phone *</FL>
                      <input value={newPhone} onChange={e=>setNewPhone(e.target.value)}
                        placeholder="9876543210" style={inputSx} onFocus={fi} onBlur={fo} />
                      {errors.newPhone && <p style={{ fontSize:12, color:'#ef4444', marginTop:3 }}>{errors.newPhone}</p>}
                    </div>
                  </div>
                  <div>
                    <FL>Email (optional)</FL>
                    <input type="email" value={newEmail} onChange={e=>setNewEmail(e.target.value)}
                      placeholder="riya@email.com" style={inputSx} onFocus={fi} onBlur={fo} />
                  </div>
                  <div>
                    <FL>Notes (optional)</FL>
                    <textarea value={newNotes} onChange={e=>setNewNotes(e.target.value)}
                      rows={2} placeholder="Allergies, preferences…"
                      style={{ ...inputSx, resize:'none' } as React.CSSProperties}
                      onFocus={fi} onBlur={fo} />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── STEP 2: SCHEDULE ── */}
          {step === (isEdit ? 1 : 2) && (
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              {/* service */}
              <div>
                <FL>Service *</FL>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:7 }}>
                  {services.map(s => (
                    <button key={s.id}
                      onClick={() => { setServiceId(s.id); setErrors(e=>({...e,serviceId:''})); }}
                      style={{ padding:'10px 12px', borderRadius:10, textAlign:'left', cursor:'pointer',
                        border:`1.5px solid ${serviceId===s.id?C.lav400:C.lav200}`,
                        background: serviceId===s.id ? C.lav50 : '#fff', transition:'all 0.15s',
                        boxShadow: serviceId===s.id ? `0 0 0 3px rgba(167,139,250,0.15)` : 'none' }}>
                      <p style={{ margin:'0 0 2px', fontSize:13, fontWeight:700, color:C.text }}>{s.name}</p>
                      <p style={{ margin:0, fontSize:11, color:C.muted }}>₹{s.price} · {s.duration_minutes} min</p>
                    </button>
                  ))}
                </div>
                {errors.serviceId && <p style={{ fontSize:12, color:'#ef4444', marginTop:4 }}>{errors.serviceId}</p>}
              </div>

              {/* date + staff */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                <div>
                  <FL>Date *</FL>
                  <input type="date" value={selDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={e=>{ setSelDate(e.target.value); setSelTime(''); setErrors(er=>({...er,selDate:''})); }}
                    style={inputSx} onFocus={fi} onBlur={fo} />
                  {errors.selDate && <p style={{ fontSize:12, color:'#ef4444', marginTop:3 }}>{errors.selDate}</p>}
                </div>
                <div>
                  <FL>Assign Staff</FL>
                  <select value={employeeId} onChange={e=>setEmployeeId(e.target.value)}
                    style={{ ...inputSx, appearance:'none' } as React.CSSProperties}
                    onFocus={fi} onBlur={fo}>
                    <option value="">Unassigned</option>
                    {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
                  </select>
                </div>
              </div>

              {/* time slots */}
              <div>
                <FL>Time Slot *</FL>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:6 }}>
                  {TIME_SLOTS.map(t => {
                    const sel = selTime===t;
                    return (
                      <button key={t}
                        onClick={() => { setSelTime(t); setErrors(er=>({...er,selTime:''})); }}
                        style={{ padding:'8px 4px', borderRadius:9, border:'none', fontSize:11,
                          fontWeight:sel?700:500, cursor:'pointer', transition:'all 0.14s',
                          background: sel ? `linear-gradient(135deg,${C.lav400},${C.lav600})` : C.lav50,
                          color: sel?'#fff':C.lav700,
                          boxShadow: sel ? `0 2px 8px rgba(139,92,246,0.28)` : 'none' }}
                        onMouseEnter={e=>{ if(!sel) e.currentTarget.style.background=C.lav100; }}
                        onMouseLeave={e=>{ if(!sel) e.currentTarget.style.background=C.lav50; }}>
                        {t}
                      </button>
                    );
                  })}
                </div>
                {errors.selTime && <p style={{ fontSize:12, color:'#ef4444', marginTop:4 }}>{errors.selTime}</p>}
              </div>

              {/* discount + status (edit mode) */}
              <div style={{ display:'grid', gridTemplateColumns: isEdit ? '1fr 1fr' : '1fr', gap:10 }}>
                <div>
                  <FL>Discount (₹)</FL>
                  <input type="number" value={discount} min="0"
                    onChange={e=>setDiscount(e.target.value)}
                    placeholder="0" style={inputSx} onFocus={fi} onBlur={fo} />
                </div>
                {isEdit && (
                  <div>
                    <FL>Status</FL>
                    <select value={aptStatus} onChange={e=>setAptStatus(e.target.value as any)}
                      style={{ ...inputSx, appearance:'none' } as React.CSSProperties}
                      onFocus={fi} onBlur={fo}>
                      {['pending','confirmed','completed','cancelled'].map(s => (
                        <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── STEP 3: REVIEW ── */}
          {step === (isEdit ? 2 : 3) && (
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              <p style={{ fontSize:13, fontWeight:700, color:C.lav700, margin:0 }}>
                {isEdit ? 'Confirm Changes' : 'Review & Confirm'}
              </p>
              <div style={{ borderRadius:14, border:`1.5px solid ${C.lav200}`, overflow:'hidden',
                background:`linear-gradient(160deg,${C.lav50},#fefce8)` }}>
                {[
                  ...(!isEdit ? [{
                    icon:<User size={14} color={C.lav500}/>, label:'Client',
                    val: isNewClient ? `${newName} (New) · ${newPhone}` : `${selClient?.name??'—'} · ${selClient?.phone??''}`,
                  }] : [{
                    icon:<User size={14} color={C.lav500}/>, label:'Client',
                    val:`${editAppt?.client_name} · ${editAppt?.client_phone??''}`,
                  }]),
                  { icon:<Scissors size={14} color={C.lav500}/>, label:'Service',
                    val: selService ? `${selService.name} — ₹${selService.price} · ${selService.duration_minutes} min` : '—' },
                  { icon:<Calendar size={14} color={C.lav500}/>, label:'Date & Time',
                    val: selDate&&selTime ? `${fmtDisplay(selDate)} at ${selTime}` : '—' },
                  { icon:<UserCheck size={14} color={C.lav500}/>, label:'Staff',
                    val: selEmployee?.name ?? 'Unassigned' },
                  { icon:<Tag size={14} color={C.lav500}/>, label:'Discount',
                    val: parseFloat(discount)>0 ? `₹${discount} off` : 'None' },
                  ...(isEdit ? [{ icon:<CheckCircle size={14} color={C.lav500}/>, label:'Status',
                    val: aptStatus.charAt(0).toUpperCase()+aptStatus.slice(1) }] : []),
                ].map(({icon,label,val}) => (
                  <div key={label} style={{ display:'flex', alignItems:'center', gap:10,
                    padding:'11px 14px', borderBottom:`1px solid ${C.lav100}` }}>
                    <div style={{ width:28,height:28,borderRadius:7,background:C.lav100,
                      display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}>
                      {icon}
                    </div>
                    <div style={{ flex:1,minWidth:0 }}>
                      <p style={{ margin:0,fontSize:10,fontWeight:700,color:C.muted,textTransform:'uppercase',letterSpacing:'0.05em' }}>{label}</p>
                      <p style={{ margin:0,fontSize:13,fontWeight:600,color:C.text,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>{val}</p>
                    </div>
                  </div>
                ))}
              </div>
              {selService && (
                <div style={{ padding:'13px 16px', borderRadius:12,
                  background:`linear-gradient(135deg,${C.lav500},${C.lav700})`,
                  display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <span style={{ fontSize:13, fontWeight:600, color:'#fff' }}>Total Payable</span>
                  <span style={{ fontSize:20, fontWeight:800, color:'#fff' }}>
                    ₹{Math.max(0, selService.price - (parseFloat(discount)||0)).toLocaleString('en-IN')}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* footer */}
        <div style={{ padding:'14px 20px', borderTop:`1px solid ${C.lav100}`,
          background:'#fff', display:'flex', gap:8, flexShrink:0 }}>
          {step > (isEdit ? 1 : 1) && (
            <button onClick={back}
              style={{ flex:1, padding:'11px', borderRadius:11, border:`1.5px solid ${C.lav200}`,
                background:'#fff', fontSize:13, fontWeight:600, color:C.lav600, cursor:'pointer' }}>
              ← Back
            </button>
          )}
          {step < (isEdit ? 2 : 3) ? (
            <button onClick={next}
              style={{ flex:2, padding:'11px', borderRadius:11, border:'none', fontSize:13,
                fontWeight:700, color:'#fff', cursor:'pointer',
                background:`linear-gradient(135deg,${C.lav400},${C.lav600})`,
                boxShadow:`0 3px 12px rgba(139,92,246,0.3)` }}>
              Continue →
            </button>
          ) : (
            <button onClick={handleSave} disabled={saving}
              style={{ flex:2, padding:'11px', borderRadius:11, border:'none', fontSize:13,
                fontWeight:700, color:'#fff', cursor:saving?'not-allowed':'pointer',
                background: saving ? C.lav300 : `linear-gradient(135deg,${C.lav400},${C.lav600})`,
                boxShadow: saving ? 'none' : `0 3px 12px rgba(139,92,246,0.3)`,
                opacity: saving ? 0.75 : 1 }}>
              {saving ? 'Saving…' : isEdit ? '✓ Save Changes' : '✓ Confirm Booking'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════
   DELETED APPOINTMENTS VIEW
════════════════════════════════════════════════════ */
interface DeletedViewProps { onBack: () => void; }
function DeletedView({ onBack }: DeletedViewProps) {
  const { user } = useAuth();
  const [items, setItems]     = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [permId, setPermId]   = useState<string|null>(null);

  const load = async () => {
    setLoading(true);
    const d = await api.getDeletedAppointments();
    setItems(Array.isArray(d) ? d : []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const handlePermanent = async (id: string) => {
    await api.permanentDeleteAppointment(id);
    setPermId(null);
    load();
  };

  return (
    <div style={{ display:'flex', minHeight:'100vh', background:C.cream }}>
      <Sidebar />
      <main className="flex-1 pt-14 lg:pt-0 overflow-x-hidden">
        <div style={{ padding:'24px 20px', maxWidth:900, margin:'0 auto' }}>
          {/* header */}
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:24 }}>
            <button onClick={onBack}
              style={{ display:'flex', alignItems:'center', gap:6, padding:'8px 14px',
                borderRadius:10, border:`1.5px solid ${C.lav200}`, background:'#fff',
                fontSize:13, fontWeight:600, color:C.lav600, cursor:'pointer' }}>
              <ArrowLeft size={15} /> Back
            </button>
            <div>
              <h1 style={{ fontFamily:'"DM Serif Display",Georgia,serif', fontSize:24,
                color:C.lav800, margin:'0 0 2px', display:'flex', alignItems:'center', gap:8 }}>
                <Trash2 size={20} color="#ef4444" /> Deleted Appointments
              </h1>
              <p style={{ fontSize:13, color:C.muted, margin:0 }}>{items.length} soft-deleted records</p>
            </div>
          </div>

          {loading && (
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height:80, borderRadius:14 }} />)}
            </div>
          )}

          {!loading && items.length === 0 && (
            <div style={{ background:'#fff', borderRadius:18, border:`1px solid ${C.lav100}`,
              padding:'60px 24px', textAlign:'center' }}>
              <Trash2 size={32} color={C.lav300} style={{ marginBottom:12 }} />
              <p style={{ fontWeight:700, color:C.lav700, margin:'0 0 4px' }}>No deleted appointments</p>
              <p style={{ fontSize:13, color:C.muted, margin:0 }}>Everything looks clean!</p>
            </div>
          )}

          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {items.map(apt => (
              <div key={apt.id}
                style={{ background:'#fff', borderRadius:16, border:`1.5px solid #fecaca`,
                  padding:'14px 18px', boxShadow:'0 2px 12px rgba(239,68,68,0.06)' }}>
                <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:12, flexWrap:'wrap' }}>
                  <div style={{ display:'flex', gap:12, alignItems:'flex-start' }}>
                    <div style={{ width:36, height:36, borderRadius:10, background:'#fef2f2',
                      display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                      <Trash2 size={16} color="#ef4444" />
                    </div>
                    <div>
                      <p style={{ margin:'0 0 2px', fontWeight:700, fontSize:14, color:C.text }}>{apt.client_name}</p>
                      <p style={{ margin:'0 0 2px', fontSize:12, color:C.muted }}>{apt.service_name} · {fmtDisplay(apt.date)} at {apt.time}</p>
                      {apt.client_phone && (
                        <p style={{ margin:'0 0 2px', fontSize:12, color:C.muted, display:'flex', alignItems:'center', gap:4 }}>
                          <Phone size={10} /> {apt.client_phone}
                          {apt.client_email && <><Mail size={10} style={{ marginLeft:8 }} /> {apt.client_email}</>}
                        </p>
                      )}
                      <div style={{ marginTop:6, display:'flex', flexWrap:'wrap', gap:6 }}>
                        <span style={{ fontSize:11, padding:'3px 10px', borderRadius:99,
                          background:'#fef2f2', color:'#b91c1c', fontWeight:600 }}>
                          Delete reason: {apt.delete_reason}
                        </span>
                        {apt.deleted_by_name && (
                          <span style={{ fontSize:11, padding:'3px 10px', borderRadius:99,
                            background:C.lav50, color:C.lav700, fontWeight:600 }}>
                            By: {apt.deleted_by_name}
                          </span>
                        )}
                        {apt.deleted_at && (
                          <span style={{ fontSize:11, padding:'3px 10px', borderRadius:99,
                            background:'#f3f4f6', color:'#6b7280', fontWeight:500 }}>
                            {new Date(apt.deleted_at).toLocaleString('en-IN', { dateStyle:'medium', timeStyle:'short' })}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  {user?.role === 'admin' && (
                    <button onClick={() => setPermId(apt.id)}
                      style={{ display:'flex', alignItems:'center', gap:6, padding:'7px 13px',
                        borderRadius:9, border:'1.5px solid #fecaca', background:'#fef2f2',
                        fontSize:12, fontWeight:700, color:'#ef4444', cursor:'pointer',
                        whiteSpace:'nowrap', flexShrink:0 }}>
                      <Trash2 size={13} /> Permanent Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* permanent delete confirm */}
      {permId && (
        <div onClick={e=>{ if(e.target===e.currentTarget) setPermId(null); }}
          style={{ position:'fixed', inset:0, zIndex:60, background:'rgba(45,38,64,0.5)',
            backdropFilter:'blur(3px)', display:'flex', alignItems:'center',
            justifyContent:'center', padding:16 }}>
          <div onClick={e=>e.stopPropagation()}
            style={{ width:'100%', maxWidth:380, background:'#fff', borderRadius:18,
              border:`1.5px solid #fecaca`, boxShadow:'0 20px 50px rgba(239,68,68,0.2)',
              padding:24, textAlign:'center' }}>
            <div style={{ width:52,height:52,borderRadius:14,background:'#fef2f2',
              display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 14px' }}>
              <Trash2 size={24} color="#ef4444" />
            </div>
            <h3 style={{ fontWeight:700, fontSize:16, color:C.text, margin:'0 0 8px' }}>Permanently Delete?</h3>
            <p style={{ fontSize:13, color:C.muted, margin:'0 0 20px' }}>
              This cannot be undone. The appointment record will be removed forever.
            </p>
            <div style={{ display:'flex', gap:8 }}>
              <button onClick={()=>setPermId(null)}
                style={{ flex:1, padding:'10px', borderRadius:10, border:`1.5px solid ${C.lav200}`,
                  background:'#fff', fontSize:13, fontWeight:600, color:C.lav600, cursor:'pointer' }}>
                Cancel
              </button>
              <button onClick={()=>handlePermanent(permId)}
                style={{ flex:1, padding:'10px', borderRadius:10, border:'none',
                  fontSize:13, fontWeight:700, color:'#fff', cursor:'pointer',
                  background:'linear-gradient(135deg,#f87171,#ef4444)' }}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════
   MAIN APPOINTMENTS PAGE
════════════════════════════════════════════════════ */
export default function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [date, setDate]           = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading]     = useState(true);
  const [updatingId, setUpdatingId] = useState<string|null>(null);
  const [showAdd,  setShowAdd]    = useState(false);
  const [editAppt, setEditAppt]   = useState<Appointment|null>(null);
  const [deleteAppt, setDeleteAppt] = useState<Appointment|null>(null);
  const [cancelAppt, setCancelAppt] = useState<Appointment|null>(null);
  const [showDeleted, setShowDeleted] = useState(false);

  const load = async () => {
    setLoading(true);
    const d = await api.getAppointments(date);
    setAppointments(Array.isArray(d) ? d : []);
    setLoading(false);
  };
  useEffect(() => { load(); }, [date]);

  const markDone = async (id: string) => {
    setUpdatingId(id);
    await api.updateAppointmentStatus(id, 'completed');
    await load();
    setUpdatingId(null);
  };

  const isToday = date === new Date().toISOString().split('T')[0];

  if (showDeleted) return <DeletedView onBack={() => setShowDeleted(false)} />;

  return (
    <div className="flex min-h-screen bg-cream-100">
      <Sidebar />
      <main className="flex-1 pt-14 lg:pt-0 overflow-x-hidden">
        <div className="p-4 sm:p-6 lg:p-8 page-enter">

          {/* ── header ── */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 lg:mb-8">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl text-lavender-800">Appointments</h1>
              <p className="text-sm text-lavender-400 mt-0.5">
                {appointments.length} booking{appointments.length!==1?'s':''} on this day
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
              {/* date nav */}
              <div className="flex items-center gap-1 bg-white border border-lavender-100 rounded-2xl p-1.5 shadow-soft">
                <button onClick={()=>setDate(stepDate(date,-1))}
                  className="p-1.5 rounded-xl hover:bg-lavender-100 text-lavender-500 transition-colors">
                  <ChevronLeft size={16} />
                </button>
                <div className="flex items-center gap-2 px-2">
                  <Calendar size={13} className="text-lavender-400" />
                  <input type="date" value={date} onChange={e=>setDate(e.target.value)}
                    className="text-sm font-medium text-lavender-700 bg-transparent focus:outline-none cursor-pointer" />
                </div>
                <button onClick={()=>setDate(stepDate(date,1))}
                  className="p-1.5 rounded-xl hover:bg-lavender-100 text-lavender-500 transition-colors">
                  <ChevronRight size={16} />
                </button>
                {!isToday && (
                  <button onClick={()=>setDate(new Date().toISOString().split('T')[0])}
                    className="px-3 py-1.5 rounded-xl bg-lavender-100 text-lavender-600 text-xs font-semibold hover:bg-lavender-200 transition-colors">
                    Today
                  </button>
                )}
              </div>
              {/* deleted history */}
              <button onClick={()=>setShowDeleted(true)}
                className="flex items-center gap-2 text-sm font-semibold px-3 py-2.5 rounded-xl border border-red-200 bg-red-50 text-red-500 hover:bg-red-100 transition-colors">
                <History size={14} /> Deleted
              </button>
              {/* add */}
              <button onClick={()=>setShowAdd(true)}
                className="flex items-center gap-2 text-sm font-bold px-4 py-2.5 rounded-xl text-white transition-all hover:-translate-y-0.5"
                style={{ background:`linear-gradient(135deg,${C.lav400},${C.lav600})`,
                  boxShadow:`0 4px 14px rgba(139,92,246,0.3)` }}>
                <Plus size={15} /> Add Appointment
              </button>
            </div>
          </div>

          {/* date label */}
          <div className="mb-4 flex items-center gap-2">
            <span className="text-sm font-semibold text-lavender-700">{fmtDisplay(date)}</span>
            {isToday && <span className="text-xs px-2.5 py-0.5 rounded-full bg-lavender-500 text-white font-semibold">Today</span>}
          </div>

          {/* skeletons */}
          {loading && (
            <div className="space-y-3">
              {[1,2,3].map(i=><div key={i} className="skeleton h-24 rounded-2xl"/>)}
            </div>
          )}

          {/* empty */}
          {!loading && appointments.length===0 && (
            <div className="bg-white rounded-2xl border border-lavender-100 shadow-soft p-12 text-center">
              <div className="w-14 h-14 rounded-2xl bg-lavender-100 flex items-center justify-center mx-auto mb-4">
                <Calendar size={24} className="text-lavender-400" />
              </div>
              <h3 className="font-semibold text-lavender-700 mb-1">No appointments</h3>
              <p className="text-sm text-lavender-400 mb-5">Nothing scheduled for {fmtDisplay(date)}</p>
              <button onClick={()=>setShowAdd(true)}
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-white"
                style={{ background:`linear-gradient(135deg,${C.lav400},${C.lav600})` }}>
                + Add First Appointment
              </button>
            </div>
          )}

          {/* appointment cards */}
          {!loading && appointments.length>0 && (
            <div className="space-y-3">
              {appointments.map(apt => {
                const s = STATUS[apt.status] ?? STATUS.pending;
                return (
                  <div key={apt.id}
                    className="bg-white rounded-2xl border border-lavender-100 shadow-soft hover:shadow-card transition-all p-4 sm:p-5">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                      {/* left */}
                      <div className="flex items-start gap-3.5 flex-1 min-w-0">
                        <div className="flex-shrink-0 bg-lavender-100 rounded-xl px-3 py-2 text-center min-w-[56px]">
                          <Clock size={12} className="text-lavender-500 mx-auto mb-0.5" />
                          <p className="text-xs font-bold text-lavender-700 whitespace-nowrap">{apt.time}</p>
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-lavender-800 text-sm sm:text-base">{apt.client_name}</p>
                          <p className="text-xs text-lavender-400 mt-0.5">{apt.service_name}</p>
                          {apt.employee_name && <p className="text-xs text-lavender-300 mt-0.5">with {apt.employee_name}</p>}
                          <div className="flex items-center flex-wrap gap-2 mt-1">
                            {apt.client_phone && (
                              <span className="flex items-center gap-1 text-xs text-lavender-400">
                                <Phone size={10} /> {apt.client_phone}
                              </span>
                            )}
                            {apt.client_email && (
                              <span className="flex items-center gap-1 text-xs text-lavender-400">
                                <Mail size={10} /> {apt.client_email}
                              </span>
                            )}
                          </div>
                          {apt.discount>0 && (
                            <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full font-semibold border"
                              style={{ background:C.butter100, color:'#92400e', borderColor:C.butter300 }}>
                              ₹{apt.discount} off
                            </span>
                          )}
                          {apt.cancel_reason && (
                            <p className="text-xs text-red-400 mt-1">Cancel reason: {apt.cancel_reason}</p>
                          )}
                        </div>
                      </div>
                      {/* right actions */}
                      <div className="flex items-center gap-2 flex-wrap self-start">
                        <span className="text-xs font-semibold px-3 py-1 rounded-full"
                          style={{ background:s.bg, color:s.color }}>
                          {s.label}
                        </span>
                        {/* edit — only for active appointments */}
                        {(apt.status==='pending' || apt.status==='confirmed') && (
                          <button onClick={()=>setEditAppt(apt)}
                            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border border-lavender-200 bg-lavender-50 text-lavender-600 hover:bg-lavender-100 transition-colors">
                            <Pencil size={12} /> Edit
                          </button>
                        )}
                        {apt.status==='pending' && (
                          <button onClick={()=>markDone(apt.id)} disabled={updatingId===apt.id}
                            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-green-500 hover:bg-green-600 text-white transition-colors disabled:opacity-50">
                            <CheckCircle size={12} /> Done
                          </button>
                        )}
                        {apt.status!=='cancelled' && apt.status!=='completed' && (
                          <button onClick={()=>setCancelAppt(apt)} disabled={updatingId===apt.id}
                            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border border-red-200 bg-red-50 text-red-500 hover:bg-red-100 transition-colors disabled:opacity-50">
                            <XCircle size={12} /> Cancel
                          </button>
                        )}
                        {/* delete */}
                        <button onClick={()=>setDeleteAppt(apt)}
                          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border border-red-300 bg-red-100 text-red-600 hover:bg-red-200 transition-colors">
                          <Trash2 size={12} /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* summary */}
          {!loading && appointments.length>0 && (
            <div className="mt-6 grid grid-cols-3 gap-3">
              {(['pending','completed','cancelled'] as const).map(s => {
                const count = appointments.filter(a=>a.status===s).length;
                const st = STATUS[s];
                return (
                  <div key={s} style={{ background:st.bg, color:st.color }}
                    className="rounded-2xl px-4 py-3 text-center">
                    <p className="text-xl font-bold">{count}</p>
                    <p className="text-xs mt-0.5 capitalize font-semibold">{s}</p>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </main>

      {/* ── Add Appointment ── */}
      {showAdd && (
        <ApptModal
          defaultDate={date}
          onClose={()=>setShowAdd(false)}
          onSaved={load}
        />
      )}

      {/* ── Edit Appointment ── */}
      {editAppt && (
        <ApptModal
          defaultDate={date}
          editAppt={editAppt}
          onClose={()=>setEditAppt(null)}
          onSaved={load}
        />
      )}

      {/* ── Cancel with reason ── */}
      {cancelAppt && (
        <ReasonModal
          title="Cancel Appointment"
          subtitle={`${cancelAppt.client_name} · ${cancelAppt.service_name}`}
          confirmLabel="Cancel Appointment"
          confirmColor="linear-gradient(135deg,#f87171,#ef4444)"
          onClose={()=>setCancelAppt(null)}
          onConfirm={async (reason) => {
            await api.updateAppointmentStatus(cancelAppt.id, 'cancelled', reason);
            setCancelAppt(null);
            load();
          }}
        />
      )}

      {/* ── Soft delete with reason ── */}
      {deleteAppt && (
        <ReasonModal
          title="Delete Appointment"
          subtitle={`${deleteAppt.client_name} · ${deleteAppt.service_name} — This will be soft-deleted and visible in Deleted history`}
          confirmLabel="Move to Deleted"
          confirmColor="linear-gradient(135deg,#f87171,#dc2626)"
          onClose={()=>setDeleteAppt(null)}
          onConfirm={async (reason) => {
            await api.deleteAppointment(deleteAppt.id, reason);
            setDeleteAppt(null);
            load();
          }}
        />
      )}
    </div>
  );
}