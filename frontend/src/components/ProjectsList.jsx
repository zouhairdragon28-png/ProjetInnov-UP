import { useState, useEffect } from 'react';
import { apiFetch, fmt, statusBadge } from '../constants.js';

/* ── Skeleton Card ── */
function SkeletonProjectCard() {
  return (
    <div className="card space-y-4">
      <div className="flex justify-between items-start">
        <div className="space-y-2 flex-1 mr-4">
          <div className="skeleton h-4 w-3/4" />
          <div className="skeleton h-3 w-1/2" />
        </div>
        <div className="skeleton h-6 w-20 rounded-full" />
      </div>
      <div className="skeleton h-3 w-full" />
      <div className="skeleton h-3 w-4/5" />
      <div className="flex gap-3 pt-1">
        <div className="skeleton h-3 w-20" />
        <div className="skeleton h-3 w-16" />
        <div className="skeleton h-3 w-24" />
      </div>
      <div className="flex gap-2 pt-1">
        <div className="skeleton h-8 w-24 rounded-xl" />
        <div className="skeleton h-8 w-24 rounded-xl" />
      </div>
    </div>
  );
}

/* ── Status badge with pulse dot ── */
function StatusBadge({ status }) {
  const cls = statusBadge(status);
  const isActive = ['Soumis', "En cours d'examen", 'En cours'].includes(status);
  return (
    <span className={`badge ${cls} gap-1.5`}>
      <span className={`w-1.5 h-1.5 rounded-full bg-current inline-block ${isActive ? 'animate-pulse' : 'opacity-50'}`} />
      {status}
    </span>
  );
}

const roleLabel = (r) => ({ admin: 'Admin', commission: 'Commission', enseignant: 'Enseignant', partenaire: 'Partenaire' }[r] || r);
const roleColor = (r) => ({ admin: '#f59e0b', commission: '#8b5cf6', enseignant: '#3b82f6', partenaire: '#14b8a6' }[r] || '#6b7280');

