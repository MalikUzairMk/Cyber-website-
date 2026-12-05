import React, { useEffect, useState } from 'react'
import {
  ArrowRight, ShieldCheck, Play, Download, ExternalLink, LogOut, UserRound,
  LockKeyhole, Mail, Eye, EyeOff, Sparkles, Link2, Plus, Pencil, Trash2,
  Users, LayoutDashboard, Check, X, LoaderCircle, Crown, Ban
} from 'lucide-react'
import { supabase, isConfigured } from './supabase'

const sampleLinks = Array.from({ length: 10 }, (_, i) => ({
  id: `sample-${i+1}`, title: `MY LINK ${String(i+1).padStart(2,'0')}`,
  url: '', sort_order: i+1, is_active: true
}))

function App() {
  const [screen, setScreen] = useState('welcome')
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [links, setLinks] = useState(sampleLinks)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('success')

  const notify = (msg, type='success') => { setNotice(msg); setNoticeType(type); window.setTimeout(() => setNotice(''), 4200) }

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) { setSession(data.session); loadProfile(data.session) }
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      if (next) { setTimeout(() => loadProfile(next), 0) }
      else { setProfile(null); setScreen('welcome') }
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  async function loadProfile(currentSession) {
    if (!supabase || !currentSession?.user) return
    const { data, error } = await supabase.from('profiles').select('*').eq('id', currentSession.user.id).single()
    if (error) { notify('Profile load nahi ho saka. SQL setup check karein.', 'error'); return }
    if (data.is_blocked) {
      await supabase.auth.signOut()
      notify('Aapka account admin ne block kiya hua hai.', 'error')
      return
    }
    setProfile(data)
    setScreen('dashboard')
    await loadLinks()
  }

  async function loadLinks() {
    const { data, error } = await supabase.from('links').select('*').eq('is_active', true).order('sort_order')
    if (error) { notify('Links load nahi huay. Database setup check karein.', 'error'); return }
    setLinks(data || [])
  }

  async function signOut() {
    await supabase.auth.signOut()
    setSession(null); setProfile(null); setScreen('welcome')
  }

  if (!isConfigured) return <SetupNotice />
  if (session && profile && screen === 'dashboard') {
    return <Dashboard profile={profile} links={links} reloadLinks={loadLinks} signOut={signOut} notify={notify} />
  }
  if (session && profile && screen === 'admin') {
    return <AdminPanel profile={profile} signOut={signOut} notify={notify} goBack={() => setScreen('dashboard')} />
  }
  return <main className="app-shell">
    <div className="ambient ambient-one" /><div className="ambient ambient-two" />
    <header className="topbar"><Brand /><span className="secure-pill"><ShieldCheck size={14}/> PRIVATE PORTAL</span></header>
    {screen === 'welcome' && <Welcome onStart={() => setScreen('auth')} />}
    {screen === 'auth' && <Auth onBack={() => setScreen('welcome')} notify={notify} />}
    <footer className="footer">© {new Date().getFullYear()} MALIKUZAIRMK <span>•</span> BUILT WITH CARE</footer>
    {notice && <Toast message={notice} type={noticeType} />}
  </main>
}

function Brand() { return <div className="brand"><span className="brand-mark">M</span><span>MalikUzair<span className="gold">Mk</span></span></div> }

function SetupNotice() {
  return <main className="app-shell setup-screen"><div className="setup-card"><Brand/><div className="eyebrow">FIRST-TIME SETUP</div><h1>Connect your <em>database.</em></h1><p>Project files ready hain. Website chalane se pehle Supabase credentials add karein.</p><ol><li>Supabase project banayein.</li><li>Project URL aur publishable/anon key copy karein.</li><li><code>.env.example</code> ko <code>.env</code> rename karke dono values paste karein.</li><li><code>supabase/schema.sql</code> ko Supabase SQL Editor mein run karein.</li></ol><p className="muted">Detailed Roman Urdu instructions README.md mein hain.</p></div></main>
}

