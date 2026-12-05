import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, NavLink, Navigate, Route, Routes, useLocation } from 'react-router';
import { AuthProvider, useAuth } from './lib/auth';
import { Toaster, Loading } from './ui';
import Login, { NoAccess } from './pages/Login';
import Today from './pages/Today';
import Leads from './pages/Leads';
import LeadDetail from './pages/LeadDetail';
import Clients from './pages/Clients';
import ClientDetail from './pages/ClientDetail';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Money from './pages/Money';
import DocEditor from './pages/DocEditor';
import PrintDoc from './pages/PrintDoc';
import Tasks from './pages/Tasks';
import Settings from './pages/Settings';
import Portal from './pages/Portal';
import './styles.css';

const NAV = [
  { to: '/', label: 'Today', d: 'M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z' },
  { to: '/leads', label: 'Leads', d: 'M4 5h16l-6 7.5V19l-4 2v-8.5z' },
  { to: '/clients', label: 'Clients', d: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 9c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5c1.8.8 3 2.6 3 5' },
  { to: '/projects', label: 'Projects', d: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' },
  { to: '/money', label: 'Money', d: 'M3 7h18v10H3zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM6 10v4M18 10v4' },
  { to: '/tasks', label: 'Tasks', d: 'M4 12.5 8.5 17 20 6' },
  { to: '/settings', label: 'Settings', d: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7.5 7.5 0 0 0-2-1.2L14.5 3h-4l-.4 2.6a7.5 7.5 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7.5 7.5 0 0 0 2 1.2l.4 2.6h4l.4-2.6a7.5 7.5 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z' },
];

function TeamShell() {
  const loc = useLocation();
  if (loc.pathname.startsWith('/print/')) {
    return <Routes><Route path="/print/:kind/:id" element={<PrintDoc />} /></Routes>;
  }
  return (
    <div className="shell">
      <nav className="sidebar" aria-label="Main">
        <div className="brand"><span className="logo">{'</>'}</span> CodeMindset</div>
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'} className="nav-item">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={n.d} /></svg>
            <span>{n.label}</span>
          </NavLink>
        ))}
      </nav>
      <main className="main">
        <Routes>
          <Route path="/" element={<Today />} />
          <Route path="/leads" element={<Leads />} />
          <Route path="/leads/:id" element={<LeadDetail />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/clients/:id" element={<ClientDetail />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
          <Route path="/money" element={<Money />} />
          <Route path="/quotes/:id" element={<DocEditor kind="quote" />} />
          <Route path="/invoices/:id" element={<DocEditor kind="invoice" />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function ClientShell() {
  return (
    <Routes>
      <Route path="/" element={<Portal />} />
      <Route path="/print/:kind/:id" element={<PrintDoc />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function Gate() {
  const { ready, session, member } = useAuth();
  if (!ready) return <div className="splash"><Loading /></div>;
  if (!session) return <Login />;
  if (!member) return <NoAccess />;
  return member.role === 'client' ? <ClientShell /> : <TeamShell />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Gate />
        <Toaster />
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
);
