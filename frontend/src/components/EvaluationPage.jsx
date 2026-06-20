import { CRITERES, STATUTS, statusBadge, fmt, UPLOAD_URL } from '../constants.js';

/* ═══════════════════════════════════════════════
   SPLIT-VIEW EVALUATION MODAL
═══════════════════════════════════════════════ */
function EvalModal({ projet, evaluation, setEval, scoreTotal, submitEval, onClose }) {
  const score = scoreTotal();
  const scoreGrade =
    score >= 16 ? { label: 'Excellent', color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' } :
    score >= 14 ? { label: 'Bien',      color: 'text-teal-600',    bg: 'bg-teal-50 border-teal-200'       } :
    score >= 10 ? { label: 'Passable',  color: 'text-amber-600',   bg: 'bg-amber-50 border-amber-200'     } :
                  { label: 'Insuffisant', color: 'text-rose-600',  bg: 'bg-rose-50 border-rose-200'       };

  const pdfUrl = projet.fichier_chemin
    ? `${UPLOAD_URL}/${projet.fichier_chemin}`
    : null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        onClick={e => e.stopPropagation()}
        className="bg-white rounded-2xl w-full shadow-2xl animate-fade-up"
        style={{ maxWidth: '1000px', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
      >
        {/* ── Header ── */}
        <div className="flex items-start justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-7 h-7 rounded-lg bg-indigo-100 flex items-center justify-center">
                <i className="ti ti-clipboard-check text-indigo-600 text-sm" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Évaluation du projet</h3>
            </div>
            <p className="text-xs text-gray-400 ml-9">
              Lisez attentivement le projet avant de noter chaque critère.
            </p>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* ── Split Body ── */}
        <div className="flex-1 overflow-hidden" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>

          {/* ══ LEFT — Project Details ══ */}
          <div className="border-r border-gray-100 overflow-y-auto p-6 space-y-5">
            {/* Title & badges */}
            <div>
              <h2 className="text-lg font-bold text-gray-900 leading-snug mb-2">{projet.titre}</h2>
              <div className="flex flex-wrap gap-2">
                <span className={`badge ${statusBadge(projet.statut)} gap-1`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-current inline-block animate-pulse" />
                  {projet.statut}
                </span>
                {projet.domaine && (
                  <span className="badge badge-blue">
                    <i className="ti ti-tag text-xs" /> {projet.domaine}
                  </span>
                )}
              </div>
            </div>

            {/* Porteur */}
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                {projet.porteur_nom?.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-800">{projet.porteur_nom}</div>
                <div className="text-xs text-gray-400">Porteur du projet</div>
              </div>
            </div>

            {/* Résumé */}
            <div>
              <div className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Résumé / Description</div>
              <div className="text-sm text-gray-700 leading-relaxed bg-gray-50 rounded-xl p-3 border border-gray-100 whitespace-pre-wrap break-words">
                {projet.resume || <span className="text-gray-400 italic">Aucune description fournie.</span>}
              </div>
            </div>

            {/* Key info grid */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Budget demandé', value: `${fmt(projet.budget_estime)} MAD`, icon: 'ti-coin', color: 'text-amber-600 bg-amber-50' },
                { label: 'Calendrier',     value: projet.calendrier || '—',            icon: 'ti-calendar', color: 'text-indigo-600 bg-indigo-50' },
              ].map(({ label, value, icon, color }) => (
                <div key={label} className="flex items-start gap-2.5 p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${color}`}>
                    <i className={`ti ${icon} text-xs`} />
                  </div>
                  <div>
                    <div className="text-xs text-gray-400">{label}</div>
                    <div className="text-sm font-bold text-gray-800 mt-0.5">{value}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Partenaires potentiels */}
            {projet.partenaires_potentiels && (
              <div>
                <div className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">Partenaires potentiels</div>
                <p className="text-sm text-gray-600 bg-gray-50 rounded-xl p-3 border border-gray-100">
                  {projet.partenaires_potentiels}
                </p>
              </div>
            )}

            {/* PDF Document */}
            <div>
              <div className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Document joint</div>
              {pdfUrl ? (
                <div className="space-y-2">
                  <a href={pdfUrl} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3.5 rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50 hover:bg-indigo-100 hover:border-indigo-400 transition-all group">
                    <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center flex-shrink-0">
                      <i className="ti ti-file-type-pdf text-rose-600 text-lg" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-indigo-700 group-hover:text-indigo-900 truncate">
                        {projet.fichier_chemin}
                      </div>
                      <div className="text-xs text-indigo-400 mt-0.5">Cliquez pour ouvrir dans un nouvel onglet</div>
                    </div>
                    <i className="ti ti-external-link text-indigo-400 group-hover:text-indigo-700 transition-colors" />
                  </a>
                  <a href={pdfUrl} download
                    className="btn btn-outline btn-sm w-full justify-center">
                    <i className="ti ti-download" /> Télécharger le document
                  </a>
                </div>
              ) : (
                <div className="flex items-center gap-3 p-3.5 rounded-xl border border-dashed border-gray-200 bg-gray-50 text-gray-400">
                  <i className="ti ti-paperclip text-xl" />
                  <div>
                    <div className="text-sm font-medium">Aucun fichier joint</div>
                    <div className="text-xs">Le porteur n'a pas soumis de document.</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ══ RIGHT — Grille d'évaluation ══ */}
          <div className="overflow-y-auto p-6 space-y-5">

            {/* Section label */}
            <div className="flex items-center gap-2 mb-1">
              <div className="w-7 h-7 rounded-lg bg-violet-100 flex items-center justify-center">
                <i className="ti ti-chart-bar text-violet-600 text-sm" />
              </div>
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">Grille d'évaluation pondérée</span>
            </div>

            {/* Criteria sliders */}
            <div className="space-y-4">
              {CRITERES.map(c => {
                const val = Number(evaluation[c.key] || 0);
                const pts = ((val * c.poids) / 100).toFixed(1);
                const pct = (val / 20) * 100;
                return (
                  <div key={c.key} className="bg-gray-50 rounded-xl p-4 border border-gray-100 hover:border-indigo-200 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <span className="text-sm font-semibold text-gray-800">{c.label}</span>
                        <span className="ml-2 text-xs text-gray-400 bg-gray-200 rounded-full px-2 py-0.5">Poids : {c.poids}%</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                          +{pts} pts
                        </span>
                        <input
                          type="number" min="0" max="20" step="0.5"
                          value={evaluation[c.key] || ''}
                          onChange={e => setEval(ev => ({ ...ev, [c.key]: e.target.value }))}
                          className="form-input text-center font-bold text-sm"
                          style={{ width: 70, padding: '4px 8px' }}
                          placeholder="/ 20"
                        />
                      </div>
                    </div>
                    {/* Custom styled slider */}
                    <div className="relative">
                      <input
                        type="range" min="0" max="20" step="0.5"
                        value={evaluation[c.key] || 0}
                        onChange={e => setEval(ev => ({ ...ev, [c.key]: e.target.value }))}
                        className="w-full h-2 rounded-full appearance-none cursor-pointer"
                        style={{ accentColor: '#4f46e5' }}
                      />
                      <div className="flex justify-between text-xs text-gray-300 mt-1">
                        <span>0</span><span>5</span><span>10</span><span>15</span><span>20</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Score display */}
            <div className={`rounded-xl p-4 border-2 ${scoreGrade.bg} transition-all`}>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Score final pondéré</div>
                  <div className={`text-xs font-semibold ${scoreGrade.color}`}>{scoreGrade.label}</div>
                </div>
                <div className={`text-4xl font-black ${scoreGrade.color}`}>
                  {score.toFixed(2)}
                  <span className="text-lg font-semibold text-gray-400">/20</span>
                </div>
              </div>
              {/* Mini progress bar */}
              <div className="progress mt-3" style={{ height: 6 }}>
                <div
                  className={`progress-fill transition-all duration-500 ${score >= 14 ? 'bg-emerald-500' : score >= 10 ? 'bg-amber-500' : 'bg-rose-500'}`}
                  style={{ width: `${(score / 20) * 100}%` }}
                />
              </div>
            </div>

            {/* Budget proposé */}
            <div className="form-group mb-0">
              <label className="form-label flex items-center gap-1.5">
                <i className="ti ti-wallet text-amber-500" /> Budget proposé (MAD)
                <span className="text-xs text-gray-400 font-normal">— Si approuvé</span>
              </label>
              <input
                className="form-input"
                type="number"
                value={evaluation.budget_propose}
                onChange={e => setEval(ev => ({ ...ev, budget_propose: e.target.value }))}
                placeholder="Ex : 50 000 MAD"
              />
            </div>

            {/* Commentaires */}
            <div className="form-group mb-0">
              <label className="form-label flex items-center gap-1.5">
                <i className="ti ti-message text-indigo-500" /> Commentaires & Justification
              </label>
              <textarea
                className="form-input"
                rows={4}
                value={evaluation.commentaires}
                onChange={e => setEval(ev => ({ ...ev, commentaires: e.target.value }))}
                placeholder="Décrivez les points forts, les lacunes, et justifiez votre décision…"
                style={{ resize: 'vertical' }}
              />
            </div>
          </div>
        </div>

        {/* ── Footer with decision buttons ── */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl flex-shrink-0">
          <div className="text-xs text-gray-400 flex items-center gap-1.5">
            <i className="ti ti-info-circle" />
            Note ≥ 14 → Approuver · 10–13.9 → À améliorer · &lt; 10 → Rejeter
          </div>
          <div className="flex gap-2">
            <button className="btn btn-outline btn-sm" onClick={onClose}>Annuler</button>
            <button className="btn btn-purple btn-sm" onClick={() => submitEval('À améliorer')}>
              <i className="ti ti-refresh" /> À améliorer
            </button>
            <button className="btn btn-danger btn-sm" onClick={() => submitEval('Rejeté')}>
              <i className="ti ti-x" /> Rejeter
            </button>
            <button className="btn btn-success btn-sm" onClick={() => submitEval('Approuvé')}>
              <i className="ti ti-check" /> Approuver
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   EVALUATION PAGE — Main Component
═══════════════════════════════════════════════ */
export default function EvaluationPage({
  projects, setEvalProj, setShowEval, showEval,
  evalProject, evaluation, setEval, scoreTotal, submitEval,
}) {
  const pending = projects.filter(p => ['Soumis', "En cours d'examen"].includes(p.statut));
  const done    = projects.filter(p => ['Approuvé', 'Rejeté', 'À améliorer', 'Clôturé'].includes(p.statut));

  return (
    <div className="fade-up">
      {/* Header */}
      <div className="page-header">
        <div>
          <div className="page-title">Évaluation des projets</div>
          <div className="page-sub">{pending.length} en attente · {done.length} évalués</div>
        </div>
      </div>

      {/* Info banner */}
      {pending.length > 0 && (
        <div className="alert alert-info mb-5">
          <i className="ti ti-info-circle flex-shrink-0 text-base" />
          <span>
            <strong>{pending.length}</strong> projet(s) en attente · Délai recommandé : <strong>5 jours ouvrés</strong> ·
            Utilisez la <strong>vue scindée</strong> pour lire et noter simultanément.
          </span>
        </div>
      )}

      {/* ── Pending projects ── */}
      <div className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">
        En attente d'évaluation ({pending.length})
      </div>

      {pending.length === 0 ? (
        <div className="card empty-state">
          <i className="ti ti-check-circle" />
          <p className="font-medium text-gray-500">Tous les projets ont été traités.</p>
          <p className="text-xs text-gray-400 mt-1">Aucun projet en attente pour le moment.</p>
        </div>
      ) : (
        <div className="space-y-3 mb-8">
          {pending.map(p => (
            <div key={p.id}
              className="card card-hover flex items-start justify-between gap-4 group">
              <div className="flex items-start gap-4 flex-1 min-w-0">
                {/* Avatar icon */}
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center flex-shrink-0 group-hover:from-indigo-200 group-hover:to-violet-200 transition-all">
                  <i className="ti ti-folder text-indigo-600 text-base" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-gray-900 mb-1 truncate">{p.titre}</div>
                  <div className="flex flex-wrap gap-2 text-xs text-gray-400">
                    <span><i className="ti ti-user mr-1" />{p.porteur_nom}</span>
                    {p.domaine && <span><i className="ti ti-tag mr-1" />{p.domaine}</span>}
                    <span><i className="ti ti-coin mr-1" />{fmt(p.budget_estime)} MAD</span>
                    {p.calendrier && <span><i className="ti ti-calendar mr-1" />{p.calendrier}</span>}
                  </div>
                  <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">{p.resume}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className={`badge ${statusBadge(p.statut)} gap-1`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-current inline-block animate-pulse" />
                  {p.statut}
                </span>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => { setEvalProj(p); setShowEval(true); }}>
                  <i className="ti ti-clipboard-check" /> Évaluer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Evaluated projects ── */}
      {done.length > 0 && (
        <>
          <div className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">
            Déjà évalués ({done.length})
          </div>
          <div className="space-y-2">
            {done.map(p => (
              <div key={p.id} className="card flex items-center justify-between gap-4 opacity-80 hover:opacity-100 transition-opacity">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-gray-800 truncate">{p.titre}</div>
                  <div className="flex gap-3 text-xs text-gray-400 mt-1">
                    <span>Note : <strong className={`${p.note_finale >= 14 ? 'text-emerald-600' : p.note_finale >= 10 ? 'text-amber-600' : 'text-rose-600'}`}>{p.note_finale || '—'}/20</strong></span>
                    <span>Budget alloué : <strong className="text-gray-700">{fmt(p.budget_alloue)} MAD</strong></span>
                  </div>
                </div>
                <span className={`badge ${statusBadge(p.statut)}`}>{p.statut}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ── Split-view evaluation modal ── */}
      {showEval && evalProject && (
        <EvalModal
          projet={evalProject}
          evaluation={evaluation}
          setEval={setEval}
          scoreTotal={scoreTotal}
          submitEval={submitEval}
          onClose={() => { setShowEval(false); setEvalProj(null); }}
        />
      )}
    </div>
  );
}
