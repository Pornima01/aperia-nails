import React, { useEffect, useState } from 'react';
import { Plus, X, Pencil, Trash2, GitBranch, MapPin, Phone, Mail, CheckCircle, XCircle } from 'lucide-react';
import Sidebar from '../components/Sidebar';

const BASE = 'http://localhost:8080/api';
const hdr = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') ?? ''}` });

interface Branch {
  id: string; name: string; address: string; city: string;
  phone: string; email: string; is_active: boolean; created_at: string;
}

const C = {
  lav50:'#f5f3ff',lav100:'#ede9fe',lav200:'#ddd6fe',lav300:'#c4b5fd',
  lav400:'#a78bfa',lav500:'#8b5cf6',lav600:'#7c3aed',lav700:'#6d28d9',lav800:'#2d2640',
  cream:'#faf8f4',butter100:'#fefce8',muted:'#9e95b8',text:'#2d2640',
};
const iSx: React.CSSProperties = {
  width:'100%',boxSizing:'border-box',border:`1.5px solid ${C.lav200}`,borderRadius:10,
  padding:'9px 13px',fontSize:13,background:C.lav50,color:C.text,outline:'none',
};
const fi=(e:React.FocusEvent<any>)=>{e.currentTarget.style.border=`1.5px solid ${C.lav400}`;e.currentTarget.style.boxShadow=`0 0 0 3px rgba(167,139,250,0.15)`;};
const fo=(e:React.FocusEvent<any>)=>{e.currentTarget.style.border=`1.5px solid ${C.lav200}`;e.currentTarget.style.boxShadow='none';};
const FL=({children}:{children:React.ReactNode})=>(
  <p style={{fontSize:11,fontWeight:700,color:C.lav600,textTransform:'uppercase',letterSpacing:'0.06em',margin:'0 0 5px'}}>{children}</p>
);

const emptyForm = { name:'', address:'', city:'', phone:'', email:'' };

