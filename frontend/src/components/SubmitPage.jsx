import { useState } from 'react';
import { apiFetch, DOMAINES } from '../constants.js';

export default function SubmitPage({ fetchAll, setPage }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError]  = useState('');
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({ titre: '', resume: '', budget_estime: '', calendrier: '', domaine: '', partenaires_potentiels: '' });
  const [file, setFile] = useState(null);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.titre || !form.resume) return setError('Titre et résumé obligatoires.');
    setLoading(true); setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => v && fd.append(k, v));
      if (file) fd.append('fichier', file);
      await apiFetch('/projects', {
        method: 'POST',
        body: fd,
      });
      setSuccess(true);
      await fetchAll();
      setTimeout(() => { setSuccess(false); setPage('projects'); }, 2000);
    } catch (e) { setError(e.message); }
    setLoading(false);
  };

  const steps = [{ num: 1, label: 'Informations' }, { num: 2, label: 'Description' }, { num: 3, label: 'Finalisation' }];

  return (
    <div className="fade-up" style={{ maxWidth: 680 }}>
      <div className="page-header">
        <div><div className="page-title">Soumettre un projet</div><div className="page-sub">Remplissez le formulaire étape par étape</div></div>
      </div>

      {/* Steps */}
      <div className="steps">
        {steps.map((s, i) => (
          <div key={s.num} className="step-item" style={{ flex: i < steps.length - 1 ? 1 : 'none' }}>
            <div className={`step-circle ${step > s.num ? 'done' : step === s.num ? 'current' : 'pending'}`}>{step > s.num ? <i className="ti ti-check" style={{ fontSize: 14 }} /> : s.num}</div>
            <span className={`step-label ${step === s.num ? 'current' : step > s.num ? '' : 'pending'}`}>{s.label}</span>
            {i < steps.length - 1 && <div className={`step-line ${step > s.num ? 'done' : ''}`} />}
          </div>
        ))}
      </div>

      <div className="card">
        {success && <div className="alert alert-success" style={{ marginBottom: 16 }}><i className="ti ti-check-circle" /> Projet soumis avec succès ! Redirection…</div>}
        {error   && <div className="alert alert-danger"  style={{ marginBottom: 16 }}><i className="ti ti-alert-circle" /> {error}</div>}

        <form onSubmit={handleSubmit}>
          {/* STEP 1 */}
          {step === 1 && (
            <div className="fade-up">
              <div className="form-group">
                <label className="form-label">Titre du projet *</label>
                <input className="form-input" value={form.titre} onChange={e => set('titre', e.target.value)} placeholder="Ex: Système IA de détection de plagiat" />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Domaine thématique</label>
                  <select className="form-input form-select" value={form.domaine} onChange={e => set('domaine', e.target.value)}>
                    <option value="">Sélectionner…</option>
                    {DOMAINES.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Calendrier prévisionnel</label>
                  <input className="form-input" value={form.calendrier} onChange={e => set('calendrier', e.target.value)} placeholder="Ex: 12 mois" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Budget estimé (MAD)</label>
                <input className="form-input" type="number" min="0" value={form.budget_estime} onChange={e => set('budget_estime', e.target.value)} placeholder="Ex: 30000" />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="btn btn-primary" onClick={() => { if (!form.titre) return setError('Titre requis'); setError(''); setStep(2); }}>
                  Suivant <i className="ti ti-arrow-right" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="fade-up">
              <div className="form-group">
                <label className="form-label">Résumé du projet *</label>
                <textarea className="form-input" rows={6} value={form.resume} onChange={e => set('resume', e.target.value)} placeholder="Décrivez votre projet : contexte, objectifs, méthodologie, impact attendu…" style={{ resize: 'vertical' }} />
                <span className="form-hint">{form.resume.length} caractères (50 minimum)</span>
              </div>
              <div className="form-group">
                <label className="form-label">Partenaires potentiels</label>
                <input className="form-input" value={form.partenaires_potentiels} onChange={e => set('partenaires_potentiels', e.target.value)} placeholder="Ex: OCP Group, Université Mohammed V…" />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                <button type="button" className="btn btn-outline" onClick={() => { setError(''); setStep(1); }}><i className="ti ti-arrow-left" /> Retour</button>
                <button type="button" className="btn btn-primary" onClick={() => { if (form.resume.length < 20) return setError('Résumé trop court'); setError(''); setStep(3); }}>
                  Suivant <i className="ti ti-arrow-right" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="fade-up">
              {/* Summary */}
              <div style={{ background: 'var(--bg-page)', borderRadius: 8, padding: '14px 16px', marginBottom: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 10 }}>RÉCAPITULATIF</div>
                <div className="grid-2" style={{ gap: 8 }}>
                  {[['Titre', form.titre], ['Domaine', form.domaine || '—'], ['Budget', form.budget_estime ? `${Number(form.budget_estime).toLocaleString()} MAD` : '—'], ['Calendrier', form.calendrier || '—']].map(([k,v]) => (
                    <div key={k}><span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{k} : </span><span style={{ fontSize: 13, fontWeight: 500 }}>{v}</span></div>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Pièce jointe (PDF, DOCX — max 10 Mo)</label>
                <input className="form-input" type="file" accept=".pdf,.docx,.doc" onChange={e => setFile(e.target.files[0])} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                <button type="button" className="btn btn-outline" onClick={() => { setError(''); setStep(2); }}><i className="ti ti-arrow-left" /> Retour</button>
                <button type="submit" className="btn btn-success" disabled={loading}>
                  {loading ? <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> : <><i className="ti ti-send" /> Soumettre le projet</>}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