function Welcome({ onStart }) {
  return <section className="welcome-wrap">
    <div className="welcome-orbit"><div className="orbit-core">M<span>k</span></div></div>
    <div className="eyebrow"><Sparkles size={14}/> YOUR PRIVATE DIGITAL SPACE</div>
    <h1>Welcome to<br/><em>MalikUzairMk</em></h1>
    <p className="hero-copy">A place for your favourite links, videos and files.<br/>Everything in one elegant space.</p>
    <button className="primary-btn" onClick={onStart}>GET STARTED <ArrowRight size={17}/></button>
    <div className="welcome-foot"><ShieldCheck size={15}/> SECURE ACCESS · MEMBERS ONLY</div>
  </section>
}

function Auth({ onBack, notify }) {
  const [mode, setMode] = useState('login')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    if (password.length < 8) return notify('Password kam az kam 8 characters ka hona chahiye.', 'error')
    setLoading(true)
    try {
      if (mode === 'register') {
        if (!username.trim()) throw new Error('Username likhein.')
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(), password,
          options: { data: { username: username.trim() } }
        })
        if (error) throw error
        if (data.session) notify('Account create ho gaya! Dashboard khul raha hai.')
        else notify('Registration successful. Email confirmation complete karke login karein.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (error) throw error
      }
    } catch (err) { notify(err.message || 'Kuch ghalat ho gaya.', 'error') }
    finally { setLoading(false) }
  }

  return <section className="auth-wrap">
    <button className="back-link" onClick={onBack}>← BACK TO HOME</button>
    <div className="auth-card">
      <div className="auth-icon"><LockKeyhole size={22}/></div>
      <div className="eyebrow">MEMBERS ACCESS</div>
      <h2>{mode === 'login' ? 'Welcome back' : 'Create account'}<span className="gold">.</span></h2>
      <p className="muted">{mode === 'login' ? 'Sign in to continue to your private space.' : 'Join MalikUzairMk in a few simple steps.'}</p>
      <div className="auth-tabs"><button className={mode==='login'?'active':''} onClick={()=>setMode('login')}>LOGIN</button><button className={mode==='register'?'active':''} onClick={()=>setMode('register')}>REGISTER</button></div>
      <form onSubmit={submit}>
        {mode === 'register' && <label>USERNAME<div className="input-wrap"><UserRound size={17}/><input value={username} onChange={e=>setUsername(e.target.value)} placeholder="Choose a username" autoComplete="username" required/></div></label>}
        <label>EMAIL ADDRESS<div className="input-wrap"><Mail size={17}/><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required/></div></label>
        <label>PASSWORD<div className="input-wrap"><LockKeyhole size={17}/><input type={show?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Minimum 8 characters" autoComplete={mode==='login'?'current-password':'new-password'} required/><button type="button" className="eye-btn" onClick={()=>setShow(!show)}>{show?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></label>
        <button className="primary-btn full" disabled={loading}>{loading?<LoaderCircle className="spin" size={17}/>:mode==='login'?'SIGN IN':'CREATE ACCOUNT'} {!loading&&<ArrowRight size={17}/>}</button>
      </form>
      <p className="auth-switch">{mode==='login'?"Don't have an account?":"Already a member?"} <button onClick={()=>setMode(mode==='login'?'register':'login')}>{mode==='login'?'Register now':'Login'}</button></p>
    </div>
  </section>
}

function Dashboard({ profile, links, reloadLinks, signOut, notify }) {
  return <main className="dashboard-shell">
    <header className="dash-header"><Brand/><div className="header-actions"><span className="user-chip"><UserRound size={15}/>{profile.username || profile.email || 'Member'}</span><button className="icon-btn" onClick={signOut} title="Sign out"><LogOut size={17}/></button></div></header>
    <section className="dash-hero"><div className="eyebrow">YOUR PERSONAL COLLECTION</div><h1>Explore your <em>space.</em></h1><p>Choose a destination below. Your next click is just one step away.</p></section>
    <section className="links-section"><div className="section-heading"><div><span className="eyebrow">CURATED FOR YOU</span><h2>Quick access<span className="gold">.</span></h2></div><span className="count-pill">{links.length} LINKS</span></div>
      <div className="link-grid">{links.map((link,i)=><LinkCard key={link.id} link={link} index={i}/>)}</div>
      {links.length===0&&<div className="empty-state">Abhi koi active link nahi hai. Admin se links add karwayein.</div>}
    </section>
    <footer className="dash-footer"><span>© {new Date().getFullYear()} MALIKUZAIRMK</span><span><ShieldCheck size={14}/> PRIVATE MEMBER AREA</span></footer>
    {profile.role==='admin'&&<button className="admin-fab" onClick={()=>window.dispatchEvent(new Event('open-admin'))}><Crown size={16}/> ADMIN PANEL</button>}
    <AdminLauncher profile={profile} notify={notify}/>
  </main>
}