export default function Branches() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]   = useState<Branch | null>(null);
  const [form, setForm]         = useState(emptyForm);
  const [saving, setSaving]     = useState(false);
  const [delId, setDelId]       = useState<string|null>(null);

  const load = async () => {
    setLoading(true);
    const d = await fetch(`${BASE}/branches`, { headers: hdr() }).then(r=>r.json());
    setBranches(Array.isArray(d) ? d : []);
    setLoading(false);
  };
  useEffect(()=>{ load(); },[]);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setShowForm(true); };
  const openEdit = (b: Branch) => {
    setEditing(b);
    setForm({ name:b.name, address:b.address, city:b.city, phone:b.phone, email:b.email });
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    if (editing) {
      await fetch(`${BASE}/branches/${editing.id}`, {
        method:'PATCH', headers:hdr(),
        body: JSON.stringify({ ...form, is_active: editing.is_active }),
      });
    } else {
      await fetch(`${BASE}/branches`, { method:'POST', headers:hdr(), body:JSON.stringify(form) });
    }
    setSaving(false);
    setShowForm(false);
    load();
  };

  const toggleActive = async (b: Branch) => {
    await fetch(`${BASE}/branches/${b.id}`, {
      method:'PATCH', headers:hdr(),
      body: JSON.stringify({ ...b, is_active: !b.is_active }),
    });
    load();
  };

  const handleDelete = async (id: string) => {
    await fetch(`${BASE}/branches/${id}`, { method:'DELETE', headers:hdr() });
    setDelId(null);
    load();
  };

  return (
    <div className="flex min-h-screen bg-cream-100">
      <Sidebar />
      <main className="flex-1 pt-14 lg:pt-0 overflow-x-hidden">
        <div className="p-4 sm:p-6 lg:p-8 page-enter">

          {/* header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 lg:mb-8">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl text-lavender-800">Branches</h1>
              <p className="text-sm text-lavender-400 mt-0.5">{branches.length} location{branches.length!==1?'s':''}</p>
            </div>
            <button onClick={openAdd}
              className="flex items-center gap-2 text-sm font-bold px-4 py-2.5 rounded-xl text-white self-start sm:self-auto hover:-translate-y-0.5 transition-all"
              style={{ background:`linear-gradient(135deg,${C.lav400},${C.lav600})`, boxShadow:`0 4px 14px rgba(139,92,246,0.3)` }}>
              <Plus size={15} /> Add Branch
            </button>
          </div>

          {/* skeletons */}
          {loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1,2,3].map(i=><div key={i} className="skeleton h-44 rounded-2xl"/>)}
            </div>
          )}

          {/* empty */}
          {!loading && branches.length===0 && (
            <div className="bg-white rounded-2xl border border-lavender-100 shadow-soft p-16 text-center">
              <GitBranch size={32} className="text-lavender-300 mx-auto mb-4" />
              <p className="font-semibold text-lavender-700 mb-1">No branches yet</p>
              <p className="text-sm text-lavender-400 mb-5">Add your first studio location</p>
              <button onClick={openAdd} className="px-5 py-2.5 rounded-xl text-sm font-bold text-white"
                style={{ background:`linear-gradient(135deg,${C.lav400},${C.lav600})` }}>
                + Add Branch
              </button>
            </div>
          )}

          {/* grid */}
          {!loading && branches.length>0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {branches.map(b => (
                <div key={b.id}
                  className="bg-white rounded-2xl border border-lavender-100 shadow-soft hover:shadow-card transition-all p-5">
                  {/* top */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                        style={{ background:`linear-gradient(135deg,${C.lav400},${C.lav600})` }}>
                        <GitBranch size={16} color="#fff" />
                      </div>
                      <div>
                        <p className="font-bold text-lavender-800 text-sm">{b.name}</p>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${b.is_active ? 'bg-green-100 text-green-700' : 'bg-red-50 text-red-500'}`}>
                          {b.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                    {/* actions */}
                    <div className="flex items-center gap-1">
                      <button onClick={()=>toggleActive(b)} title={b.is_active?'Deactivate':'Activate'}
                        className={`p-1.5 rounded-lg transition-colors ${b.is_active?'hover:bg-red-50 text-green-500':'hover:bg-green-50 text-red-400'}`}>
                        {b.is_active ? <CheckCircle size={15}/> : <XCircle size={15}/>}
                      </button>
                      <button onClick={()=>openEdit(b)}
                        className="p-1.5 rounded-lg hover:bg-lavender-100 text-lavender-500 transition-colors">
                        <Pencil size={14}/>
                      </button>
                      <button onClick={()=>setDelId(b.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 transition-colors">
                        <Trash2 size={14}/>
                      </button>
                    </div>
                  </div>
                  {/* details */}
                  <div className="space-y-1.5 mt-3">
                    {b.city && (
                      <p className="flex items-center gap-2 text-xs text-lavender-500">
                        <MapPin size={11}/> {b.address}{b.address && b.city ? ', ' : ''}{b.city}
                      </p>
                    )}
                    {b.phone && (
                      <p className="flex items-center gap-2 text-xs text-lavender-500">
                        <Phone size={11}/> {b.phone}
                      </p>
                    )}
                    {b.email && (
                      <p className="flex items-center gap-2 text-xs text-lavender-500">
                        <Mail size={11}/> {b.email}
                      </p>
                    )}
                  </div>
                  <p className="text-xs text-lavender-300 mt-3">
                    Added {new Date(b.created_at).toLocaleDateString('en-IN')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Add/Edit Modal */}
      {showForm && (
        <div onClick={e=>{if(e.target===e.currentTarget){setShowForm(false);}}}
          style={{ position:'fixed',inset:0,zIndex:50,background:'rgba(45,38,64,0.45)',
            backdropFilter:'blur(3px)',display:'flex',alignItems:'center',justifyContent:'center',padding:16 }}>
          <div onClick={e=>e.stopPropagation()}
            style={{ width:'100%',maxWidth:480,background:'#fff',borderRadius:20,
              border:`1px solid ${C.lav100}`,boxShadow:'0 24px 60px rgba(139,92,246,0.22)',overflow:'hidden' }}>
            {/* header */}
            <div style={{ padding:'18px 20px 14px',background:`linear-gradient(135deg,${C.lav50},#fefce8)`,
              borderBottom:`1px solid ${C.lav100}`,display:'flex',alignItems:'center',justifyContent:'space-between' }}>
              <div style={{ display:'flex',alignItems:'center',gap:10 }}>
                <div style={{ width:34,height:34,borderRadius:10,background:`linear-gradient(135deg,${C.lav400},${C.lav600})`,
                  display:'flex',alignItems:'center',justifyContent:'center' }}>
                  <GitBranch size={16} color="#fff"/>
                </div>
                <p style={{ fontWeight:700,fontSize:15,color:C.text,margin:0 }}>
                  {editing ? 'Edit Branch' : 'Add New Branch'}
                </p>
              </div>
              <button onClick={()=>setShowForm(false)}
                style={{ width:30,height:30,borderRadius:8,background:C.lav100,border:'none',
                  cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center' }}>
                <X size={15} color={C.lav600}/>
              </button>
            </div>
            {/* body */}
            <div style={{ padding:'18px 20px',display:'flex',flexDirection:'column',gap:12 }}>
              <div>
                <FL>Branch Name *</FL>
                <input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}
                  placeholder="e.g. Andheri West Studio" style={iSx} onFocus={fi} onBlur={fo}/>
              </div>
              <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:10 }}>
                <div>
                  <FL>City</FL>
                  <input value={form.city} onChange={e=>setForm(f=>({...f,city:e.target.value}))}
                    placeholder="Mumbai" style={iSx} onFocus={fi} onBlur={fo}/>
                </div>
                <div>
                  <FL>Phone</FL>
                  <input value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))}
                    placeholder="9876543210" style={iSx} onFocus={fi} onBlur={fo}/>
                </div>
              </div>
              <div>
                <FL>Address</FL>
                <input value={form.address} onChange={e=>setForm(f=>({...f,address:e.target.value}))}
                  placeholder="Shop 4, Versova Road" style={iSx} onFocus={fi} onBlur={fo}/>
              </div>
              <div>
                <FL>Email</FL>
                <input type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))}
                  placeholder="andheri@nailstudio.com" style={iSx} onFocus={fi} onBlur={fo}/>
              </div>
            </div>
            {/* footer */}
            <div style={{ padding:'0 20px 18px',display:'flex',gap:8 }}>
              <button onClick={()=>setShowForm(false)}
                style={{ flex:1,padding:'11px',borderRadius:11,border:`1.5px solid ${C.lav200}`,
                  background:'#fff',fontSize:13,fontWeight:600,color:C.lav600,cursor:'pointer' }}>
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving||!form.name.trim()}
                style={{ flex:2,padding:'11px',borderRadius:11,border:'none',fontSize:13,fontWeight:700,
                  color:'#fff',cursor:saving?'not-allowed':'pointer',
                  background:`linear-gradient(135deg,${C.lav400},${C.lav600})`,
                  opacity:saving||!form.name.trim()?0.6:1 }}>
                {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Branch'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {delId && (
        <div onClick={()=>setDelId(null)}
          style={{ position:'fixed',inset:0,zIndex:60,background:'rgba(45,38,64,0.5)',
            backdropFilter:'blur(3px)',display:'flex',alignItems:'center',justifyContent:'center',padding:16 }}>
          <div onClick={e=>e.stopPropagation()}
            style={{ width:'100%',maxWidth:360,background:'#fff',borderRadius:18,padding:24,textAlign:'center',
              border:'1.5px solid #fecaca',boxShadow:'0 20px 50px rgba(239,68,68,0.15)' }}>
            <Trash2 size={28} color="#ef4444" style={{ marginBottom:12 }}/>
            <h3 style={{ fontWeight:700,fontSize:16,color:C.text,margin:'0 0 8px' }}>Delete Branch?</h3>
            <p style={{ fontSize:13,color:C.muted,margin:'0 0 20px' }}>This will permanently remove the branch.</p>
            <div style={{ display:'flex',gap:8 }}>
              <button onClick={()=>setDelId(null)}
                style={{ flex:1,padding:'10px',borderRadius:10,border:`1.5px solid ${C.lav200}`,
                  background:'#fff',fontSize:13,fontWeight:600,color:C.lav600,cursor:'pointer' }}>
                Cancel
              </button>
              <button onClick={()=>handleDelete(delId)}
                style={{ flex:1,padding:'10px',borderRadius:10,border:'none',
                  fontSize:13,fontWeight:700,color:'#fff',cursor:'pointer',
                  background:'linear-gradient(135deg,#f87171,#ef4444)' }}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}