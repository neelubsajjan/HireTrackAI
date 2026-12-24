import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Activity, Bell, BriefcaseBusiness, ChevronDown, CircleHelp, LayoutDashboard, LogOut, Menu, Sparkles, UserRound, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { initials } from '../utils/format.js';

const navItems = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/applications', label: 'Applications', icon: BriefcaseBusiness },
  { to: '/analyzer', label: 'AI job analyzer', icon: Sparkles },
  { to: '/interview-prep', label: 'Interview prep', icon: Activity }
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState(false);
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return <div className="app-shell">
    {open && <button className="sidebar-scrim" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Activity size={20} /></div><span>hiretrack<span className="brand-ai">.ai</span></span><button className="icon-button mobile-close" onClick={() => setOpen(false)} aria-label="Close menu"><X size={19} /></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="side-nav">{navItems.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}><Icon size={18} /><span>{label}</span>{label === 'AI job analyzer' && <span className="nav-new">AI</span>}</NavLink>)}</nav>
      <div className="sidebar-bottom">
        <div className="help-card"><span className="help-icon"><CircleHelp size={17} /></span><strong>Make your next move</strong><p>Keep your goals close and your progress in view.</p></div>
        <button className="profile-link" onClick={() => { navigate('/profile'); setOpen(false); }}><span className="avatar">{initials(user?.name)}</span><span className="profile-info"><strong>{user?.name}</strong><small>{user?.email}</small></span><ChevronDown size={16} /></button>
        <button className="sidebar-logout" onClick={handleLogout}><LogOut size={17} /> Sign out</button>
      </div>
    </aside>
    <div className="main-column">
      <header className="topbar"><button className="icon-button mobile-menu" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={21} /></button><div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>Career overview</strong></div><div className="topbar-actions"><div className="notification-wrap"><button className="icon-button notification-button" aria-label="Notifications" onClick={() => setNotice(!notice)}><Bell size={19} /><i /></button>{notice && <div className="notification-popover"><strong>You’re all caught up</strong><p>Upcoming interviews appear here when you add a date to an application.</p><button onClick={() => { navigate('/applications'); setNotice(false); }}>View applications</button></div>}</div><button className="top-user" onClick={() => navigate('/profile')}><span className="avatar avatar-small">{initials(user?.name)}</span><span>{user?.name?.split(' ')[0]}</span></button><button className="icon-button logout-button" title="Sign out" onClick={handleLogout}><LogOut size={18} /></button></div></header>
      <main className="page-content"><Outlet /></main>
      <footer className="app-footer"><span>© {new Date().getFullYear()} HireTrack AI</span><span>Your career, in focus.</span></footer>
    </div>
  </div>;
}
