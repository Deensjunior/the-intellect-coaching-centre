import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { BookOpen, LayoutDashboard, Users, GraduationCap, CreditCard, FileText, Megaphone, LogOut, Menu, X, Home, Settings, ClipboardList } from 'lucide-react'
import { useState } from 'react'
import Logo from './Logo'
import { useAuth } from '../context/AuthContext'

export function PublicShell() {
  return <><header className="public-nav"><Link to="/"><Logo/></Link><nav><Link to="/programmes">Programmes</Link><Link to="/about">About</Link><Link to="/admissions">Admissions</Link><Link to="/contact">Contact</Link></nav><div className="nav-actions"><Link className="btn btn-quiet" to="/login">Sign in</Link><Link className="btn btn-primary" to="/register">Apply now</Link></div></header><Outlet/><footer className="footer"><div><Logo/><p>Learn with purpose. Prepare with confidence.</p></div><div><b>Visit us</b><p>Abayawo area, Ilorin,<br/>Kwara State, Nigeria.</p></div><div><b>Programmes</b><p>JAMB · WAEC · NECO<br/>Post-UTME · Secondary lessons</p></div><div><b>Contact</b><p>Speak with our admissions team<br/>through WhatsApp.</p></div><small>© {new Date().getFullYear()} THE INTELLECT COACHING CENTRE. All rights reserved.</small></footer></>
}
export function AppShell() {
  const { profile, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const nav = useNavigate()
  const role = profile?.role || 'student'
  const links = [
    {to:'/app', label:'Overview', icon:LayoutDashboard, roles:['student','teacher','admin']},
    {to:'/app/students', label:'Students', icon:Users, roles:['admin','teacher']},
    {to:'/app/programmes', label:'Programmes', icon:BookOpen, roles:['admin','teacher','student']},
    {to:'/app/materials', label:'Learning materials', icon:FileText, roles:['admin','teacher','student']},
    {to:'/app/results', label:'Results', icon:ClipboardList, roles:['admin','teacher','student']},
    {to:'/app/payments', label:'Payments', icon:CreditCard, roles:['admin','student']},
    {to:'/app/announcements', label:'Announcements', icon:Megaphone, roles:['admin','teacher','student']},
    {to:'/app/settings', label:'Settings', icon:Settings, roles:['admin','student','teacher']}
  ].filter(x => x.roles.includes(role))
  async function logout(){ await signOut(); nav('/') }
  return <div className="app-layout">
    <aside className={`sidebar ${open?'sidebar-open':''}`}><Link to="/"><Logo/></Link><div className="side-label">WORKSPACE</div>{links.map(x=><NavLink key={x.to} end={x.to==='/app'} to={x.to} onClick={()=>setOpen(false)} className={({isActive})=>`side-link ${isActive?'active':''}`}><x.icon size={18}/>{x.label}</NavLink>)}<div className="sidebar-bottom"><div className="user-chip"><div className="avatar">{profile?.full_name?.[0]||'U'}</div><span><b>{profile?.full_name||'Account'}</b><small>{role}</small></span></div><button className="side-link" onClick={logout}><LogOut size={18}/> Sign out</button></div></aside>
    <main className="app-main"><header className="app-top"><button className="mobile-menu" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button><span className="crumb">THE INTELLECT <span>/</span> WORKSPACE</span><div className="top-right"><span className="status-dot"/> Account active <div className="avatar">{profile?.full_name?.[0]||'U'}</div></div></header><div className="app-content"><Outlet/></div></main>
  </div>
}