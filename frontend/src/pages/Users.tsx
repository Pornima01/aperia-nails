import React, { useEffect, useState } from 'react';
import { Plus, X, Pencil, Trash2, Users as UsersIcon, Shield, GitBranch, Eye, EyeOff } from 'lucide-react';
import Sidebar from '../components/Sidebar';

const BASE = 'http://localhost:8080/api';
const hdr = () => ({ 'Content-Type':'application/json', Authorization:`Bearer ${localStorage.getItem('token')??''}` });

interface UserRow {
  id:string; name:string; email:string; role:string;
  branch_name:string; branch_id:string;
  is_active:boolean; created_at:string;
}
interface Branch { id:string; name:string; }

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

const emptyForm = { name:'', email:'', password:'', role:'employee', branch_id:'', is_active:true };

export default function UsersPage() {
  const [users, setUsers]     = useState<UserRow[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]   = useState<UserRow|null>(null);
  const [form, setForm]         = useState({ ...emptyForm });
  const [saving, setSaving]     = useState(false);
  const [delId, setDelId]       = useState<string|null>(null);
  const [showPass, setShowPass] = useState(false);
  const [search, setSearch]     = useState('');

  const load = async () => {
    setLoading(true);
    const [u, b] = await Promise.all([
      fetch(`${BASE}/users`,    {headers:hdr()}).then(r=>r.json()),
      fetch(`${BASE}/branches`, {headers:hdr()}).then(r=>r.json()),
    ]);
    setUsers(Array.isArray(u)?u:[]);
    setBranches(Array.isArray(b)?b:[]);
    setLoading(false);
  };
  useEffect(()=>{ load(); },[]);

  const openAdd  = () => { setEditing(null); setForm({...emptyForm}); setShowPass(false); setShowForm(true); };
  const openEdit = (u:UserRow) => {
    setEditing(u);
    setForm({ name:u.name, email:u.email, password:'', role:u.role,
      branch_id:u.branch_id, is_active:u.is_active });
    setShowPass(false); setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()||!form.email.trim()) return;
    if (!editing && !form.password.trim()) return;
    setSaving(true);
    if (editing) {
      await fetch(`${BASE}/users/${editing.id}`,{method:'PATCH',headers:hdr(),body:JSON.stringify(form)});
    } else {
      await fetch(`${BASE}/users`,{method:'POST',headers:hdr(),body:JSON.stringify(form)});
    }
    setSaving(false); setShowForm(false); load();
  };

  const handleDeactivate = async (id:string) => {
    await fetch(`${BASE}/users/${id}`,{method:'DELETE',headers:hdr()});
    setDelId(null); load();
  };

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.role.toLowerCase().includes(search.toLowerCase())
  );

  const roleColor = (r:string) => r==='admin'
    ? {bg:'#fef3c7',color:'#92400e'}
    : {bg:C.lav100,color:C.lav700};

  return (
    <div className="flex min-h-screen bg-cream-100">
      <Sidebar/>
      <main className="flex-1 pt-14 lg:pt-0 overflow-x-hidden">
        <div className="p-4 sm:p-6 lg:p-8 page-enter">

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 lg:mb-8">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl text-lavender-800">Users</h1>
              <p className="text-sm text-lavender-400 mt-0.5">{users.length} team member{users.length!==1?'s':''}</p>
            </div>
            <button onClick={openAdd}
              className="flex items-center gap-2 text-sm font-bold px-4 py-2.5 rounded-xl text-white self-start sm:self-auto hover:-translate-y-0.5 transition-all"
              style={{background:`linear-gradient(135deg,${C.lav400},${C.lav600})`,boxShadow:`0 4px 14px rgba(139,92,246,0.3)`}}>
              <Plus size={15}/> Add User
            </button>
          </div>

          {/* search */}
          <div className="relative mb-5">
            <input value={search} onChange={e=>setSearch(e.target.value)}
              placeholder="Search by name, email or role…"
              className="w-full bg-white border border-lavender-100 rounded-2xl pl-4 pr-4 py-3 text-sm text-lavender-700 placeholder-lavender-300 shadow-soft focus:outline-none focus:ring-2 focus:ring-lavender-300"/>
          </div>

          {/* skeletons */}
          {loading && (
            <div className="space-y-2">
              {[1,2,3,4].map(i=><div key={i} className="skeleton h-16 rounded-2xl"/>)}
            </div>
          )}

          {/* empty */}
          {!loading && filtered.length===0 && (
            <div className="bg-white rounded-2xl border border-lavender-100 shadow-soft p-16 text-center">
              <UsersIcon size={32} className="text-lavender-300 mx-auto mb-4"/>
              <p className="font-semibold text-lavender-700 mb-1">No users found</p>
              <p className="text-sm text-lavender-400">{search?'Try a different search':'Add your first team member'}</p>
            </div>
          )}

          {/* desktop table */}
          {!loading && filtered.length>0 && (
            <>
              <div className="hidden sm:block bg-white rounded-2xl border border-lavender-100 shadow-soft overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-lavender-50 border-b border-lavender-100">
                      {['Member','Role','Branch','Status','Actions'].map(h=>(
                        <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-lavender-500 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-lavender-50">
                    {filtered.map(u=>(
                      <tr key={u.id} className="hover:bg-lavender-50/50 transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-lavender-600 flex-shrink-0"
                              style={{background:`linear-gradient(135deg,${C.lav100},${C.lav200})`}}>
                              {u.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-lavender-800">{u.name}</p>
                              <p className="text-xs text-lavender-400">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-full capitalize"
                            style={roleColor(u.role)}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-lavender-500 text-xs">
                          {u.branch_name ? (
                            <span className="flex items-center gap-1.5">
                              <GitBranch size={11}/> {u.branch_name}
                            </span>
                          ) : <span className="text-lavender-300">—</span>}
                        </td>
                        <td className="px-5 py-4">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            u.is_active?'bg-green-100 text-green-700':'bg-red-50 text-red-500'}`}>
                            {u.is_active?'Active':'Inactive'}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1">
                            <button onClick={()=>openEdit(u)}
                              className="p-1.5 rounded-lg hover:bg-lavender-100 text-lavender-500 transition-colors">
                              <Pencil size={14}/>
                            </button>
                            {u.is_active && (
                              <button onClick={()=>setDelId(u.id)}
                                className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 transition-colors">
                                <Trash2 size={14}/>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* mobile cards */}
              <div className="sm:hidden space-y-3">
                {filtered.map(u=>(
                  <div key={u.id} className="bg-white rounded-2xl border border-lavender-100 shadow-soft p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-lavender-600"
                          style={{background:`linear-gradient(135deg,${C.lav100},${C.lav200})`}}>
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-lavender-800 text-sm">{u.name}</p>
                          <p className="text-xs text-lavender-400">{u.email}</p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={()=>openEdit(u)} className="p-1.5 rounded-lg hover:bg-lavender-100 text-lavender-500"><Pencil size={13}/></button>
                        {u.is_active && <button onClick={()=>setDelId(u.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-400"><Trash2 size={13}/></button>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full capitalize" style={roleColor(u.role)}>{u.role}</span>
                      {u.branch_name && <span className="text-xs text-lavender-400 flex items-center gap-1"><GitBranch size={10}/>{u.branch_name}</span>}
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${u.is_active?'bg-green-100 text-green-700':'bg-red-50 text-red-500'}`}>
                        {u.is_active?'Active':'Inactive'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      {/* Add/Edit Modal */}
      {showForm && (
        <div onClick={e=>{if(e.target===e.currentTarget)setShowForm(false);}}
          style={{position:'fixed',inset:0,zIndex:50,background:'rgba(45,38,64,0.45)',
            backdropFilter:'blur(3px)',display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
          <div onClick={e=>e.stopPropagation()}
            style={{width:'100%',maxWidth:480,background:'#fff',borderRadius:20,
              border:`1px solid ${C.lav100}`,boxShadow:'0 24px 60px rgba(139,92,246,0.22)',
              display:'flex',flexDirection:'column',maxHeight:'calc(100vh - 40px)',overflow:'hidden'}}>
            <div style={{padding:'18px 20px 14px',background:`linear-gradient(135deg,${C.lav50},#fefce8)`,
              borderBottom:`1px solid ${C.lav100}`,display:'flex',alignItems:'center',justifyContent:'space-between',flexShrink:0}}>
              <div style={{display:'flex',alignItems:'center',gap:10}}>
                <div style={{width:34,height:34,borderRadius:10,background:`linear-gradient(135deg,${C.lav400},${C.lav600})`,
                  display:'flex',alignItems:'center',justifyContent:'center'}}>
                  <UsersIcon size={16} color="#fff"/>
                </div>
                <p style={{fontWeight:700,fontSize:15,color:C.text,margin:0}}>
                  {editing?'Edit User':'Add New User'}
                </p>
              </div>
              <button onClick={()=>setShowForm(false)}
                style={{width:30,height:30,borderRadius:8,background:C.lav100,border:'none',
                  cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>
                <X size={15} color={C.lav600}/>
              </button>
            </div>

            <div style={{flex:1,overflowY:'auto',padding:'18px 20px',display:'flex',flexDirection:'column',gap:12}}>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
                <div>
                  <FL>Full Name *</FL>
                  <input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}
                    placeholder="Priya Sharma" style={iSx} onFocus={fi} onBlur={fo}/>
                </div>
                <div>
                  <FL>Role</FL>
                  <select value={form.role} onChange={e=>setForm(f=>({...f,role:e.target.value}))}
                    style={{...iSx,appearance:'none'} as React.CSSProperties} onFocus={fi} onBlur={fo}>
                    <option value="employee">Employee</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              <div>
                <FL>Email *</FL>
                <input type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))}
                  placeholder="priya@nailstudio.com" style={iSx} onFocus={fi} onBlur={fo}/>
              </div>

              <div>
                <FL>{editing?'New Password (leave blank to keep)':'Password *'}</FL>
                <div style={{position:'relative'}}>
                  <input type={showPass?'text':'password'} value={form.password}
                    onChange={e=>setForm(f=>({...f,password:e.target.value}))}
                    placeholder={editing?'••••••••':'Set a password'}
                    style={{...iSx,paddingRight:44}} onFocus={fi} onBlur={fo}/>
                  <button type="button" onClick={()=>setShowPass(s=>!s)}
                    style={{position:'absolute',right:13,top:'50%',transform:'translateY(-50%)',
                      background:'none',border:'none',cursor:'pointer',color:C.lav300,
                      display:'flex',alignItems:'center',padding:0}}>
                    {showPass?<EyeOff size={15}/>:<Eye size={15}/>}
                  </button>
                </div>
              </div>

              <div>
                <FL>Assign Branch</FL>
                <select value={form.branch_id} onChange={e=>setForm(f=>({...f,branch_id:e.target.value}))}
                  style={{...iSx,appearance:'none'} as React.CSSProperties} onFocus={fi} onBlur={fo}>
                  <option value="">No branch</option>
                  {branches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>

              {editing && (
                <label style={{display:'flex',alignItems:'center',gap:10,padding:'10px 14px',
                  borderRadius:10,border:`1.5px solid ${C.lav200}`,cursor:'pointer',
                  background:form.is_active?C.lav50:'#fef2f2'}}>
                  <div onClick={()=>setForm(f=>({...f,is_active:!f.is_active}))}
                    style={{width:20,height:20,borderRadius:6,flexShrink:0,cursor:'pointer',
                      display:'flex',alignItems:'center',justifyContent:'center',
                      background:form.is_active?`linear-gradient(135deg,${C.lav400},${C.lav600})`:'#fca5a5',
                      border:`2px solid ${form.is_active?C.lav500:'#f87171'}`,transition:'all 0.15s'}}>
                    {form.is_active && <span style={{color:'#fff',fontSize:10,fontWeight:800}}>✓</span>}
                  </div>
                  <span style={{fontSize:13,fontWeight:600,color:form.is_active?C.lav700:'#ef4444'}}
                    onClick={()=>setForm(f=>({...f,is_active:!f.is_active}))}>
                    {form.is_active?'Account Active':'Account Inactive'}
                  </span>
                </label>
              )}
            </div>

            <div style={{padding:'0 20px 18px',display:'flex',gap:8,flexShrink:0}}>
              <button onClick={()=>setShowForm(false)}
                style={{flex:1,padding:'11px',borderRadius:11,border:`1.5px solid ${C.lav200}`,
                  background:'#fff',fontSize:13,fontWeight:600,color:C.lav600,cursor:'pointer'}}>
                Cancel
              </button>
              <button onClick={handleSave}
                disabled={saving||!form.name.trim()||!form.email.trim()||(!editing&&!form.password.trim())}
                style={{flex:2,padding:'11px',borderRadius:11,border:'none',fontSize:13,fontWeight:700,
                  color:'#fff',cursor:saving?'not-allowed':'pointer',
                  background:`linear-gradient(135deg,${C.lav400},${C.lav600})`,
                  opacity:saving||!form.name.trim()||!form.email.trim()||(!editing&&!form.password.trim())?0.6:1}}>
                {saving?'Saving…':editing?'Save Changes':'Add User'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Deactivate confirm */}
      {delId && (
        <div onClick={()=>setDelId(null)}
          style={{position:'fixed',inset:0,zIndex:60,background:'rgba(45,38,64,0.5)',
            backdropFilter:'blur(3px)',display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
          <div onClick={e=>e.stopPropagation()}
            style={{width:'100%',maxWidth:360,background:'#fff',borderRadius:18,padding:24,textAlign:'center',
              border:'1.5px solid #fecaca',boxShadow:'0 20px 50px rgba(239,68,68,0.15)'}}>
            <Shield size={28} color="#f59e0b" style={{marginBottom:12}}/>
            <h3 style={{fontWeight:700,fontSize:16,color:C.text,margin:'0 0 8px'}}>Deactivate User?</h3>
            <p style={{fontSize:13,color:C.muted,margin:'0 0 20px'}}>
              The user will lose access but their history is preserved.
            </p>
            <div style={{display:'flex',gap:8}}>
              <button onClick={()=>setDelId(null)}
                style={{flex:1,padding:'10px',borderRadius:10,border:`1.5px solid ${C.lav200}`,
                  background:'#fff',fontSize:13,fontWeight:600,color:C.lav600,cursor:'pointer'}}>Cancel</button>
              <button onClick={()=>handleDeactivate(delId)}
                style={{flex:1,padding:'10px',borderRadius:10,border:'none',
                  fontSize:13,fontWeight:700,color:'#fff',cursor:'pointer',
                  background:'linear-gradient(135deg,#fbbf24,#f59e0b)'}}>Deactivate</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}