/* ── Project Detail Modal ── */
function ProjectModal({ p, onClose, user, onCloture, onDemarrer, onMettreAJourAvancement }) {
  if (!p) return null;
  const dep = Number(p.depenses_totales || 0);
  const bud = Number(p.budget_alloue    || 0);
  const pct = bud ? Math.min(100, Math.round((dep / bud) * 100)) : 0;

  const canStart          = p.statut === 'Approuvé'  && (user.role === 'admin' || p.porteur_id === user.id);
  const canUpdateProgress = p.statut === 'En cours'  && (user.role === 'admin' || p.porteur_id === user.id);

  const [newAvancement, setNewAvancement] = useState(p.avancement || 0);
  const [savingProgress, setSavingProgress] = useState(false);

  // ── Commentaires ──
  const [comments,   setComments]   = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loadingCom, setLoadingCom] = useState(false);
  const [sendingCom, setSendingCom] = useState(false);

  useEffect(() => { setNewAvancement(p.avancement || 0); }, [p.id, p.avancement]);

  useEffect(() => {
    setLoadingCom(true);
    apiFetch(`/projects/${p.id}/commentaires`)
      .then(setComments)
      .catch(() => setComments([]))
      .finally(() => setLoadingCom(false));
  }, [p.id]);

  const saveProgress = async () => {
    setSavingProgress(true);
    try { await onMettreAJourAvancement(p.id, newAvancement); }
    catch (e) { alert(e.message); }
    setSavingProgress(false);
  };

  const submitComment = async () => {
    if (!newComment.trim()) return;
    setSendingCom(true);
    try {
      await apiFetch(`/projects/${p.id}/commentaires`, { method: 'POST', body: { contenu: newComment } });
      const updated = await apiFetch(`/projects/${p.id}/commentaires`);
      setComments(updated);
      setNewComment('');
    } catch (e) { alert(e.message); }
    setSendingCom(false);
  };

  const deleteComment = async (cid) => {
    if (!window.confirm('Supprimer ce commentaire ?')) return;
    try {
      await apiFetch(`/commentaires/${cid}`, { method: 'DELETE' });
      setComments(prev => prev.filter(c => c.id !== cid));
    } catch (e) { alert(e.message); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div>
            <h3 className="modal-title">{p.titre}</h3>
            <div className="flex items-center gap-2 mt-1">
              <StatusBadge status={p.statut} />
              <span className="text-xs text-gray-400">{p.domaine} · {p.porteur_nom}</span>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Body */}
        <div className="modal-body space-y-5">
          <p className="text-sm text-gray-600 leading-relaxed">{p.resume}</p>

          {/* Info grid */}
          <div className="grid grid-cols-2 gap-3">
            {[
              ['Budget estimé', fmt(p.budget_estime) + ' MAD', 'ti-coin',     'text-amber-600 bg-amber-50'],
              ['Budget alloué', fmt(p.budget_alloue)  + ' MAD', 'ti-wallet',  'text-emerald-600 bg-emerald-50'],
              ['Calendrier',    p.calendrier || '—',             'ti-calendar','text-indigo-600 bg-indigo-50'],
              ['Soumission',    p.date_soumission ? new Date(p.date_soumission).toLocaleDateString('fr-FR') : '—', 'ti-clock', 'text-gray-600 bg-gray-50'],
            ].map(([label, value, icon, cls]) => (
              <div key={label} className="flex items-start gap-3 p-3 rounded-xl bg-gray-50">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${cls}`}>
                  <i className={`ti ${icon} text-sm`} />
                </div>
                <div>
                  <div className="text-xs text-gray-400 font-medium">{label}</div>
                  <div className="text-sm font-bold text-gray-800 mt-0.5">{value}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Avancement display */}
          {(p.avancement > 0 || p.statut === 'En cours' || p.statut === 'Clôturé') && (
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="font-semibold text-gray-600">Avancement du projet</span>
                <span className="font-bold text-indigo-600">{p.avancement}%</span>
              </div>
              <div className="progress" style={{ height: 8 }}>
                <div className="progress-fill bg-gradient-to-r from-indigo-500 to-violet-500" style={{ width: `${p.avancement}%` }} />
              </div>
            </div>
          )}

          {/* Avancement editor */}
          {canUpdateProgress && (
            <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100/50 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-indigo-700 uppercase tracking-wider">Mettre à jour l'avancement</span>
                <span className="font-black text-indigo-600 text-sm">{newAvancement}%</span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range" min="0" max="100" step="5"
                  value={newAvancement}
                  onChange={e => setNewAvancement(Number(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer"
                  style={{ accentColor: '#4f46e5' }}
                />
                <button
                  className="btn btn-primary btn-sm flex-shrink-0"
                  disabled={savingProgress || newAvancement === p.avancement}
                  onClick={saveProgress}
                >
                  {savingProgress ? 'Enregistrement…' : 'Enregistrer'}
                </button>
              </div>
            </div>
          )}

          {/* Budget consumption */}
          {bud > 0 && (
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="font-semibold text-gray-600">Consommation budget</span>
                <span className={`font-bold ${pct > 90 ? 'text-rose-600' : 'text-gray-800'}`}>{pct}%</span>
              </div>
              <div className="progress" style={{ height: 8 }}>
                <div className={`progress-fill ${pct > 90 ? 'bg-rose-500' : pct > 70 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${pct}%` }} />
              </div>
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>Dépensé : {fmt(dep)} MAD</span><span>Alloué : {fmt(bud)} MAD</span>
              </div>
            </div>
          )}

          {/* Note commission */}
          {p.note_finale && (
            <div className={`p-4 rounded-xl ${p.note_finale >= 14 ? 'bg-emerald-50 border border-emerald-100' : p.note_finale >= 10 ? 'bg-amber-50 border border-amber-100' : 'bg-rose-50 border border-rose-100'}`}>
              <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Note Commission</div>
              <div className={`text-3xl font-bold ${p.note_finale >= 14 ? 'text-emerald-600' : p.note_finale >= 10 ? 'text-amber-600' : 'text-rose-600'}`}>
                {p.note_finale}<span className="text-base font-medium text-gray-400">/20</span>
              </div>
              {p.commentaire_commission && (
                <p className="text-xs text-gray-500 mt-2 italic">"{p.commentaire_commission}"</p>
              )}
            </div>
          )}

          {/* ══════════════════════════════════════
              SECTION COMMENTAIRES PAR PROJET
          ══════════════════════════════════════ */}
          <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <i className="ti ti-message-circle" style={{ color: '#6366f1', fontSize: 16 }} />
              <span style={{ fontWeight: 700, fontSize: 13, color: '#1e293b' }}>
                Commentaires ({comments.length})
              </span>
            </div>

            {/* Comment list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 240, overflowY: 'auto', marginBottom: 12, paddingRight: 2 }}>
              {loadingCom ? (
                <div style={{ textAlign: 'center', padding: 20, color: '#94a3b8', fontSize: 12 }}>Chargement…</div>
              ) : comments.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px 0', color: '#94a3b8', fontSize: 12 }}>
                  <i className="ti ti-message-off" style={{ fontSize: 24, display: 'block', marginBottom: 6 }} />
                  Aucun commentaire pour l'instant. Soyez le premier !
                </div>
              ) : comments.map(c => (
                <div key={c.id} style={{
                  background: '#f8fafc', borderRadius: 12, padding: '10px 14px',
                  border: '1px solid #e2e8f0',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                    {/* Avatar */}
                    <div style={{
                      width: 28, height: 28, borderRadius: '50%',
                      background: `${roleColor(c.auteur_role)}20`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 700, color: roleColor(c.auteur_role),
                      flexShrink: 0,
                    }}>
                      {c.auteur_nom?.slice(0, 1).toUpperCase()}
                    </div>
                    <span style={{ fontWeight: 600, fontSize: 12, color: '#1e293b' }}>{c.auteur_nom}</span>
                    <span style={{
                      fontSize: 10, fontWeight: 600,
                      color: roleColor(c.auteur_role),
                      background: `${roleColor(c.auteur_role)}15`,
                      padding: '1px 6px', borderRadius: 99,
                    }}>{roleLabel(c.auteur_role)}</span>
                    <span style={{ marginLeft: 'auto', fontSize: 10, color: '#94a3b8' }}>
                      {new Date(c.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
                      {' '}
                      {new Date(c.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {(c.auteur_id === user.id || user.role === 'admin') && (
                      <button
                        onClick={() => deleteComment(c.id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', padding: '2px 4px', borderRadius: 4 }}
                        title="Supprimer"
                      >
                        <i className="ti ti-trash" style={{ fontSize: 12 }} />
                      </button>
                    )}
                  </div>
                  <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.55, margin: 0 }}>{c.contenu}</p>
                </div>
              ))}
            </div>

            {/* Add comment input */}
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
              <textarea
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitComment(); } }}
                placeholder="Écrire un commentaire… (Entrée pour envoyer, Maj+Entrée pour sauter une ligne)"
                rows={2}
                style={{
                  flex: 1, borderRadius: 10, border: '1.5px solid #e2e8f0',
                  padding: '8px 12px', fontSize: 13, resize: 'vertical',
                  fontFamily: 'inherit', outline: 'none', minHeight: 58,
                  background: '#fff', color: '#1e293b',
                  transition: 'border-color .2s',
                }}
                onFocus={e => (e.target.style.borderColor = '#6366f1')}
                onBlur={e => (e.target.style.borderColor = '#e2e8f0')}
              />
              <button
                className="btn btn-primary btn-sm"
                style={{ flexShrink: 0, height: 38 }}
                onClick={submitComment}
                disabled={sendingCom || !newComment.trim()}
              >
                {sendingCom
                  ? <i className="ti ti-loader-2" style={{ animation: 'spin 1s linear infinite' }} />
                  : <i className="ti ti-send" />}
              </button>
            </div>
          </div>
          {/* ══ FIN COMMENTAIRES ══ */}
        </div>

        {/* Footer */}
        <div className="modal-footer">
          {canStart && (
            <button className="btn btn-success btn-sm" onClick={async () => { await onDemarrer(p.id); }}>
              <i className="ti ti-rocket" /> Démarrer le projet
            </button>
          )}
          {user?.role === 'admin' && p.statut === 'En cours' && (
            <button className="btn btn-success btn-sm" onClick={() => { onCloture(p.id); onClose(); }}>
              <i className="ti ti-check" /> Clôturer
            </button>
          )}
          <button className="btn btn-outline btn-sm" onClick={onClose}>Fermer</button>
        </div>
      </div>
    </div>
  );
}

/* ── Project Card ── */
function ProjectCard({ p, onClick }) {
  return (
    <div className="card card-hover" onClick={onClick}>
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-start gap-3 flex-1 mr-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center flex-shrink-0">
            <i className="ti ti-folder text-indigo-600 text-base" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-bold text-gray-900 leading-snug line-clamp-2">{p.titre}</h4>
            <div className="flex items-center gap-1.5 mt-1">
              <div className="w-4 h-4 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-500">
                {p.porteur_nom?.slice(0, 1)}
              </div>
              <span className="text-xs text-gray-400">{p.porteur_nom}</span>
            </div>
          </div>
        </div>
        <StatusBadge status={p.statut} />
      </div>

      <p className="text-xs text-gray-500 leading-relaxed line-clamp-2 mb-3">{p.resume}</p>

      <div className="flex flex-wrap gap-2 mb-3">
        {p.domaine && (
          <span className="text-xs bg-indigo-50 text-indigo-600 font-semibold px-2 py-0.5 rounded-lg">
            {p.domaine}
          </span>
        )}
        <span className="text-xs bg-gray-50 text-gray-500 font-medium px-2 py-0.5 rounded-lg">
          <i className="ti ti-coin text-amber-500 mr-0.5" />{fmt(p.budget_estime)} MAD
        </span>
        {p.note_finale && (
          <span className={`text-xs font-bold px-2 py-0.5 rounded-lg ${p.note_finale >= 14 ? 'bg-emerald-50 text-emerald-700' : p.note_finale >= 10 ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'}`}>
            <i className="ti ti-star mr-0.5" />{p.note_finale}/20
          </span>
        )}
      </div>

      {p.avancement > 0 && (
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-400">Avancement</span>
            <span className="font-bold text-indigo-600">{p.avancement}%</span>
          </div>
          <div className="progress" style={{ height: 4 }}>
            <div className="progress-fill bg-gradient-to-r from-indigo-400 to-violet-400" style={{ width: `${p.avancement}%` }} />
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════
   PROJECTS LIST — Main Component
══════════════════════════════════════ */
const FILTERS = ['Tous', 'Soumis', 'Approuvé', 'En cours', 'À améliorer', 'Rejeté', 'Clôturé'];

export default function ProjectsList({ projects, user, setPage, cloturerProjet, demarrerProjet, mettreAJourAvancement, fetchAll }) {
  const [filter, setFilter] = useState('Tous');
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState(null);
  const [loading] = useState(false);

  const filtered = projects.filter(p =>
    (filter === 'Tous' || p.statut === filter) &&
    (p.titre?.toLowerCase().includes(search.toLowerCase()) ||
     p.porteur_nom?.toLowerCase().includes(search.toLowerCase()))
  );

  const activeProject = detail ? projects.find(p => p.id === detail.id) : null;

  return (
    <div className="fade-up">
      <div className="page-header">
        <div>
          <div className="page-title">Projets</div>
          <div className="page-sub">{filtered.length} projet(s) · {projects.length} au total</div>
        </div>
        {user.role === 'enseignant' && (
          <button className="btn btn-primary" onClick={() => setPage('submit')}>
            <i className="ti ti-plus" /> Nouveau projet
          </button>
        )}
      </div>

      {/* Filters bar */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-5 flex flex-wrap gap-3 items-center"
           style={{ boxShadow: '0 1px 3px rgba(0,0,0,.05)' }}>
        <div className="relative">
          <i className="ti ti-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            className="form-input pl-9 py-2 text-sm"
            style={{ width: 240 }}
            placeholder="Rechercher…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map(f => (
            <button key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 border
                ${filter === f
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300 hover:text-indigo-600'}`}>
              {f}
            </button>
          ))}
        </div>
        <span className="ml-auto text-xs font-semibold text-gray-400 bg-gray-50 px-3 py-1.5 rounded-lg">
          {filtered.length} résultat(s)
        </span>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[...Array(6)].map((_, i) => <SkeletonProjectCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card empty-state">
          <i className="ti ti-folder-search" />
          <p className="font-medium text-gray-500">Aucun projet trouvé</p>
          <p className="text-xs text-gray-400 mt-1">Modifiez vos filtres ou soumettez un nouveau projet</p>
          {user.role === 'enseignant' && (
            <button className="btn btn-primary btn-sm mt-4" onClick={() => setPage('submit')}>
              <i className="ti ti-plus" /> Soumettre un projet
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered.map(p => (
            <ProjectCard key={p.id} p={p} onClick={() => setDetail(p)} />
          ))}
        </div>
      )}

      {detail && (
        <ProjectModal
          p={activeProject}
          onClose={() => setDetail(null)}
          user={user}
          onCloture={async (id) => { await cloturerProjet(id); fetchAll(); }}
          onDemarrer={async (id) => { await demarrerProjet(id); fetchAll(); }}
          onMettreAJourAvancement={async (id, av) => { await mettreAJourAvancement(id, av); fetchAll(); }}
        />
      )}
    </div>
  );
}
