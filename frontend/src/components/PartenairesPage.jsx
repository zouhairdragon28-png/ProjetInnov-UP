import { useState, useEffect } from 'react';
import { apiFetch } from '../constants.js';

const renderPartnerLogo = (p, typeColor) => {
  const sizeStyle = { width: '100%', height: '100%', display: 'block', borderRadius: '8px' };
  
  if (p.nom?.includes('OCP')) {
    return (
      <svg viewBox="0 0 100 100" style={sizeStyle}>
        <rect x="0" y="0" width="100" height="100" rx="10" fill="#1D7A48" />
        <circle cx="50" cy="50" r="38" fill="none" stroke="#E3FCEF" strokeWidth="2.5" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map(deg => (
          <path key={deg} d="M50,20 L50,30" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" transform={`rotate(${deg} 50 50)`} />
        ))}
        <circle cx="50" cy="50" r="16" fill="#fff" />
        <circle cx="50" cy="50" r="8" fill="#1D7A48" />
      </svg>
    );
  }
  
  if (p.nom?.includes('Université') || p.nom?.includes('UM6P')) {
    return (
      <svg viewBox="0 0 100 100" style={sizeStyle}>
        <rect x="0" y="0" width="100" height="100" rx="10" fill="#0747A6" />
        <path d="M30,30 L50,15 L70,30 L70,60 C70,75 50,85 50,85 C50,85 30,75 30,60 Z" fill="none" stroke="#DEEBFF" strokeWidth="4" />
        <polygon points="50,35 60,48 40,48" fill="#FFF" />
        <rect x="38" y="52" width="24" height="4" rx="2" fill="#FFF" />
        <rect x="44" y="60" width="12" height="4" rx="2" fill="#FFF" />
      </svg>
    );
  }
  
  if (p.nom?.includes('Masen')) {
    return (
      <svg viewBox="0 0 100 100" style={sizeStyle}>
        <rect x="0" y="0" width="100" height="100" rx="10" fill="#974F00" />
        <circle cx="50" cy="50" r="38" fill="none" stroke="#FFF" strokeWidth="2.5" strokeDasharray="3 3" />
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(deg => (
          <path key={deg} d="M50,18 L50,26" stroke="#FFF" strokeWidth="4" strokeLinecap="round" transform={`rotate(${deg} 50 50)`} />
        ))}
        <circle cx="50" cy="50" r="14" fill="#FFF" />
      </svg>
    );
  }
  
  if (p.nom?.includes('Morocco AI')) {
    return (
      <svg viewBox="0 0 100 100" style={sizeStyle}>
        <rect x="0" y="0" width="100" height="100" rx="10" fill="#403294" />
        <circle cx="30" cy="30" r="8" fill="#EAE6FF" />
        <circle cx="70" cy="30" r="8" fill="#EAE6FF" />
        <circle cx="50" cy="70" r="8" fill="#EAE6FF" />
        <line x1="30" y1="30" x2="70" y2="30" stroke="#FFF" strokeWidth="4.5" />
        <line x1="30" y1="30" x2="50" y2="70" stroke="#FFF" strokeWidth="4.5" />
        <line x1="70" y1="30" x2="50" y2="70" stroke="#FFF" strokeWidth="4.5" />
      </svg>
    );
  }
  
  if (p.nom?.includes('HPS')) {
    return (
      <svg viewBox="0 0 100 100" style={sizeStyle}>
        <rect x="0" y="0" width="100" height="100" rx="10" fill="#00B8D9" />
        <path d="M35,30 L55,50 L35,70" fill="none" stroke="#FFF" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M52,30 L72,50 L52,70" fill="none" stroke="#FFF" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
      </svg>
    );
  }
  
  if (p.nom?.includes('CDG') || p.nom?.includes('212Foundry')) {
    return (
      <svg viewBox="0 0 100 100" style={sizeStyle}>
        <rect x="0" y="0" width="100" height="100" rx="10" fill="#36B37E" />
        <path d="M25,75 L25,45 C25,35 35,35 35,45 L35,75" fill="none" stroke="#FFF" strokeWidth="7" strokeLinecap="round" />
        <path d="M46,75 L46,30 C46,20 56,20 56,30 L56,75" fill="none" stroke="#FFF" strokeWidth="7" strokeLinecap="round" />
        <path d="M67,75 L67,52 C67,45 77,45 77,52 L77,75" fill="none" stroke="#FFF" strokeWidth="7" strokeLinecap="round" />
      </svg>
    );
  }
  
  const tc = typeColor(p.type);
  return (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: '8px',
      background: tc.bg,
      color: tc.color,
      fontSize: '13px',
      fontWeight: '700',
      border: `1px solid ${tc.color}30`
    }}>
      {p.nom?.slice(0, 3).toUpperCase()}
    </div>
  );
};

