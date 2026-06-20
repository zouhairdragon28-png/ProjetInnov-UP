import { useState, useEffect } from 'react';
import { apiFetch } from '../constants.js';

/* ══════════════════════════════════════
   CHANGE PASSWORD SECTION
══════════════════════════════════════ */
function ChangePasswordSection() {
  const [form,    setForm]    = useState({ current: '', next: '', confirm: '' });
  const [show,    setShow]    = useState({ current: false, next: false, confirm: false });
  const [loading, setLoading] = useState(false);
  const [msg,     setMsg]     = useState(null); // { type:'success'|'error', text }

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setMsg(null); };

  const pwMatch = form.next && form.confirm
    ? form.next === form.confirm : null;

  const submit = async (e) => {
    e.preventDefault();
    if (form.next.length < 6)  return setMsg({ type:'error', text:'Nouveau mot de passe : 6 caractères minimum.' });
    if (!pwMatch)               return setMsg({ type:'error', text:'Les nouveaux mots de passe ne correspondent pas.' });
    setLoading(true); setMsg(null);
    try {
      await apiFetch('/auth/password', {
        method: 'PUT',
        body: { current_password: form.current, new_password: form.next },
      });
      setMsg({ type:'success', text:'✅ Mot de passe modifié avec succès !' });
      setForm({ current:'', next:'', confirm:'' });
    } catch (e) { setMsg({ type:'error', text: e.message }); }
    setLoading(false);
  };

  const eyeBtn = (key) => (
    <button type="button"
      onClick={() => setShow(s => ({ ...s, [key]: !s[key] }))}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo-500 transition-colors border-0 bg-transparent p-1 cursor-pointer">
      <i className={`ti ${show[key] ? 'ti-eye-off' : 'ti-eye'} text-sm`} />
    </button>
  );

  return (
    <div className="card">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center flex-shrink-0">
          <i className="ti ti-lock text-white text-base" />
        </div>
        <div>
          <div className="text-sm font-bold text-gray-900">Changer le mot de passe</div>
          <div className="text-xs text-gray-400">Utilisez un mot de passe fort d'au moins 6 caractères.</div>
        </div>
      </div>

      <form onSubmit={submit} className="space-y-4">
        {/* Current password */}
        <div className="form-group mb-0">
          <label className="form-label">Mot de passe actuel</label>
          <div className="relative">
            <input
              type={show.current ? 'text' : 'password'}
              className="form-input pr-10"
              placeholder="Votre mot de passe actuel"
              value={form.current}
              onChange={e => set('current', e.target.value)}
              autoComplete="current-password"
            />
            {eyeBtn('current')}
          </div>
        </div>

        {/* New password */}
        <div className="form-group mb-0">
          <label className="form-label">Nouveau mot de passe</label>
          <div className="relative">
            <input
              type={show.next ? 'text' : 'password'}
              className="form-input pr-10"
              placeholder="Nouveau mot de passe (min. 6 car.)"
              value={form.next}
              onChange={e => set('next', e.target.value)}
              autoComplete="new-password"
            />
            {eyeBtn('next')}
          </div>
          {/* Strength bar */}
          {form.next && (
            <div className="progress mt-1.5" style={{ height: 4 }}>
              <div className={`progress-fill transition-all duration-500 ${
                form.next.length >= 12 ? 'bg-emerald-500 w-full' :
                form.next.length >= 8  ? 'bg-amber-500 w-2/3' :
                form.next.length >= 6  ? 'bg-orange-500 w-1/3' : 'bg-rose-500 w-1/4'
              }`} />
            </div>
          )}
        </div>

        {/* Confirm */}
        <div className="form-group mb-0">
          <label className="form-label flex items-center justify-between">
            <span>Confirmer le nouveau mot de passe</span>
            {pwMatch === true  && <span className="text-xs font-bold text-emerald-600">✓ Identique</span>}
            {pwMatch === false && <span className="text-xs font-bold text-rose-500">✗ Différent</span>}
          </label>
          <div className="relative">
            <input
              type={show.confirm ? 'text' : 'password'}
              className="form-input pr-10"
              style={{ borderColor: pwMatch === false ? '#ef4444' : pwMatch === true ? '#10b981' : undefined }}
              placeholder="Répétez le nouveau mot de passe"
              value={form.confirm}
              onChange={e => set('confirm', e.target.value)}
              onPaste={e => e.preventDefault()}
              autoComplete="off"
            />
            {eyeBtn('confirm')}
          </div>
          <span className="form-hint">Le collage est désactivé sur ce champ.</span>
        </div>

        {msg && (
          <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-danger'}`}>
            <i className={`ti ${msg.type === 'success' ? 'ti-check-circle' : 'ti-alert-circle'} flex-shrink-0`} />
            {msg.text}
          </div>
        )}

        <button type="submit" className="btn btn-primary btn-sm" disabled={loading || !form.current || !form.next || !form.confirm}>
          {loading
            ? <><span className="spinner" style={{ width:14, height:14, borderWidth:2 }} /> Mise à jour…</>
            : <><i className="ti ti-check" /> Mettre à jour le mot de passe</>}
        </button>
      </form>
    </div>
  );
}