function AdminLauncher({ profile, notify }) {
  const [open,setOpen] = useState(false)
  useEffect(()=>{ const fn=()=>setOpen(true); window.addEventListener('open-admin',fn); return ()=>window.removeEventListener('open-admin',fn)},[])
  if (!open || profile.role!=='admin') return null
  return <AdminPanel profile={profile} notify={notify} signOut={async()=>{await supabase.auth.signOut()}} goBack={()=>setOpen(false)} embedded/>
}

function LinkCard({link,index}) {
  const href = link.url?.trim()
  const isDownload = /download|\.pdf|\.zip|\.mp4|\.mp3/i.test(href || '')
  return <a className={`link-card ${href?'':'link-empty'}`} href={href || undefined} target={href?'_blank':undefined} rel="noopener noreferrer" onClick={e=>{if(!href)e.preventDefault()}}>
    <div className="link-card-top"><span className="link-number">{String(index+1).padStart(2,'0')}</span><span className="link-icon">{isDownload?<Download size={19}/>:<Play size={19}/>}</span></div>
    <div className="link-card-bottom"><div><h3>{link.title}</h3><span>{href?(isDownload?'OPEN / DOWNLOAD FILE':'OPEN DESTINATION'):'LINK NOT ADDED YET'}</span></div><span className="link-arrow"><ExternalLink size={16}/></span></div>
  </a>
}