export default function PartenairesPage({ setPage }) {
  const [partners, setPartners] = useState([]);
  const [search, setSearch]     = useState('');
  const [typeFilter, setTypeFilter] = useState('Tous');
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]         = useState({ nom:'', type:'Industriel', domaines:'', description:'', contact_email:'', ville:'', site_web:'' });
  const [saving, setSaving]     = useState(false);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    apiFetch('/partners').then(setPartners).catch(()=>{}).finally(()=>setLoading(false));
  }, []);

  const TYPES = ['Tous','Industriel','Académique','Startup','Institutionnel'];
  const filtered = partners.filter(p =>
    (typeFilter==='Tous' || p.type===typeFilter) &&
    p.nom?.toLowerCase().includes(search.toLowerCase())
  );

  const typeColor = (t) => ({ Industriel:{bg:'#E3FCEF',color:'#1D7A48'}, Académique:{bg:'#DEEBFF',color:'#0747A6'}, Startup:{bg:'#EAE6FF',color:'#403294'}, Institutionnel:{bg:'#FFFAE6',color:'#974F00'} }[t] || {bg:'#F4F5F7',color:'#505F79'});

  const addPartner = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const domaines = form.domaines.split(',').map(d=>d.trim()).filter(Boolean);
      await apiFetch('/partners', { method:'POST', body:{ ...form, domaines } });
      const data = await apiFetch('/partners');
      setPartners(data); setShowForm(false);
      setForm({ nom:'', type:'Industriel', domaines:'', description:'', contact_email:'', ville:'', site_web:'' });
    } catch(e) { alert(e.message); }
    setSaving(false);
  };

  if (loading) return <div style={{ textAlign:'center', padding:40 }}><div className="spinner" style={{ margin:'0 auto' }} /></div>;

  return (
    <div className="fade-up">
      <div className="page-header">
        <div><div className="page-title">Annuaire des partenaires</div><div className="page-sub">{filtered.length} partenaire(s)</div></div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}><i className="ti ti-plus" /> Ajouter</button>
      </div>

      <div style={{ display:'flex', gap:10, marginBottom:18, flexWrap:'wrap', alignItems:'center' }}>
        <div style={{ position:'relative' }}>
          <i className="ti ti-search" style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)', fontSize:14 }} />
          <input style={{ paddingLeft:32, padding:'8px 12px 8px 32px', border:'1.5px solid var(--border)', borderRadius:8, fontSize:13, width:220, background:'#fff' }}
            placeholder="Nom…" value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        {TYPES.map(t => <button key={t} className={`btn btn-sm ${typeFilter===t?'btn-primary':'btn-outline'}`} onClick={()=>setTypeFilter(t)}>{t}</button>)}
      </div>

      {filtered.length === 0 && <div className="card empty-state"><i className="ti ti-users-off" /><p>Aucun partenaire trouvé.</p></div>}

      <div className="grid-2">
        {filtered.map(p => {
          const tc = typeColor(p.type);
          const doms = Array.isArray(p.domaines) ? p.domaines : JSON.parse(p.domaines||'[]');
          return (
            <div key={p.id} className="card card-hover" style={{ margin:0 }} onClick={() => setSelected(p)}>
              <div style={{ display:'flex', gap:12, alignItems:'center', marginBottom:10 }}>
                <div style={{ width:44, height:44, flexShrink:0 }}>{renderPartnerLogo(p, typeColor)}</div>
                <div>
                  <div style={{ fontSize:14, fontWeight:600, color:'var(--text-h)' }}>{p.nom}</div>
                  <span style={{ fontSize:10, fontWeight:600, padding:'2px 8px', borderRadius:99, background:tc.bg, color:tc.color }}>{p.type}</span>
                </div>
              </div>
              {p.description && <p style={{ fontSize:12, color:'var(--text)', lineHeight:1.5, marginBottom:10 }}>{p.description?.slice(0,100)}…</p>}
              <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:10 }}>
                {doms.map(d => <span key={d} style={{ background:'var(--bg-page)', fontSize:11, padding:'3px 9px', borderRadius:99, border:'1px solid var(--border)' }}>{d}</span>)}
              </div>
              <div style={{ fontSize:11, color:'var(--text-muted)' }}>
                {p.ville && <span><i className="ti ti-map-pin" style={{ marginRight:3 }} />{p.ville}</span>}
                {p.site_web && <span style={{ marginLeft:10 }}><i className="ti ti-world" style={{ marginRight:3 }} />{p.site_web}</span>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Details Modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e=>e.stopPropagation()} style={{ maxWidth: 500 }}>
            <div className="modal-header">
              <h3 className="modal-title" style={{ display:'flex', alignItems:'center', gap:10 }}>
                <div style={{ width:38, height:38, flexShrink:0 }}>{renderPartnerLogo(selected, typeColor)}</div>
                <span style={{ fontSize:16, fontWeight:700, color:'var(--text-h)' }}>{selected.nom}</span>
              </h3>
              <button className="modal-close" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="modal-body" style={{ display:'flex', flexDirection:'column', gap:16 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom:'1px solid var(--border)', paddingBottom:12 }}>
                <span style={{ fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:99, background:typeColor(selected.type).bg, color:typeColor(selected.type).color }}>
                  {selected.type}
                </span>
                {selected.ville && (
                  <span style={{ fontSize:12, color:'var(--text-muted)' }}>
                    <i className="ti ti-map-pin" style={{ marginRight:4 }} />{selected.ville}
                  </span>
                )}
              </div>

              <div>
                <h4 style={{ fontSize:13, fontWeight:600, color:'var(--text-h)', marginBottom:6 }}>Description</h4>
                <p style={{ fontSize:13, color:'var(--text)', lineHeight:1.6, margin:0 }}>{selected.description || "Aucune description renseignée."}</p>
              </div>

              <div>
                <h4 style={{ fontSize:13, fontWeight:600, color:'var(--text-h)', marginBottom:6 }}>Domaines d'intervention</h4>
                <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                  {(Array.isArray(selected.domaines) ? selected.domaines : JSON.parse(selected.domaines||'[]')).map(d => (
                    <span key={d} style={{ background:'var(--bg-page)', fontSize:11, padding:'4px 10px', borderRadius:99, border:'1px solid var(--border)' }}>{d}</span>
                  ))}
                </div>
              </div>

              <div style={{ background:'var(--bg-page)', borderRadius:8, padding:14, border:'1px solid var(--border)', display:'flex', flexDirection:'column', gap:10 }}>
                {selected.contact_email && (
                  <div style={{ fontSize:12, color:'var(--text)', display:'flex', alignItems:'center', gap:8 }}>
                    <i className="ti ti-mail" style={{ color:'var(--primary)', fontSize:14 }} />
                    <strong>Email :</strong> <a href={`mailto:${selected.contact_email}`} style={{ color:'var(--primary)', textDecoration:'none', fontWeight:500 }}>{selected.contact_email}</a>
                  </div>
                )}
                {selected.site_web && (
                  <div style={{ fontSize:12, color:'var(--text)', display:'flex', alignItems:'center', gap:8 }}>
                    <i className="ti ti-world" style={{ color:'var(--primary)', fontSize:14 }} />
                    <strong>Site web :</strong> <a href={`https://${selected.site_web}`} target="_blank" rel="noopener noreferrer" style={{ color:'var(--primary)', textDecoration:'none', fontWeight:500 }}>{selected.site_web}</a>
                  </div>
                )}
              </div>
            </div>
            <div className="modal-footer" style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
              {selected.contact_email && (
                <a className="btn btn-primary" href={`mailto:${selected.contact_email}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration:'none', display:'inline-flex', alignItems:'center', gap:6 }}>
                  <i className="ti ti-mail" /> Contacter par Email (Gmail)
                </a>
              )}
              <button className="btn btn-outline" onClick={() => setSelected(null)}>Fermer</button>
            </div>
          </div>
        </div>
      )}

      {/* Add form modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-header"><h3 className="modal-title">Ajouter un partenaire</h3><button className="modal-close" onClick={() => setShowForm(false)}>✕</button></div>
            <form onSubmit={addPartner}>
              <div className="modal-body">
                <div className="grid-2">
                  <div className="form-group"><label className="form-label">Nom *</label><input className="form-input" required value={form.nom} onChange={e=>setForm(f=>({...f,nom:e.target.value}))} /></div>
                  <div className="form-group"><label className="form-label">Type *</label>
                    <select className="form-input form-select" value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}>
                      {['Industriel','Académique','Startup','Institutionnel'].map(t=><option key={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group"><label className="form-label">Domaines (séparés par virgule)</label><input className="form-input" value={form.domaines} onChange={e=>setForm(f=>({...f,domaines:e.target.value}))} placeholder="Ex: IA, IoT, Data" /></div>
                <div className="form-group"><label className="form-label">Description</label><textarea className="form-input" rows={3} value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} /></div>
                <div className="grid-2">
                  <div className="form-group"><label className="form-label">Email contact</label><input className="form-input" type="email" value={form.contact_email} onChange={e=>setForm(f=>({...f,contact_email:e.target.value}))} /></div>
                  <div className="form-group"><label className="form-label">Ville</label><input className="form-input" value={form.ville} onChange={e=>setForm(f=>({...f,ville:e.target.value}))} /></div>
                </div>
                <div className="form-group"><label className="form-label">Site web</label><input className="form-input" value={form.site_web} onChange={e=>setForm(f=>({...f,site_web:e.target.value}))} placeholder="www.example.ma" /></div>
              </div>
              <div className="modal-footer">
                <button type="submit" className="btn btn-primary" disabled={saving}><i className="ti ti-check" /> Enregistrer</button>
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
