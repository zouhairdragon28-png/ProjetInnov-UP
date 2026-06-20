import { useState } from 'react';

/* ── Skeleton loader component ── */
function Skeleton({ className = '', h = 'h-4', w = 'w-full' }) {
  return <div className={`skeleton ${h} ${w} ${className}`} />;
}

function SkeletonCard() {
  return (
    <div className="card space-y-3">
      <div className="flex justify-between items-start">
        <Skeleton h="h-4" w="w-2/3" />
        <Skeleton h="h-5" w="w-16" className="rounded-full" />
      </div>
      <Skeleton h="h-3" w="w-full" />
      <Skeleton h="h-3" w="w-4/5" />
      <div className="flex gap-3 pt-1">
        <Skeleton h="h-3" w="w-20" />
        <Skeleton h="h-3" w="w-24" />
      </div>
    </div>
  );
}

/* ── KPI Card ── */
function KpiCard({ label, value, sub, icon, gradient, loading }) {
  if (loading) return (
    <div className="kpi-card space-y-3">
      <div className="flex justify-between"><Skeleton h="h-3" w="w-24" /><Skeleton h="h-8" w="w-8" className="rounded-xl" /></div>
      <Skeleton h="h-8" w="w-20" />
      <Skeleton h="h-3" w="w-32" />
    </div>
  );
  return (
    <div className="kpi-card group cursor-default bg-mesh">
      <div className="flex items-start justify-between mb-3">
        <span className="kpi-label">{label}</span>
        <div className={`kpi-icon bg-gradient-to-br ${gradient} text-white shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
          <i className={`ti ${icon} text-sm`} />
        </div>
      </div>
      <div className="kpi-value text-gradient">{value}</div>
      {sub && <div className="kpi-sub">{sub}</div>}
      {/* Colored accent line */}
      <div className={`h-1 rounded-full mt-3 bg-gradient-to-r ${gradient} opacity-60 group-hover:opacity-100 transition-opacity duration-300`} />
    </div>
  );
}

/* ── Status badge with animated dot ── */
import { statusBadge } from '../constants.js';

function StatusBadge({ status }) {
  const cls = statusBadge(status);
  const isActive = ['Soumis', "En cours d'examen", 'En cours'].includes(status);
  return (
    <span className={`badge ${cls} gap-1.5`}>
      {isActive
        ? <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse inline-block" />
        : <span className="w-1.5 h-1.5 rounded-full bg-current opacity-50 inline-block" />
      }
      {status}
    </span>
  );
}

/* ── Notification item ── */
function NotifItem({ n }) {
  const colors = { success: 'text-emerald-600 bg-emerald-50', warning: 'text-amber-600 bg-amber-50', error: 'text-rose-600 bg-rose-50', info: 'text-indigo-600 bg-indigo-50' };
  const icons  = { success: 'ti-check-circle', warning: 'ti-alert-triangle', error: 'ti-x-circle', info: 'ti-info-circle' };
  const cls    = colors[n.type] || colors.info;
  const icon   = icons[n.type]  || icons.info;
  return (
    <div className={`flex gap-3 p-3 rounded-xl transition-all ${n.lu ? 'opacity-60' : 'bg-indigo-50/40'}`}>
      <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${cls}`}>
        <i className={`ti ${icon} text-sm`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-gray-800 leading-relaxed">{n.message}</p>
        <p className="text-xs text-gray-400 mt-0.5">{new Date(n.created_at).toLocaleString('fr-FR')}</p>
      </div>
      {!n.lu && <div className="w-2 h-2 rounded-full bg-indigo-500 flex-shrink-0 mt-1" />}
    </div>
  );
}

/* ── Project mini-card ── */
function ProjectMiniCard({ p, onClick }) {
  const pct = p.avancement || 0;
  return (
    <div onClick={onClick}
      className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-all duration-200 cursor-pointer group">
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center flex-shrink-0 group-hover:from-indigo-200 group-hover:to-violet-200 transition-all">
        <i className="ti ti-folder text-indigo-600 text-base" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-gray-800 truncate">{p.titre}</div>
        <div className="text-xs text-gray-400 mt-0.5">{p.porteur_nom} · {p.domaine || '—'}</div>
        {pct > 0 && (
          <div className="progress mt-2" style={{ height: 3 }}>
            <div className="progress-fill bg-indigo-500" style={{ width: `${pct}%` }} />
          </div>
        )}
      </div>
      <StatusBadge status={p.statut} />
    </div>
  );
}

/* ══════════════════════════════════════
   DASHBOARD — Main Component
══════════════════════════════════════ */
export default function Dashboard({ projects, stats, tauxAcceptation, setPage, user, notifications }) {
  const [loading] = useState(false); // Set to true to preview skeleton
  const recent  = projects.slice(0, 5);
  const unread  = notifications.filter(n => !n.lu).slice(0, 5);

  const kpis = [
    { label: 'Projets totaux',     value: stats.total,                    sub: `${stats.enAttente} en attente`,  icon: 'ti-folder-filled', gradient: 'from-indigo-500 via-violet-500 to-purple-600' },
    { label: "Taux d'acceptation", value: `${tauxAcceptation}%`,           sub: `${stats.approuves} approuvés`,   icon: 'ti-chart-pie',     gradient: 'from-emerald-400 via-teal-500 to-cyan-600' },
    { label: 'Budget alloué',      value: `${(stats.budgetTotal/1000).toFixed(0)}k`, sub: 'MAD total engagé',    icon: 'ti-coin',          gradient: 'from-amber-400 via-orange-500 to-rose-500' },
    { label: 'Projets rejetés',    value: stats.rejetes,                  sub: 'Cette période',              icon: 'ti-x',             gradient: 'from-rose-400 via-pink-500 to-fuchsia-600' },
  ];

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Bonjour';
    if (h < 18) return 'Bon après-midi';
    return 'Bonsoir';
  };

  return (
    <div className="fade-up">
      {/* ── Hero header ── */}
      <div className="relative bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-700 rounded-2xl p-6 mb-6 overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ background: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23fff' fill-opacity='1'%3E%3Ccircle cx='7' cy='7' r='1'/%3E%3Ccircle cx='27' cy='7' r='1'/%3E%3Ccircle cx='47' cy='7' r='1'/%3E%3C/g%3E%3C/svg%3E\")" }} />
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <div className="text-indigo-200 text-sm font-medium mb-1">
              {new Date().toLocaleDateString('fr-FR', { weekday:'long', day:'numeric', month:'long' })}
            </div>
            <h1 className="text-2xl font-bold text-white">
              {greeting()}, {user.nom?.split(' ')[0]} 👋
            </h1>
            <p className="text-indigo-200 text-sm mt-1">
              {stats.enAttente > 0
                ? `${stats.enAttente} projet(s) en attente de traitement`
                : 'Tous les projets sont à jour ✓'}
            </p>
          </div>
          <div className="flex gap-3">
            {user.role === 'enseignant' && (
              <button className="btn bg-white text-indigo-700 hover:bg-indigo-50 font-semibold shadow-lg hover:-translate-y-0.5" onClick={() => setPage('submit')}>
                <i className="ti ti-plus" /> Nouveau projet
              </button>
            )}
            {['admin','commission'].includes(user.role) && (
              <button className="btn bg-white text-indigo-700 hover:bg-indigo-50 font-semibold shadow-lg" onClick={() => setPage('analytics')}>
                <i className="ti ti-chart-bar" /> Analytics
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── KPI Cards ── */}
      <div className="kpi-grid">
        {kpis.map(k => <KpiCard key={k.label} loading={loading} {...k} />)}
      </div>

      {/* ── Content grid ── */}
      <div className="grid-2 gap-6" style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24 }}>
        {/* Recent projects */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Projets récents</h3>
              <p className="text-xs text-gray-400 mt-0.5">{recent.length} projet(s) affichés</p>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => setPage('projects')}>
              Voir tout <i className="ti ti-arrow-right text-xs" />
            </button>
          </div>

          {loading ? (
            <div className="space-y-2">{[...Array(4)].map((_,i) => <SkeletonCard key={i} />)}</div>
          ) : recent.length === 0 ? (
            <div className="empty-state py-10">
              <i className="ti ti-folder-off" />
              <p>Aucun projet pour le moment.</p>
              {user.role === 'enseignant' && (
                <button className="btn btn-primary btn-sm mt-4" onClick={() => setPage('submit')}>
                  <i className="ti ti-plus" /> Soumettre un projet
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-1">
              {recent.map(p => <ProjectMiniCard key={p.id} p={p} onClick={() => setPage('projects')} />)}
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Cycle de vie */}
          <div className="card">
            <h3 className="text-sm font-bold text-gray-900 mb-4">Cycle de vie</h3>
            {[
              { label: 'En attente',   value: stats.enAttente,   color: 'bg-amber-500',   pct: stats.total ? (stats.enAttente/stats.total)*100 : 0 },
              { label: 'Approuvés',    value: stats.approuves,   color: 'bg-emerald-500',  pct: stats.total ? (stats.approuves/stats.total)*100 : 0 },
              { label: 'À améliorer',  value: stats.aAmeliorer,  color: 'bg-purple-500',   pct: stats.total ? (stats.aAmeliorer/stats.total)*100 : 0 },
              { label: 'Rejetés',      value: stats.rejetes,     color: 'bg-rose-500',     pct: stats.total ? (stats.rejetes/stats.total)*100 : 0 },
            ].map(item => (
              <div key={item.label} className="mb-3">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-medium text-gray-600">{item.label}</span>
                  <span className="font-bold text-gray-800">{item.value}</span>
                </div>
                <div className="progress">
                  <div className={`progress-fill ${item.color}`} style={{ width: `${item.pct}%` }} />
                </div>
              </div>
            ))}
          </div>

          {/* Notifications */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-gray-900">Notifications</h3>
              {unread.length > 0 && (
                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                  {unread.length} nouvelles
                </span>
              )}
            </div>
            {notifications.length === 0 ? (
              <div className="text-center py-6 text-gray-400 text-xs">
                <i className="ti ti-bell-off text-2xl block mb-2 text-gray-200" />
                Aucune notification
              </div>
            ) : (
              <div className="space-y-1.5">
                {notifications.slice(0,4).map(n => <NotifItem key={n.id} n={n} />)}
              </div>
            )}
            <button className="btn btn-ghost btn-sm w-full mt-3" onClick={() => setPage('notifications')}>
              Voir toutes les notifications
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
