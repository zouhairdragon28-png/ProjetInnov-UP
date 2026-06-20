import { useState, useEffect } from 'react';
import { apiFetch } from '../constants.js';

export function NotificationsPage({ notifications, setNotifs, fetchAll }) {
  const unread = notifications.filter(n => !n.lu).length;
  const markAll = async () => { await apiFetch('/notifications/all/lu', { method: 'PUT' }); fetchAll(); };
  const markOne = async (id) => { await apiFetch(`/notifications/${id}/lu`, { method: 'PUT' }); fetchAll(); };
  const del     = async (id) => { await apiFetch(`/notifications/${id}`, { method: 'DELETE' }); fetchAll(); };

  const typeIcon = (t) => ({ success:'ti-check-circle', warning:'ti-alert-triangle', info:'ti-info-circle', error:'ti-x-circle' }[t] || 'ti-bell');
  const typeColor = (t) => ({ success:'var(--green)', warning:'var(--warning)', info:'var(--primary)', error:'var(--danger)' }[t] || 'var(--text-muted)');

  return (
    <div className="fade-up" style={{ maxWidth: 680 }}>
      <div className="page-header">
        <div><div className="page-title">Notifications</div><div className="page-sub">{unread} non lue(s)</div></div>
        {unread > 0 && <button className="btn btn-outline btn-sm" onClick={markAll}><i className="ti ti-checks" /> Tout marquer lu</button>}
      </div>
      {notifications.length === 0 && <div className="card empty-state"><i className="ti ti-bell-off" /><p>Aucune notification.</p></div>}
      {notifications.map(n => (
        <div key={n.id} className="card" style={{ marginBottom: 8, display:'flex', gap:12, alignItems:'flex-start', opacity: n.lu ? .65 : 1, borderLeft: `3px solid ${n.lu ? 'var(--border)' : typeColor(n.type)}`, padding:'14px 16px' }}>
          <i className={`ti ${typeIcon(n.type)}`} style={{ fontSize: 18, color: typeColor(n.type), flexShrink: 0, marginTop: 1 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: n.lu ? 400 : 500, color: 'var(--text-h)' }}>{n.message}</div>
            <div style={{ fontSize: 11, color:'var(--text-muted)', marginTop: 4 }}>{new Date(n.created_at).toLocaleString('fr-FR')}</div>
          </div>
          <div style={{ display:'flex', gap:4, flexShrink:0 }}>
            {!n.lu && <button title="Marquer lu" onClick={() => markOne(n.id)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)', fontSize:15 }}><i className="ti ti-eye" /></button>}
            <button title="Supprimer" onClick={() => del(n.id)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)', fontSize:15 }}><i className="ti ti-trash" /></button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function MessagesPage({ messages, user, fetchAll }) {
  const [selected, setSelected] = useState(null);
  const [compose, setCompose]   = useState(false);
  const [users, setUsers]       = useState([]);
  const [form, setForm]         = useState({ destinataire_id:'', sujet:'', corps:'' });
  const [sending, setSending]   = useState(false);
  const [sent, setSent]         = useState(false);

  useEffect(() => { apiFetch('/users/recipients').then(setUsers).catch(() => {}); }, []);

  const openMsg = async (m) => {
    setSelected(m); setCompose(false);
    if (!m.lu) { await apiFetch(`/messages/${m.id}/lu`, { method: 'PUT' }); fetchAll(); }
  };

  const sendMsg = async (e) => {
    e.preventDefault();
    if (!form.destinataire_id || !form.sujet || !form.corps) return;
    setSending(true);
    try {
      await apiFetch('/messages', { method: 'POST', body: form });
      setForm({ destinataire_id:'', sujet:'', corps:'' });
      setCompose(false); setSent(true);
      setTimeout(() => setSent(false), 3000);
      fetchAll();
    } catch (e) { alert(e.message); }
    setSending(false);
  };

  return (
    <div className="fade-up">
      <div className="page-header">
        <div><div className="page-title">Messages</div><div className="page-sub">{messages.filter(m=>!m.lu).length} non lu(s)</div></div>
        <button className="btn btn-primary btn-sm" onClick={() => { setCompose(true); setSelected(null); }}><i className="ti ti-pencil" /> Nouveau message</button>
      </div>
      {sent && <div className="alert alert-success" style={{ marginBottom:16 }}><i className="ti ti-check-circle" /> Message envoyé avec succès.</div>}
      <div className="grid-2">
        <div className="card" style={{ padding:'12px 0' }}>
          <div style={{ padding:'0 16px 10px', fontSize:12, fontWeight:700, color:'var(--text-muted)' }}>BOÎTE DE RÉCEPTION</div>
          {messages.length === 0 && <div className="empty-state" style={{ padding:'24px' }}><i className="ti ti-mail-off" /><p>Aucun message.</p></div>}
          {messages.map(m => (
            <div key={m.id} onClick={() => openMsg(m)} style={{ padding:'10px 16px', cursor:'pointer', background: selected?.id===m.id ? 'var(--primary-light)' : 'transparent', borderLeft: m.lu ? '3px solid transparent' : '3px solid var(--primary)', transition:'background .12s' }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:3 }}>
                <span style={{ fontSize:12, fontWeight: m.lu ? 400 : 700, color:'var(--text-h)' }}>{m.expediteur_nom}</span>
                <span style={{ fontSize:10, color:'var(--text-muted)' }}>{new Date(m.created_at).toLocaleDateString('fr-FR')}</span>
              </div>
              <div style={{ fontSize:12, fontWeight: m.lu ? 400 : 600, color:'var(--text-h)' }}>{m.sujet}</div>
              <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:2 }}>{m.corps?.slice(0,50)}…</div>
            </div>
          ))}
        </div>
        <div className="card">
          {compose && (
            <form onSubmit={sendMsg}>
              <div style={{ fontSize:13, fontWeight:600, color:'var(--text-h)', marginBottom:14 }}>Nouveau message</div>
              <div className="form-group">
                <label className="form-label">Destinataire</label>
                <select className="form-input form-select" value={form.destinataire_id} onChange={e => setForm(f=>({...f,destinataire_id:e.target.value}))}>
                  <option value="">Sélectionner un utilisateur…</option>
                  {users.filter(u => u.id !== user.id && u.actif).map(u => <option key={u.id} value={u.id}>{u.nom} ({u.role})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Sujet</label>
                <input className="form-input" value={form.sujet} onChange={e => setForm(f=>({...f,sujet:e.target.value}))} placeholder="Sujet du message…" />
              </div>
              <div className="form-group">
                <label className="form-label">Message</label>
                <textarea className="form-input" rows={6} value={form.corps} onChange={e => setForm(f=>({...f,corps:e.target.value}))} placeholder="Rédigez votre message…" style={{ resize:'vertical' }} />
              </div>
              <div style={{ display:'flex', gap:8 }}>
                <button type="submit" className="btn btn-primary" disabled={sending}><i className="ti ti-send" /> Envoyer</button>
                <button type="button" className="btn btn-outline" onClick={() => setCompose(false)}>Annuler</button>
              </div>
            </form>
          )}
          {selected && !compose && (
            <div>
              <div style={{ marginBottom:14 }}>
                <div style={{ fontSize:15, fontWeight:700, color:'var(--text-h)', marginBottom:6 }}>{selected.sujet}</div>
                <div style={{ fontSize:12, color:'var(--text-muted)' }}>De : <strong>{selected.expediteur_nom}</strong> · {new Date(selected.created_at).toLocaleString('fr-FR')}</div>
              </div>
              <hr className="divider" />
              <p style={{ fontSize:13, lineHeight:1.8, whiteSpace:'pre-line', color:'var(--text)' }}>{selected.corps}</p>
              <div style={{ marginTop:16 }}>
                <button className="btn btn-outline btn-sm" onClick={() => { setForm({ destinataire_id: selected.expediteur_id||'', sujet:`Re: ${selected.sujet}`, corps:'' }); setCompose(true); }}><i className="ti ti-corner-up-left" /> Répondre</button>
              </div>
            </div>
          )}
          {!selected && !compose && <div className="empty-state"><i className="ti ti-mail" /><p>Sélectionnez un message ou composez-en un nouveau.</p></div>}
        </div>
      </div>
    </div>
  );
}
