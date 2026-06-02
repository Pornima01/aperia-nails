import React, { useEffect, useState } from 'react';
import { Plus, X, Pencil, Trash2, ShieldCheck, Check } from 'lucide-react';
import Sidebar from '../components/Sidebar';

const BASE = 'http://localhost:8080/api';
const hdr = () => ({ 'Content-Type':'application/json', Authorization:`Bearer ${localStorage.getItem('token')??''}` });

interface Role {
  id:string; name:string; description:string;
  can_manage_appointments:boolean; can_manage_clients:boolean;
  can_manage_inventory:boolean; can_manage_users:boolean;
  can_view_reports:boolean; created_at:string;
}

const C = {
  lav50:'#f5f3ff',lav100:'#ede9fe',lav200:'#ddd6fe',lav300:'#c4b5fd',
  lav400:'#a78bfa',lav500:'#8b5cf6',lav600:'#7c3aed',lav700:'#6d28d9',lav800:'#2d2640',
  cream:'#faf8f4',butter100:'#fefce8',muted:'#9e95b8',text:'#2d2640',
};
const iSx:React.CSSProperties={width:'100%',boxSizing:'border-box',border:`1.5px solid ${C.lav200}`,
  borderRadius:10,padding:'9px 13px',fontSize:13,background:C.lav50,color:C.text,outline:'none'};
const fi=(e:React.FocusEvent<any>)=>{e.currentTarget.style.border=`1.5px solid ${C.lav400}`;e.currentTarget.style.boxShadow=`0 0 0 3px rgba(167,139,250,0.15)`;};
const fo=(e:React.FocusEvent<any>)=>{e.currentTarget.style.border=`1.5px solid ${C.lav200}`;e.currentTarget.style.boxShadow='none';};
const FL=({children}:{children:React.ReactNode})=>(
  <p style={{fontSize:11,fontWeight:700,color:C.lav600,textTransform:'uppercase',letterSpacing:'0.06em',margin:'0 0 5px'}}>{children}</p>
);

const PERMS = [
  { key:'can_manage_appointments', label:'Manage Appointments' },
  { key:'can_manage_clients',      label:'Manage Clients' },
  { key:'can_manage_inventory',    label:'Manage Inventory' },
  { key:'can_manage_users',        label:'Manage Users' },
  { key:'can_view_reports',        label:'View Reports' },
] as const;

type PermKey = typeof PERMS[number]['key'];

const emptyForm = {
  name:'', description:'',
  can_manage_appointments:false, can_manage_clients:false,
  can_manage_inventory:false, can_manage_users:false, can_view_reports:false,
};

