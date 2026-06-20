import { useState, useEffect, useCallback } from 'react';
import { apiFetch, getToken, clearToken, CRITERES, STATUTS } from './constants.js';
import { getNavForRole, canAccess, DEFAULT_PAGE } from './rbac.js';
import AuthPage from './components/AuthPage.jsx';
import ProtectedPage from './components/ProtectedPage.jsx';

/* ── Page components ── */
import Dashboard       from './components/Dashboard.jsx';
import ProjectsList    from './components/ProjectsList.jsx';
import SubmitPage      from './components/SubmitPage.jsx';
import EvaluationPage  from './components/EvaluationPage.jsx';
import FinancementPage from './components/FinancementPage.jsx';
import PartenairesPage from './components/PartenairesPage.jsx';
import { NotificationsPage, MessagesPage } from './components/CommunicationPages.jsx';
import AnalyticsPage   from './components/AnalyticsPage.jsx';
import { ProfilPage, AdminPage } from './components/AdminPages.jsx';

export default function App() {
  const [user,        setUser]    = useState(null);
  const [loading,     setLoading] = useState(true);
  const [page,        setPage]    = useState('dashboard');
  const [projects,    setProjects] = useState([]);
  const [notifs,      setNotifs]  = useState([]);
  const [messages,    setMsgs]    = useState([]);
  const [showEval,    setShowEval] = useState(false);
  const [evalProject, setEvalProj] = useState(null);
  const [evaluation,  setEval]    = useState({
    score_innovation: '', score_faisabilite: '', score_impact: '',
    score_budget: '', commentaires: '', budget_propose: '', decision: '',
  });

  /* ── Restore session from token ── */
  useEffect(() => {
    if (!getToken()) { setLoading(false); return; }
    apiFetch('/auth/me')
      .then(u => { setUser(u); })
      .catch(() => { clearToken(); })
      .finally(() => setLoading(false));
  }, []);

  /* ── Fetch all data on login ── */
  const fetchAll = useCallback(async () => {
    try {
      const [p, n, m] = await Promise.all([
        apiFetch('/projects'),
        apiFetch('/notifications'),
        apiFetch('/messages'),
      ]);
      setProjects(p); setNotifs(n); setMsgs(m);
    } catch {}
  }, []);

  useEffect(() => { if (user) fetchAll(); }, [user]);

  /* ── Auth handlers ── */
  const onLogin = (u) => {
    setUser(u);
    // Redirect to role's default page on login
    setPage(DEFAULT_PAGE[u.role] || 'dashboard');
    fetchAll();
  };

  const onLogout = () => {
    clearToken();
    setUser(null);
    setProjects([]); setNotifs([]); setMsgs([]);
    setPage('dashboard');
  };

  /* ── Safe page navigation — blocks unauthorized access ── */
  const navigate = (targetPage) => {
    if (!user) return;
    if (canAccess(user.role, targetPage)) {
      setPage(targetPage);
    } else {
      // Silent redirect: show default page for role
      setPage(DEFAULT_PAGE[user.role] || 'dashboard');
    }
  };

  /* ── Evaluation scoring ── */
  const scoreTotal = () => {
    let t = 0;
    CRITERES.forEach(c => { 
      const v = Number(evaluation[c.key] || 0); 
      t += (v * c.poids) / 100; 
    });
    return Math.round(t * 100) / 100;
  };

  const submitEval = async (decision) => {
    if (decision === STATUTS.REJETE && !evaluation.commentaires) {
      alert('Commentaire obligatoire pour un rejet.'); return;
    }
    try {
      await apiFetch(`/projects/${evalProject.id}/evaluate`, {
        method: 'PUT',
        body: { ...evaluation, decision, note_finale: scoreTotal() },
      });
      await fetchAll();
      setShowEval(false); setEvalProj(null);
      setEval({ score_innovation:'', score_faisabilite:'', score_impact:'', score_budget:'', commentaires:'', budget_propose:'', decision:'' });
    } catch (e) { alert(e.message); }
  };

  const cloturerProjet = async (id) => {
    await apiFetch(`/projects/${id}/cloture`, { method: 'PUT' });
    fetchAll();
  };

  const demarrerProjet = async (id) => {
    await apiFetch(`/projects/${id}/demarrer`, { method: 'PUT' });
    fetchAll();
  };

  const mettreAJourAvancement = async (id, avancement) => {
    await apiFetch(`/projects/${id}/avancement`, { method: 'PUT', body: { avancement } });
    fetchAll();
  };

  /* ── Loading spinner ── */
  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg-page)' }}>
      <div className="spinner" style={{ width:40, height:40 }} />
    </div>
  );

  if (!user) return <AuthPage onLogin={onLogin} />;

  /* ── Computed values ── */
  const unreadN   = notifs.filter(n => !n.lu).length;
  const unreadM   = messages.filter(m => !m.lu).length;
  const stats     = {
    total:       projects.length,
    approuves:   projects.filter(p => ['Approuvé','En cours','Clôturé'].includes(p.statut)).length,
    enAttente:   projects.filter(p => ['Soumis',"En cours d'examen"].includes(p.statut)).length,
    rejetes:     projects.filter(p => p.statut === 'Rejeté').length,
    aAmeliorer:  projects.filter(p => ['À améliorer','En révision'].includes(p.statut)).length,
    budgetTotal: projects.reduce((a,p) => a + Number(p.budget_alloue||0), 0),
  };

  /* ── RBAC: build nav for current role ── */
  const navItems   = getNavForRole(user.role);
  const sharedProps = { projects, setProjects, fetchAll, user, setPage: navigate, notifications: notifs, setNotifs, messages, setMsgs };

  return (
    <div style={{ fontFamily: 'var(--font)' }}>

      {/* ─── TOPBAR ─── */}
      <header className="topbar">
        <div className="topbar-logo" onClick={() => navigate('dashboard')} style={{ cursor:'pointer' }}>
          <div className="topbar-logo-icon"><i className="ti ti-rocket" /></div>
          <span className="topbar-logo-text">ProjetInnov'UP</span>
        </div>
        <div className="topbar-search">
          <i className="ti ti-search" />
          <input placeholder="Rechercher projets, partenaires…" />
        </div>
        <div className="topbar-actions">
          {/* Role badge */}
          <span style={{ fontSize:11, fontWeight:700, padding:'3px 10px', borderRadius:99, background:'var(--primary-light)', color:'var(--primary)', marginRight:4 }}>
            {user.role.toUpperCase()}
          </span>
          <button className="icon-btn" onClick={() => navigate('notifications')} title="Notifications">
            <i className="ti ti-bell" />
            {unreadN > 0 && <span className="badge-dot" />}
          </button>
          <button className="icon-btn" onClick={() => navigate('messages')} title="Messages">
            <i className="ti ti-mail" />
            {unreadM > 0 && <span className="badge-dot" style={{ background:'var(--primary)' }} />}
          </button>
          <button className="icon-btn" onClick={() => navigate('profil')} title={user.nom}
            style={{ width:'auto', borderRadius:20, gap:8, padding:'0 10px' }}>
            <div className="avatar" style={{ width:28, height:28, fontSize:11, background:'var(--primary)', color:'#fff' }}>
              {user.nom?.slice(0,2).toUpperCase()}
            </div>
            <span style={{ fontSize:13, fontWeight:500, color:'var(--text-h)' }}>{user.nom?.split(' ')[0]}</span>
          </button>
          <button className="icon-btn" onClick={onLogout} title="Déconnexion">
            <i className="ti ti-logout" />
          </button>
        </div>
      </header>

      {/* ─── SIDEBAR — generated from RBAC config ─── */}
      <aside className="sidebar">
        {navItems.map((item, i) => {
          if (item.type === 'section') return <div key={i} className="nav-section">{item.label}</div>;
          const badge = item.key === 'notifications' ? unreadN : item.key === 'messages' ? unreadM : 0;
          return (
            <div key={item.key}
              className={`nav-item ${page === item.key ? 'active' : ''}`}
              onClick={() => navigate(item.key)}>
              <i className={`ti ${item.icon}`} />
              <span>{item.label}</span>
              {badge > 0 && <span className="nav-badge">{badge}</span>}
            </div>
          );
        })}
        <div className="sidebar-footer">
          <div>ProjetInnov'UP v1.0</div>
          <div style={{ marginTop:3 }}>{user.role} · {user.departement || 'Université'}</div>
        </div>
      </aside>

      {/* ─── MAIN — every page wrapped in ProtectedPage ─── */}
      <main className="main fade-up">
        <ProtectedPage pageKey={page} role={user.role} onRedirect={setPage}>
          {page === 'dashboard'     && <Dashboard {...sharedProps} stats={stats} tauxAcceptation={(stats.approuves + stats.rejetes + stats.aAmeliorer) ? Math.round(stats.approuves / (stats.approuves + stats.rejetes + stats.aAmeliorer) * 100) : 0} />}
          {page === 'analytics'     && <AnalyticsPage projects={projects} />}
          {page === 'projects'      && <ProjectsList {...sharedProps} cloturerProjet={cloturerProjet} demarrerProjet={demarrerProjet} mettreAJourAvancement={mettreAJourAvancement} setEvalProj={setEvalProj} setShowEval={setShowEval} />}
          {page === 'submit'        && <SubmitPage fetchAll={fetchAll} setPage={navigate} />}
          {page === 'evaluation'    && <EvaluationPage projects={projects} setEvalProj={setEvalProj} setShowEval={setShowEval} showEval={showEval} evalProject={evalProject} evaluation={evaluation} setEval={setEval} scoreTotal={scoreTotal} submitEval={submitEval} />}
          {page === 'financement'   && <FinancementPage projects={projects} fetchAll={fetchAll} />}
          {page === 'partenaires'   && <PartenairesPage setPage={navigate} />}
          {page === 'notifications' && <NotificationsPage notifications={notifs} setNotifs={setNotifs} fetchAll={fetchAll} />}
          {page === 'messages'      && <MessagesPage messages={messages} setMsgs={setMsgs} user={user} fetchAll={fetchAll} />}
          {page === 'profil'        && <ProfilPage user={user} />}
          {page === 'admin'         && <AdminPage fetchAll={fetchAll} />}
        </ProtectedPage>
      </main>

    </div>
  );
}