import { useState } from 'react';
import { apiFetch, setToken, DEPARTEMENTS } from '../constants.js';

export default function AuthPage({ onLogin }) {
  const [mode,    setMode]    = useState('login');
  const [step,    setStep]    = useState(1);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [showPw,  setShowPw]  = useState(false);
  const [showPw2, setShowPw2] = useState(false);
  const [form,    setForm]    = useState({
    nom: '', email: '', password: '', confirmPassword: '',
    titre: '', departement: '',
  });

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setError(''); };

  // Real-time match indicator
  const pwMatch = form.password && form.confirmPassword
    ? form.password.trim() === form.confirmPassword.trim()
    : null;

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return setError('Email et mot de passe requis.');
    setLoading(true); setError('');
    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: { email: form.email.trim(), password: form.password },
      });
      setToken(data.token);
      onLogin(data.user);
    } catch (e) { setError(e.message); }
    setLoading(false);
  };

  const handleStep1 = (e) => {
    e.preventDefault();
    if (!form.nom.trim())                 return setError('Nom complet requis.');
    if (!form.email.trim().includes('@')) return setError('Email invalide.');
    if (form.password.length < 6)         return setError('Mot de passe : 6 caractères minimum.');
    if (!form.confirmPassword)            return setError('Veuillez confirmer votre mot de passe.');
    if (form.password.trim() !== form.confirmPassword.trim())
      return setError('Les mots de passe ne correspondent pas. Vérifiez chaque champ.');
    setError(''); setStep(2);
  };

  const handleStep2 = async (e) => {
    e.preventDefault();
    if (!form.titre.trim()) return setError('Titre / poste requis.');
    setLoading(true); setError('');
    try {
      const data = await apiFetch('/auth/register', {
        method: 'POST',
        body: { nom: form.nom.trim(), email: form.email.trim(), password: form.password, titre: form.titre.trim(), departement: form.departement },
      });
      setToken(data.token);
      onLogin(data.user);
    } catch (e) { setError(e.message); setStep(1); }
    setLoading(false);
  };

  const switchMode = (m) => {
    setMode(m); setStep(1); setError('');
    setForm({ nom:'', email:'', password:'', confirmPassword:'', titre:'', departement:'' });
    setShowPw(false); setShowPw2(false);
  };

  const eyeStyle = {
    background:'none', border:'none', cursor:'pointer',
    position:'absolute', right:10, top:'50%', transform:'translateY(-50%)',
    color:'var(--text-muted)', fontSize:16, padding:4,
  };

  return (
    <div className="auth-page">
      {/* LEFT brand panel */}
      <div className="auth-left">
        <div style={{ marginBottom:40 }}>
          <div style={{ width:48, height:48, borderRadius:12, background:'rgba(255,255,255,.2)', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:20 }}>
            <i className="ti ti-rocket" style={{ fontSize:26, color:'#fff' }} />
          </div>
          <h1>ProjetInnov'UP</h1>
          <p>La plateforme universitaire pour soumettre, évaluer et piloter vos projets innovants.</p>
        </div>
        {[
          { icon:'ti-send',            text:'Soumission de projets en ligne' },
          { icon:'ti-clipboard-check', text:'Évaluation par grille pondérée' },
          { icon:'ti-coin',            text:'Suivi budgétaire en temps réel' },
          { icon:'ti-users',           text:'Annuaire de partenaires' },
          { icon:'ti-chart-bar',       text:'Tableaux de bord analytiques' },
        ].map(f => (
          <div key={f.icon} className="auth-feature">
            <i className={`ti ${f.icon}`} /><span>{f.text}</span>
          </div>
        ))}
      </div>

      {/* RIGHT form */}
      <div className="auth-right">
        <div className="auth-box fade-up">
          {/* Mode tabs */}
          <div style={{ display:'flex', marginBottom:28, borderBottom:'2px solid var(--border)' }}>
            {[['login','Connexion'],['register','Créer un compte']].map(([k,l]) => (
              <button key={k} type="button" onClick={() => switchMode(k)}
                style={{ flex:1, padding:'10px 0', border:'none', background:'none', cursor:'pointer', fontSize:14, fontWeight:600, borderBottom: mode===k ? '2px solid var(--primary)' : '2px solid transparent', marginBottom:-2, color: mode===k ? 'var(--primary)' : 'var(--text-muted)', transition:'all .15s' }}>
                {l}
              </button>
            ))}
          </div>

          {/* LOGIN form */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} noValidate>
              <h2 style={{ marginBottom:4 }}>Bon retour !</h2>
              <p style={{ fontSize:13, color:'var(--text-muted)', marginBottom:20 }}>Connectez-vous à votre espace</p>

              <div className="form-group">
                <label className="form-label">Email institutionnel</label>
                <input className="form-input" type="email" placeholder="prenom.nom@universite.ma"
                  value={form.email} onChange={e => set('email', e.target.value)} autoComplete="username" />
              </div>
              <div className="form-group">
                <label className="form-label">Mot de passe</label>
                <div style={{ position:'relative' }}>
                  <input className="form-input" type={showPw ? 'text' : 'password'}
                    placeholder="••••••••" style={{ paddingRight:38 }}
                    value={form.password} onChange={e => set('password', e.target.value)} autoComplete="current-password" />
                  <button type="button" style={eyeStyle} onClick={() => setShowPw(p => !p)}>
                    <i className={`ti ${showPw ? 'ti-eye-off' : 'ti-eye'}`} />
                  </button>
                </div>
              </div>

              {error && <div className="alert alert-danger" style={{ marginBottom:14 }}><i className="ti ti-alert-circle" /> {error}</div>}

              <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
                {loading ? <span className="spinner" style={{ width:18, height:18, borderWidth:2 }} /> : <><i className="ti ti-login" /> Se connecter</>}
              </button>
              <p style={{ textAlign:'center', marginTop:20, fontSize:13, color:'var(--text-muted)' }}>
                Pas encore de compte ?{' '}
                <span style={{ color:'var(--primary)', cursor:'pointer', fontWeight:600 }} onClick={() => switchMode('register')}>Créer un compte</span>
              </p>
            </form>
          )}

          {/* REGISTER forms */}
          {mode === 'register' && (
            <>
              {/* Step indicator */}
              <div className="steps">
                <div className="step-item">
                  <div className={`step-circle ${step >= 1 ? 'done' : 'pending'}`}>1</div>
                  <span className={`step-label ${step === 1 ? 'current' : ''}`}>Identifiants</span>
                </div>
                <div className={`step-line ${step >= 2 ? 'done' : ''}`} />
                <div className="step-item">
                  <div className={`step-circle ${step >= 2 ? 'current' : 'pending'}`}>2</div>
                  <span className={`step-label ${step === 2 ? 'current' : 'pending'}`}>Profil</span>
                </div>
              </div>

              {/* Step 1 — credentials */}
              {step === 1 && (
                <form onSubmit={handleStep1} noValidate>
                  <h2 style={{ marginBottom:4 }}>Créer votre compte</h2>
                  <p style={{ fontSize:13, color:'var(--text-muted)', marginBottom:20 }}>Remplissez vos informations de base</p>

                  <div className="form-group">
                    <label className="form-label">Nom complet *</label>
                    <input className="form-input" placeholder="Dr. Prénom Nom"
                      value={form.nom} onChange={e => set('nom', e.target.value)} autoComplete="name" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email institutionnel *</label>
                    <input className="form-input" type="email" placeholder="prenom.nom@universite.ma"
                      value={form.email} onChange={e => set('email', e.target.value)} autoComplete="username" />
                  </div>

                  {/* Password */}
                  <div className="form-group">
                    <label className="form-label">Mot de passe * <span style={{ fontSize:11, color:'var(--text-muted)', fontWeight:400 }}>(min. 6 caractères)</span></label>
                    <div style={{ position:'relative' }}>
                      <input className="form-input" type={showPw ? 'text' : 'password'}
                        placeholder="Choisissez un mot de passe" style={{ paddingRight:38 }}
                        value={form.password} onChange={e => set('password', e.target.value)}
                        autoComplete="new-password" />
                      <button type="button" style={eyeStyle} onClick={() => setShowPw(p => !p)}>
                        <i className={`ti ${showPw ? 'ti-eye-off' : 'ti-eye'}`} />
                      </button>
                    </div>
                  </div>

                  {/* Confirm password with real-time indicator */}
                  <div className="form-group">
                    <label className="form-label" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                      <span>Confirmer le mot de passe *</span>
                      {pwMatch === true  && <span style={{ color:'var(--green)',  fontSize:11, fontWeight:600 }}>✓ Identique</span>}
                      {pwMatch === false && <span style={{ color:'var(--danger)', fontSize:11, fontWeight:600 }}>✗ Différent</span>}
                    </label>
                    <div style={{ position:'relative' }}>
                      <input className="form-input" type={showPw2 ? 'text' : 'password'}
                        placeholder="Répétez exactement le même mot de passe"
                        style={{ paddingRight:38, borderColor: pwMatch === false ? 'var(--danger)' : pwMatch === true ? 'var(--green)' : undefined }}
                        value={form.confirmPassword}
                        onChange={e => set('confirmPassword', e.target.value)}
                        autoComplete="off"
                        onPaste={e => e.preventDefault()}
                      />
                      <button type="button" style={eyeStyle} onClick={() => setShowPw2(p => !p)}>
                        <i className={`ti ${showPw2 ? 'ti-eye-off' : 'ti-eye'}`} />
                      </button>
                    </div>
                    <span className="form-hint">Tapez le mot de passe manuellement (paste désactivé).</span>
                  </div>

                  {error && <div className="alert alert-danger" style={{ marginBottom:14 }}><i className="ti ti-alert-circle" /> {error}</div>}

                  <button type="submit" className="btn btn-primary btn-lg btn-block">
                    Continuer <i className="ti ti-arrow-right" />
                  </button>
                </form>
              )}

              {/* Step 2 — profile */}
              {step === 2 && (
                <form onSubmit={handleStep2} noValidate>
                  <h2 style={{ marginBottom:4 }}>Complétez votre profil</h2>
                  <p style={{ fontSize:13, color:'var(--text-muted)', marginBottom:20 }}>Ces informations apparaîtront sur vos projets</p>

                  <div className="form-group">
                    <label className="form-label">Titre / Poste *</label>
                    <input className="form-input" placeholder="Ex: Professeur Habilité, Maître de Conférences…"
                      value={form.titre} onChange={e => set('titre', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Département / Structure</label>
                    <select className="form-input form-select" value={form.departement} onChange={e => set('departement', e.target.value)}>
                      <option value="">Sélectionner…</option>
                      {DEPARTEMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>

                  {error && <div className="alert alert-danger" style={{ marginBottom:14 }}><i className="ti ti-alert-circle" /> {error}</div>}

                  <div style={{ display:'flex', gap:10 }}>
                    <button type="button" className="btn btn-outline" onClick={() => { setStep(1); setError(''); }}>
                      <i className="ti ti-arrow-left" /> Retour
                    </button>
                    <button type="submit" className="btn btn-primary btn-lg" style={{ flex:1 }} disabled={loading}>
                      {loading ? <span className="spinner" style={{ width:18, height:18, borderWidth:2 }} /> : <><i className="ti ti-check" /> Créer mon compte</>}
                    </button>
                  </div>
                </form>
              )}

              <p style={{ textAlign:'center', marginTop:20, fontSize:13, color:'var(--text-muted)' }}>
                Déjà inscrit ?{' '}
                <span style={{ color:'var(--primary)', cursor:'pointer', fontWeight:600 }} onClick={() => switchMode('login')}>Se connecter</span>
              </p>
            </>
          )}

          <p style={{ textAlign:'center', marginTop:28, fontSize:11, color:'var(--text-muted)' }}>
            © 2025 ProjetInnov'UP · Plateforme sécurisée
          </p>
        </div>
      </div>
    </div>
  );
}