export default function Roles() {
  const [roles, setRoles]     = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]   = useState<Role|null>(null);
  const [form, setForm]         = useState<typeof emptyForm>({ ...emptyForm });
  const [saving, setSaving]     = useState(false);
  const [delId, setDelId]       = useState<string|null>(null);

  const load = async () => {
    setLoading(true);
    const d = await fetch(`${BASE}/roles`,{headers:hdr()}).then(r=>r.json());
    setRoles(Array.isArray(d)?d:[]);
    setLoading(false);
  };
  useEffect(()=>{ load(); },[]);

  const openAdd  = () => { setEditing(null); setForm({...emptyForm}); setShowForm(true); };
  const openEdit = (r:Role) => {
    setEditing(r);
    setForm({
      name:r.name, description:r.description,
      can_manage_appointments:r.can_manage_appointments,
      can_manage_clients:r.can_manage_clients,
      can_manage_inventory:r.can_manage_inventory,
      can_manage_users:r.can_manage_users,
      can_view_reports:r.can_view_reports,
    });
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    if (editing) {
      await fetch(`${BASE}/roles/${editing.id}`,{method:'PATCH',headers:hdr(),body:JSON.stringify(form)});
    } else {
      await fetch(`${BASE}/roles`,{method:'POST',headers:hdr(),body:JSON.stringify(form)});
    }
    setSaving(false); setShowForm(false); load();
  };

  const handleDelete = async (id:string) => {
    await fetch(`${BASE}/roles/${id}`,{method:'DELETE',headers:hdr()});
    setDelId(null); load();
  };

  const toggle = (k:PermKey) => setForm(f=>({...f,[k]:!f[k]}));

  const permCount = (r:Role) =>
    PERMS.filter(p=>r[p.key]).length;

  return (
    <div className="flex min-h-screen bg-cream-100">
      <Sidebar/>
      <main className="flex-1 pt-14 lg:pt-0 overflow-x-hidden">
        <div className="p-4 sm:p-6 lg:p-8 page-enter">

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 lg:mb-8">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl text-lavender-800">Roles</h1>
              <p className="text-sm text-lavender-400 mt-0.5">{roles.length} role{roles.length!==1?'s':''} defined</p>
            </div>
            <button onClick={openAdd}
              className="flex items-center gap-2 text-sm font-bold px-4 py-2.5 rounded-xl text-white self-start sm:self-auto hover:-translate-y-0.5 transition-all"
              style={{ background:`linear-gradient(135deg,${C.lav400},${C.lav600})`,boxShadow:`0 4px 14px rgba(139,92,246,0.3)` }}>
              <Plus size={15}/> Add Role
            </button>
          </div>

          {loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1,2,3].map(i=><div key={i} className="skeleton h-48 rounded-2xl"/>)}
            </div>
          )}

          {!loading && roles.length===0 && (
            <div className="bg-white rounded-2xl border border-lavender-100 shadow-soft p-16 text-center">
              <ShieldCheck size={32} className="text-lavender-300 mx-auto mb-4"/>
              <p className="font-semibold text-lavender-700 mb-1">No roles yet</p>
              <p className="text-sm text-lavender-400 mb-5">Create permission roles for your team</p>
              <button onClick={openAdd} className="px-5 py-2.5 rounded-xl text-sm font-bold text-white"
                style={{background:`linear-gradient(135deg,${C.lav400},${C.lav600})`}}>+ Add Role</button>
            </div>
          )}

          {!loading && roles.length>0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {roles.map(r=>(
                <div key={r.id} className="bg-white rounded-2xl border border-lavender-100 shadow-soft hover:shadow-card transition-all p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                        style={{background:`linear-gradient(135deg,${C.lav400},${C.lav600})`}}>
                        <ShieldCheck size={16} color="#fff"/>
                      </div>
                      <div>
                        <p className="font-bold text-lavender-800 text-sm">{r.name}</p>
                        <p className="text-xs text-lavender-400">{permCount(r)} permission{permCount(r)!==1?'s':''}</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={()=>openEdit(r)}
                        className="p-1.5 rounded-lg hover:bg-lavender-100 text-lavender-500 transition-colors">
                        <Pencil size={14}/>
                      </button>
                      <button onClick={()=>setDelId(r.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 transition-colors">
                        <Trash2 size={14}/>
                      </button>
                    </div>
                  </div>
                  {r.description && (
                    <p className="text-xs text-lavender-400 mb-3">{r.description}</p>
                  )}
                  {/* permission chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {PERMS.map(p=>(
                      <span key={p.key}
                        className={`text-xs px-2.5 py-1 rounded-full font-semibold flex items-center gap-1 ${
                          r[p.key]
                            ? 'bg-lavender-100 text-lavender-700'
                            : 'bg-gray-100 text-gray-400 line-through'
                        }`}>
                        {r[p.key] && <Check size={9}/>}
                        {p.label}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Modal */}
      {showForm && (
        <div onClick={e=>{if(e.target===e.currentTarget)setShowForm(false);}}
          style={{position:'fixed',inset:0,zIndex:50,background:'rgba(45,38,64,0.45)',
            backdropFilter:'blur(3px)',display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
          <div onClick={e=>e.stopPropagation()}
            style={{width:'100%',maxWidth:480,background:'#fff',borderRadius:20,
              border:`1px solid ${C.lav100}`,boxShadow:'0 24px 60px rgba(139,92,246,0.22)',
              display:'flex',flexDirection:'column',maxHeight:'calc(100vh - 40px)',overflow:'hidden'}}>
            {/* header */}
            <div style={{padding:'18px 20px 14px',background:`linear-gradient(135deg,${C.lav50},#fefce8)`,
              borderBottom:`1px solid ${C.lav100}`,display:'flex',alignItems:'center',justifyContent:'space-between',flexShrink:0}}>
              <div style={{display:'flex',alignItems:'center',gap:10}}>
                <div style={{width:34,height:34,borderRadius:10,background:`linear-gradient(135deg,${C.lav400},${C.lav600})`,
                  display:'flex',alignItems:'center',justifyContent:'center'}}>
                  <ShieldCheck size={16} color="#fff"/>
                </div>
                <p style={{fontWeight:700,fontSize:15,color:C.text,margin:0}}>
                  {editing?'Edit Role':'Add New Role'}
                </p>
              </div>
              <button onClick={()=>setShowForm(false)}
                style={{width:30,height:30,borderRadius:8,background:C.lav100,border:'none',
                  cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>
                <X size={15} color={C.lav600}/>
              </button>
            </div>
            {/* body */}
            <div style={{flex:1,overflowY:'auto',padding:'18px 20px',display:'flex',flexDirection:'column',gap:14}}>
              <div>
                <FL>Role Name *</FL>
                <input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}
                  placeholder="e.g. Branch Manager" style={iSx} onFocus={fi} onBlur={fo}/>
              </div>
              <div>
                <FL>Description</FL>
                <input value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))}
                  placeholder="What does this role do?" style={iSx} onFocus={fi} onBlur={fo}/>
              </div>
              <div>
                <FL>Permissions</FL>
                <div style={{display:'flex',flexDirection:'column',gap:8,marginTop:4}}>
                  {PERMS.map(p=>(
                    <label key={p.key}
                      style={{display:'flex',alignItems:'center',gap:10,padding:'10px 14px',
                        borderRadius:10,cursor:'pointer',transition:'background 0.15s',
                        border:`1.5px solid ${form[p.key]?C.lav300:C.lav100}`,
                        background:form[p.key]?C.lav50:'#fff'}}>
                      <div onClick={()=>toggle(p.key)}
                        style={{width:20,height:20,borderRadius:6,flexShrink:0,
                          display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',
                          background:form[p.key]?`linear-gradient(135deg,${C.lav400},${C.lav600})`:'#fff',
                          border:`2px solid ${form[p.key]?C.lav500:C.lav200}`,transition:'all 0.15s'}}>
                        {form[p.key] && <Check size={12} color="#fff"/>}
                      </div>
                      <span style={{fontSize:13,fontWeight:600,color:form[p.key]?C.lav700:C.muted}}
                        onClick={()=>toggle(p.key)}>
                        {p.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            {/* footer */}
            <div style={{padding:'0 20px 18px',display:'flex',gap:8,flexShrink:0}}>
              <button onClick={()=>setShowForm(false)}
                style={{flex:1,padding:'11px',borderRadius:11,border:`1.5px solid ${C.lav200}`,
                  background:'#fff',fontSize:13,fontWeight:600,color:C.lav600,cursor:'pointer'}}>
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving||!form.name.trim()}
                style={{flex:2,padding:'11px',borderRadius:11,border:'none',fontSize:13,fontWeight:700,
                  color:'#fff',cursor:saving?'not-allowed':'pointer',
                  background:`linear-gradient(135deg,${C.lav400},${C.lav600})`,
                  opacity:saving||!form.name.trim()?0.6:1}}>
                {saving?'Saving…':editing?'Save Changes':'Add Role'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {delId && (
        <div onClick={()=>setDelId(null)}
          style={{position:'fixed',inset:0,zIndex:60,background:'rgba(45,38,64,0.5)',
            backdropFilter:'blur(3px)',display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
          <div onClick={e=>e.stopPropagation()}
            style={{width:'100%',maxWidth:360,background:'#fff',borderRadius:18,padding:24,textAlign:'center',
              border:'1.5px solid #fecaca',boxShadow:'0 20px 50px rgba(239,68,68,0.15)'}}>
            <Trash2 size={28} color="#ef4444" style={{marginBottom:12}}/>
            <h3 style={{fontWeight:700,fontSize:16,color:C.text,margin:'0 0 8px'}}>Delete Role?</h3>
            <p style={{fontSize:13,color:C.muted,margin:'0 0 20px'}}>Users with this role won't be affected.</p>
            <div style={{display:'flex',gap:8}}>
              <button onClick={()=>setDelId(null)}
                style={{flex:1,padding:'10px',borderRadius:10,border:`1.5px solid ${C.lav200}`,
                  background:'#fff',fontSize:13,fontWeight:600,color:C.lav600,cursor:'pointer'}}>Cancel</button>
              <button onClick={()=>handleDelete(delId)}
                style={{flex:1,padding:'10px',borderRadius:10,border:'none',
                  fontSize:13,fontWeight:700,color:'#fff',cursor:'pointer',
                  background:'linear-gradient(135deg,#f87171,#ef4444)'}}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}