/* ══════════════════════════════════════
   2FA SECTION
══════════════════════════════════════ */
function TwoFASection() {
  const [status,   setStatus]   = useState(null); // true/false/null=loading
  const [step,     setStep]     = useState('idle'); // idle | setup | verify | disable
  const [qrData,   setQrData]   = useState(null);
  const [secret,   setSecret]   = useState('');
  const [otpCode,  setOtpCode]  = useState('');
  const [disablePw,setDisablePw] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [msg,      setMsg]      = useState(null);

  useEffect(() => {
    apiFetch('/auth/2fa/status')
      .then(d => setStatus(d.enabled))
      .catch(() => setStatus(false));
  }, []);

  const startSetup = async () => {
    setLoading(true); setMsg(null);
    try {
      const d = await apiFetch('/auth/2fa/setup', { method: 'POST' });
      setQrData(d.qr); setSecret(d.secret); setStep('setup');
    } catch (e) { setMsg({ type:'error', text: e.message }); }
    setLoading(false);
  };

  const verifyOtp = async () => {
    if (!otpCode.trim()) return setMsg({ type:'error', text:'Entrez le code 6 chiffres.' });
    setLoading(true); setMsg(null);
    try {
      await apiFetch('/auth/2fa/verify', { method: 'POST', body: { token: otpCode } });
      setStatus(true); setStep('idle'); setQrData(null); setOtpCode('');
      setMsg({ type:'success', text:'🎉 Double authentification activée avec succès !' });
    } catch (e) { setMsg({ type:'error', text: e.message }); }
    setLoading(false);
  };

  const disable2FA = async () => {
    if (!disablePw) return setMsg({ type:'error', text:'Entrez votre mot de passe.' });
    setLoading(true); setMsg(null);
    try {
      await apiFetch('/auth/2fa/disable', { method: 'POST', body: { password: disablePw } });
      setStatus(false); setStep('idle'); setDisablePw('');
      setMsg({ type:'success', text:'2FA désactivée.' });
    } catch (e) { setMsg({ type:'error', text: e.message }); }
    setLoading(false);
  };

  if (status === null) return (
    <div className="card flex items-center gap-3">
      <div className="spinner" style={{ width:18, height:18, borderWidth:2 }} />
      <span className="text-sm text-gray-400">Vérification du statut 2FA…</span>
    </div>
  );

  return (
    <div className="card">
      <div className="flex items-center gap-3 mb-5">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 bg-gradient-to-br ${status ? 'from-emerald-500 to-teal-500' : 'from-gray-400 to-gray-500'}`}>
          <i className="ti ti-shield-check text-white text-base" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <div className="text-sm font-bold text-gray-900">Authentification à deux facteurs (2FA)</div>
            <span className={`badge ${status ? 'badge-green' : 'badge-gray'} gap-1`}>
              <span className={`w-1.5 h-1.5 rounded-full bg-current inline-block ${status ? 'animate-pulse' : ''}`} />
              {status ? 'Activée' : 'Désactivée'}
            </span>
          </div>
          <div className="text-xs text-gray-400 mt-0.5">
            {status ? 'Votre compte est protégé par Google Authenticator.' : 'Ajoutez une couche de sécurité supplémentaire.'}
          </div>
        </div>
      </div>

      {/* IDLE — not enabled */}
      {step === 'idle' && !status && (
        <div>
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 mb-4 text-sm text-indigo-700">
            <div className="font-semibold mb-1 flex items-center gap-2"><i className="ti ti-info-circle" /> Comment ça fonctionne ?</div>
            <ol className="space-y-1 text-xs text-indigo-600 list-decimal ml-4">
              <li>Installez <strong>Google Authenticator</strong> ou <strong>Authy</strong> sur votre téléphone.</li>
              <li>Cliquez "Activer" et scannez le QR code qui apparaît.</li>
              <li>Entrez le code à 6 chiffres pour confirmer l'activation.</li>
            </ol>
          </div>
          <button className="btn btn-primary btn-sm" onClick={startSetup} disabled={loading}>
            {loading ? <span className="spinner" style={{ width:14, height:14, borderWidth:2 }} /> : <><i className="ti ti-shield-plus" /> Activer la 2FA</>}
          </button>
        </div>
      )}

      {/* SETUP — show QR code */}
      {step === 'setup' && qrData && (
        <div className="space-y-4">
          <div className="text-xs text-gray-500 font-medium">Étape 1 — Scannez ce QR code avec Google Authenticator :</div>
          <div className="flex flex-col items-center gap-3">
            <div className="p-3 bg-white rounded-2xl border-2 border-indigo-100 shadow-md">
              <img src={qrData} alt="QR 2FA" className="w-44 h-44" />
            </div>
            <div className="text-center">
              <div className="text-xs text-gray-400 mb-1">Ou entrez le code manuellement :</div>
              <code className="bg-gray-100 text-gray-700 text-xs font-mono px-3 py-1.5 rounded-lg break-all select-all">{secret}</code>
            </div>
          </div>
          <div className="border-t border-gray-100 pt-4">
            <div className="text-xs text-gray-500 font-medium mb-2">Étape 2 — Entrez le code affiché par l'application :</div>
            <div className="flex gap-2">
              <input
                className="form-input text-center font-mono text-lg tracking-widest font-bold flex-1"
                maxLength={6}
                placeholder="000 000"
                value={otpCode}
                onChange={e => { setOtpCode(e.target.value.replace(/\D/g, '')); setMsg(null); }}
              />
              <button className="btn btn-success" onClick={verifyOtp} disabled={loading || otpCode.length < 6}>
                {loading ? <span className="spinner" style={{ width:14, height:14, borderWidth:2 }} /> : <><i className="ti ti-check" /> Confirmer</>}
              </button>
            </div>
          </div>
          <button className="btn btn-outline btn-sm" onClick={() => { setStep('idle'); setQrData(null); setOtpCode(''); }}>
            Annuler
          </button>
        </div>
      )}

      {/* IDLE — enabled */}
      {step === 'idle' && status && (
        <div>
          <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 mb-4 text-xs text-emerald-700 flex items-center gap-2">
            <i className="ti ti-shield-check text-emerald-500 text-base flex-shrink-0" />
            Votre compte bénéficie de la protection 2FA. À chaque connexion, un code à usage unique vous sera demandé.
          </div>
          <button className="btn btn-danger btn-sm" onClick={() => { setStep('disable'); setMsg(null); }}>
            <i className="ti ti-shield-off" /> Désactiver la 2FA
          </button>
        </div>
      )}

      {/* DISABLE */}
      {step === 'disable' && (
        <div className="space-y-3">
          <div className="alert alert-warning text-xs">
            <i className="ti ti-alert-triangle flex-shrink-0" />
            Désactiver la 2FA réduit la sécurité de votre compte. Confirmez avec votre mot de passe.
          </div>
          <div className="flex gap-2">
            <input
              type="password"
              className="form-input flex-1"
              placeholder="Votre mot de passe actuel"
              value={disablePw}
              onChange={e => { setDisablePw(e.target.value); setMsg(null); }}
            />
            <button className="btn btn-danger" onClick={disable2FA} disabled={loading || !disablePw}>
              {loading ? <span className="spinner" style={{ width:14, height:14, borderWidth:2 }} /> : 'Confirmer'}
            </button>
          </div>
          <button className="btn btn-outline btn-sm" onClick={() => { setStep('idle'); setDisablePw(''); setMsg(null); }}>
            Annuler
          </button>
        </div>
      )}

      {msg && (
        <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-danger'} mt-4`}>
          <i className={`ti ${msg.type === 'success' ? 'ti-check-circle' : 'ti-alert-circle'} flex-shrink-0`} />
          {msg.text}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════
   PROFIL PAGE — Main Component
══════════════════════════════════════ */
export function ProfilPage({ user }) {
  const ROLE_STYLE = {
    admin:      'from-amber-500 to-orange-500',
    commission: 'from-violet-500 to-purple-600',
    enseignant: 'from-indigo-500 to-blue-600',
    partenaire: 'from-teal-500 to-cyan-600',
  };

  return (
    <div className="fade-up" style={{ maxWidth: 680 }}>
      <div className="page-header">
        <div>
          <div className="page-title">Mon profil</div>
          <div className="page-sub">Informations personnelles et sécurité</div>
        </div>
      </div>

      {/* Identity card */}
      <div className="card mb-5">
        <div className="flex items-center gap-4 pb-5 mb-5" style={{ borderBottom:'1px solid rgba(99,102,241,0.08)' }}>
          <div className={`avatar w-16 h-16 text-2xl bg-gradient-to-br ${ROLE_STYLE[user.role] || 'from-indigo-500 to-violet-500'} text-white flex-shrink-0`}>
            {user.nom?.slice(0,2).toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="text-xl font-black text-gray-900">{user.nom}</div>
            <div className="text-sm text-gray-500 mt-0.5">{user.titre || '—'}</div>
            <div className="text-xs text-gray-400 mt-0.5">{user.departement || '—'}</div>
          </div>
          <span className={`badge bg-gradient-to-r ${ROLE_STYLE[user.role]} text-white text-xs font-bold px-3 py-1`}>
            {user.role}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            ['Email',         user.email,             'ti-mail'],
            ['Département',   user.departement || '—', 'ti-building'],
            ['Titre',         user.titre || '—',       'ti-id-badge'],
            ['Publications',  user.publications || 0,  'ti-books'],
          ].map(([k, v, ic]) => (
            <div key={k} className="flex items-start gap-2.5 p-3 rounded-xl bg-gray-50">
              <i className={`ti ${ic} text-indigo-400 text-base flex-shrink-0 mt-0.5`} />
              <div>
                <div className="text-xs text-gray-400 font-medium">{k}</div>
                <div className="text-sm font-semibold text-gray-800 mt-0.5 break-all">{v}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Security section */}
      <div className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Sécurité du compte</div>
      <div className="space-y-4">
        <ChangePasswordSection />
        <TwoFASection />
      </div>
    </div>
  );
}

/* ══════════════════════════════════════
   ADMIN PAGE
══════════════════════════════════════ */
const ROLES_LIST  = ['enseignant','commission','admin','partenaire'];
const ROLE_COLORS = { enseignant:'badge-blue', commission:'badge-purple', admin:'badge-orange', partenaire:'badge-teal' };

export function AdminPage({ fetchAll }) {
  const [tab,         setTab]         = useState('users');
  const [users,       setUsers]       = useState([]);
  const [analytics,   setAnalytics]   = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [roleEditing, setRoleEditing] = useState({});
  const [savingRole,  setSavingRole]  = useState({});

  const loadData = () => {
    Promise.all([apiFetch('/users'), apiFetch('/analytics')])
      .then(([u, a]) => { setUsers(u); setAnalytics(a); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };
  useEffect(() => { loadData(); }, []);

  const toggleUser = async (id) => {
    await apiFetch(`/users/${id}/toggle`, { method: 'PUT' });
    loadData();
  };

  const changeRole = async (id) => {
    const role = roleEditing[id];
    if (!role) return;
    setSavingRole(s => ({ ...s, [id]: true }));
    try {
      await apiFetch(`/users/${id}/role`, { method: 'PUT', body: { role } });
      setUsers(us => us.map(u => u.id === id ? { ...u, role } : u));
      setRoleEditing(r => { const n = {...r}; delete n[id]; return n; });
    } catch (e) { alert(e.message); }
    setSavingRole(s => ({ ...s, [id]: false }));
  };

  if (loading) return <div style={{ textAlign:'center', padding:40 }}><div className="spinner" style={{ margin:'0 auto' }} /></div>;

  return (
    <div className="fade-up">
      <div className="page-title mb-1">Administration système</div>
      <div className="page-sub mb-5">Gérez les utilisateurs, rôles et statistiques.</div>

      <div className="alert alert-info mb-5">
        <i className="ti ti-info-circle flex-shrink-0 text-base" />
        <div className="text-sm">
          <strong>Comment permettre à quelqu'un d'évaluer des projets ?</strong><br />
          Inscrit → Revenez ici → Changez son rôle de <em>enseignant</em> à <em>commission</em> → Il verra «Évaluation» à sa prochaine connexion.
        </div>
      </div>

      <div style={{ display:'flex', borderBottom:'2px solid rgba(99,102,241,0.1)', marginBottom:20 }}>
        {[['users','Gestion comptes','ti-users'],['stats','Statistiques','ti-chart-bar']].map(([k,l,ic]) => (
          <button key={k} onClick={() => setTab(k)}
            style={{ padding:'9px 20px', border:'none', background:'none', cursor:'pointer', fontSize:13, fontWeight:tab===k?700:400, color:tab===k?'#4f46e5':'#9ca3af', borderBottom:tab===k?'2px solid #4f46e5':'2px solid transparent', marginBottom:-2, display:'flex', gap:6, alignItems:'center', transition:'all .2s' }}>
            <i className={`ti ${ic}`} />{l}
          </button>
        ))}
      </div>

      {tab === 'users' && (
        <div className="card">
          <div className="text-sm font-bold text-gray-900 mb-4">Utilisateurs ({users.length})</div>
          {users.length === 0 && <div className="empty-state"><i className="ti ti-users-off" /><p>Aucun utilisateur inscrit.</p></div>}
          <div style={{ overflowX:'auto' }}>
            <table className="table">
              <thead><tr><th>Utilisateur</th><th>Email</th><th>Rôle actuel</th><th>Modifier le rôle</th><th>Statut</th><th>Action</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ display:'flex', gap:10, alignItems:'center' }}>
                        <div className="avatar" style={{ width:34, height:34, fontSize:12, background:'linear-gradient(135deg,#4f46e5,#7c3aed)', color:'#fff', flexShrink:0 }}>
                          {u.nom?.slice(0,2).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight:600 }}>{u.nom}</div>
                          <div style={{ fontSize:11, color:'#9ca3af' }}>{u.titre || u.departement || '—'}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color:'#9ca3af', fontSize:12 }}>{u.email}</td>
                    <td><span className={`badge ${ROLE_COLORS[u.role]||'badge-gray'}`}>{u.role}</span></td>
                    <td>
                      <div style={{ display:'flex', gap:6, alignItems:'center' }}>
                        <select className="form-input form-select"
                          style={{ width:140, padding:'6px 30px 6px 10px', fontSize:12 }}
                          value={roleEditing[u.id] !== undefined ? roleEditing[u.id] : u.role}
                          onChange={e => setRoleEditing(r => ({ ...r, [u.id]: e.target.value }))}>
                          {ROLES_LIST.map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                        {roleEditing[u.id] && roleEditing[u.id] !== u.role && (
                          <button className="btn btn-success btn-sm" disabled={savingRole[u.id]} onClick={() => changeRole(u.id)}>
                            {savingRole[u.id] ? '…' : <><i className="ti ti-check" /> Sauver</>}
                          </button>
                        )}
                      </div>
                    </td>
                    <td><span className={`badge ${u.actif ? 'badge-green' : 'badge-red'}`}>{u.actif ? 'Actif' : 'Inactif'}</span></td>
                    <td>
                      <button className="btn btn-outline btn-sm" onClick={() => toggleUser(u.id)}>
                        {u.actif ? 'Désactiver' : 'Activer'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'stats' && analytics && (
        <div className="grid-2">
          <div className="card">
            <div className="text-sm font-bold text-gray-900 mb-4">Projets par statut</div>
            {analytics.parStatut.length === 0
              ? <div className="text-sm text-gray-400">Aucun projet soumis.</div>
              : analytics.parStatut.map(s => (
                  <div key={s.statut} style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid rgba(99,102,241,0.06)', fontSize:13 }}>
                    <span>{s.statut}</span><strong>{s.cnt}</strong>
                  </div>
                ))
            }
          </div>
          <div className="card">
            <div className="text-sm font-bold text-gray-900 mb-4">Indicateurs clés</div>
            {[
              ['Total projets',       analytics.totaux.total],
              ['Utilisateurs actifs', analytics.users],
              ['Note moyenne',        analytics.avgNote ? `${Number(analytics.avgNote).toFixed(2)}/20` : '—'],
              ['Budget alloué',       `${(Number(analytics.totaux.budget_alloue||0)/1000).toFixed(0)}k MAD`],
              ['Dépenses totales',    `${(Number(analytics.depTotal||0)/1000).toFixed(0)}k MAD`],
            ].map(([l,v]) => (
              <div key={l} style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid rgba(99,102,241,0.06)', fontSize:13 }}>
                <span>{l}</span><strong>{v}</strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