function AdminPanel({ profile, signOut, notify, goBack, embedded=false }) {
  const [links,setLinks] = useState([])
  const [users,setUsers] = useState([])
  const [tab,setTab] = useState('links')
  const [loading,setLoading] = useState(true)
  const [edit,setEdit] = useState(null)
  const [saving,setSaving] = useState(false)

  async function load() {
    setLoading(true)
    const [l,u] = await Promise.all([
      supabase.from('links').select('*').order('sort_order'),
      supabase.from('profiles').select('id,username,email,role,is_blocked,created_at').order('created_at',{ascending:false})
    ])
    if(l.error) notify(l.error.message,'error'); else setLinks(l.data||[])
    if(u.error) notify(u.error.message,'error'); else setUsers(u.data||[])
    setLoading(false)
  }
  useEffect(()=>{load()},[])

  async function saveLink(e) {
    e.preventDefault(); setSaving(true)
    const payload={title:edit.title.trim(),url:edit.url.trim(),sort_order:Number(edit.sort_order),is_active:edit.is_active}
    const result=edit.id ? await supabase.from('links').update(payload).eq('id',edit.id) : await supabase.from('links').insert(payload)
    setSaving(false)
    if(result.error) return notify(result.error.message,'error')
    notify('Link save ho gaya.'); setEdit(null); load()
  }
  async function deleteLink(id) {
    if(!confirm('Is link ko delete karna hai?')) return
    const {error}=await supabase.from('links').delete().eq('id',id)
    if(error) notify(error.message,'error'); else {notify('Link delete ho gaya.');load()}
  }
  async function toggleBlock(user) {
    if(user.id===profile.id) return notify('Apna account block nahi kar sakte.','error')
    const {error}=await supabase.from('profiles').update({is_blocked:!user.is_blocked}).eq('id',user.id)
    if(error) notify(error.message,'error'); else {notify('User status update ho gaya.');load()}
  }
  async function removeUser(user) {
    if(user.id===profile.id) return notify('Apna account delete nahi kar sakte.','error')
    if(!confirm(`${user.email || user.username} ko permanently delete karna hai?`)) return
    const {data:{session}}=await supabase.auth.getSession()
    const {error}=await supabase.functions.invoke('admin-delete-user',{body:{userId:user.id},headers:{Authorization:`Bearer ${session.access_token}`}})
    if(error) notify('Delete nahi hua: '+error.message,'error'); else {notify('User delete ho gaya.');load()}
  }

  return <div className={embedded?'admin-overlay':'admin-page'}>
    <div className="admin-panel">
      <header className="admin-header"><div><div className="eyebrow"><Crown size={13}/> ADMIN CONTROL</div><h2>Control centre<span className="gold">.</span></h2></div><button className="icon-btn" onClick={goBack}><X size={18}/></button></header>
      <div className="admin-tabs"><button className={tab==='links'?'active':''} onClick={()=>setTab('links')}><Link2 size={15}/> LINKS</button><button className={tab==='users'?'active':''} onClick={()=>setTab('users')}><Users size={15}/> USERS</button></div>
      {loading?<div className="loading"><LoaderCircle className="spin"/> Loading...</div>:tab==='links'?<section className="admin-content">
        <div className="admin-subhead"><div><h3>Manage links</h3><p>Dashboard ke 10 buttons yahan se edit karein.</p></div><button className="small-gold-btn" onClick={()=>setEdit({title:'',url:'',sort_order:links.length+1,is_active:true})}><Plus size={15}/> ADD LINK</button></div>
        {edit&&<form className="edit-form" onSubmit={saveLink}><label>BUTTON TITLE<input value={edit.title} onChange={e=>setEdit({...edit,title:e.target.value})} required placeholder="e.g. My Video"/></label><label>DESTINATION URL<input type="url" value={edit.url} onChange={e=>setEdit({...edit,url:e.target.value})} required placeholder="https://..."/></label><div className="form-row"><label>ORDER<input type="number" min="1" value={edit.sort_order} onChange={e=>setEdit({...edit,sort_order:e.target.value})}/></label><label className="check-label"><input type="checkbox" checked={edit.is_active} onChange={e=>setEdit({...edit,is_active:e.target.checked})}/> ACTIVE</label></div><div className="edit-actions"><button type="button" className="outline-btn" onClick={()=>setEdit(null)}>CANCEL</button><button className="small-gold-btn" disabled={saving}>{saving?'SAVING...':'SAVE LINK'}</button></div></form>}
        <div className="admin-list">{links.map(l=><div className="admin-row" key={l.id}><span className="link-number">{String(l.sort_order).padStart(2,'0')}</span><div className="admin-row-info"><b>{l.title}</b><small>{l.url}</small></div><span className={l.is_active?'status-on':'status-off'}>{l.is_active?'ON':'OFF'}</span><button className="mini-icon" onClick={()=>setEdit({...l})}><Pencil size={15}/></button><button className="mini-icon danger" onClick={()=>deleteLink(l.id)}><Trash2 size={15}/></button></div>)}</div>
      </section>:<section className="admin-content"><div className="admin-subhead"><div><h3>Registered users</h3><p>{users.length} accounts in your portal.</p></div></div><div className="admin-list">{users.map(u=><div className="admin-row user-row" key={u.id}><span className="avatar-mini"><UserRound size={16}/></span><div className="admin-row-info"><b>{u.username || 'Member'} {u.role==='admin'&&<Crown size={12} className="gold-icon"/>}</b><small>{u.email || u.id}</small></div><span className={u.is_blocked?'status-off':'status-on'}>{u.is_blocked?'BLOCKED':'ACTIVE'}</span><button className="mini-icon" title="Block / unblock" onClick={()=>toggleBlock(u)}><Ban size={15}/></button><button className="mini-icon danger" title="Delete user" onClick={()=>removeUser(u)}><Trash2 size={15}/></button></div>)}</div><p className="admin-note">Note: delete action Auth account aur profile dono remove karta hai. Admin account ko apne aap delete/block nahi kar sakte.</p></section>}
      <div className="admin-bottom"><button className="outline-btn" onClick={signOut}><LogOut size={15}/> SIGN OUT</button></div>
    </div>
  </div>
}

function Toast({message,type}) { return <div className={`toast ${type}`}><span>{type==='error'?<X size={16}/>:<Check size={16}/>}</span>{message}</div> }
    
