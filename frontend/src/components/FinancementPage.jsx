import { useState, useEffect } from 'react';
import { apiFetch, fmt, statusBadge } from '../constants.js';

export default function FinancementPage({ projects, fetchAll }) {
  const [depInputs, setDepInputs] = useState({});
  const [loading, setLoading] = useState({});

  const financed = projects.filter(p => Number(p.budget_alloue) > 0);
  const totalA = financed.reduce((a,p) => a + Number(p.budget_alloue||0), 0);
  const totalD = financed.reduce((a,p) => a + Number(p.depenses_totales||0), 0);
  const taux   = totalA ? Math.round((totalD/totalA)*100) : 0;

  const addDepense = async (id, montant) => {
    if (!montant || Number(montant) <= 0) return;
    setLoading(l => ({ ...l, [id]: true }));
    try {
      await apiFetch(`/projects/${id}/depenses`, { method: 'POST', body: { montant: Number(montant), description: depInputs[`desc_${id}`] || '', date_depense: new Date().toISOString().slice(0,10) } });
      setDepInputs(d => ({ ...d, [id]: '', [`desc_${id}`]: '' }));
      await fetchAll();
    } catch (e) { alert(e.message); }
    setLoading(l => ({ ...l, [id]: false }));
  };

  const exportCSV = () => {
    const rows = [['Titre','Statut','Alloué','Dépensé','Reste','%']];
    financed.forEach(p => {
      const d = Number(p.depenses_totales||0), a = Number(p.budget_alloue||0);
      rows.push([p.titre, p.statut, a, d, a-d, a ? `${Math.round(d/a*100)}%` : '0%']);
    });
    const csv = rows.map(r => r.join(';')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = 'financement.csv'; a.click();
  };

  return (
    <div className="fade-up">
      <div className="page-header">
        <div><div className="page-title">Financement</div><div className="page-sub">{financed.length} projet(s) financé(s)</div></div>
        <button className="btn btn-outline btn-sm" onClick={exportCSV}><i className="ti ti-download" /> Export CSV</button>
      </div>

      <div className="kpi-grid">
        {[
          { label: 'Budget total alloué', value: `${(totalA/1000).toFixed(0)}k MAD`, color: 'var(--green)',   icon: 'ti-coin' },
          { label: 'Dépenses réelles',    value: `${(totalD/1000).toFixed(0)}k MAD`, color: 'var(--warning)', icon: 'ti-receipt' },
          { label: 'Reste disponible',    value: `${((totalA-totalD)/1000).toFixed(0)}k MAD`, color: totalA-totalD < 0 ? 'var(--danger)' : 'var(--primary)', icon: 'ti-wallet' },
          { label: 'Taux consommation',   value: `${taux}%`, color: taux > 90 ? 'var(--danger)' : 'var(--text-h)', icon: 'ti-chart-pie' },
        ].map(k => (
          <div key={k.label} className="kpi-card" style={{ '--kpi-color': k.color }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span className="kpi-label">{k.label}</span>
              <i className={`ti ${k.icon}`} style={{ color: 'var(--text-muted)', fontSize: 16 }} />
            </div>
            <div className="kpi-value" style={{ fontSize: 22, color: k.color }}>{k.value}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
          <span style={{ fontWeight: 600 }}>Consommation globale</span>
          <strong style={{ color: taux > 90 ? 'var(--danger)' : 'var(--green)' }}>{taux}%</strong>
        </div>
        <div className="progress" style={{ height: 10 }}>
          <div className="progress-fill" style={{ width: `${Math.min(100,taux)}%`, background: taux > 90 ? 'var(--danger)' : 'var(--green)' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
          <span>Dépensé : {fmt(totalD)} MAD</span><span>Alloué : {fmt(totalA)} MAD</span>
        </div>
      </div>

      {financed.length === 0 && <div className="card empty-state"><i className="ti ti-coin-off" /><p>Aucun projet financé pour le moment.</p></div>}

      {financed.map(p => {
        const dep = Number(p.depenses_totales||0), bud = Number(p.budget_alloue||0);
        const pct = bud ? Math.min(100, Math.round((dep/bud)*100)) : 0;
        const over = dep > bud;
        return (
          <div key={p.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-h)' }}>{p.titre}</div>
              <span className={`badge ${statusBadge(p.statut)}`}>{p.statut}</span>
            </div>
            <div className="grid-3" style={{ marginBottom: 14 }}>
              {[['Alloué', fmt(bud) + ' MAD', 'var(--green)'], ['Dépensé', fmt(dep) + ' MAD', over ? 'var(--danger)' : 'var(--primary)'], ['Reste', fmt(bud-dep) + ' MAD', over ? 'var(--danger)' : 'var(--green)']].map(([l,v,c]) => (
                <div key={l} style={{ padding: '10px 14px', background: 'var(--bg-page)', borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{l}</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: c }}>{v}</div>
                </div>
              ))}
            </div>
            <div className="progress" style={{ height: 8, marginBottom: 6 }}>
              <div className="progress-fill" style={{ width: `${pct}%`, background: over ? 'var(--danger)' : pct > 80 ? 'var(--warning)' : 'var(--green)' }} />
            </div>
            <div style={{ fontSize: 11, color: over ? 'var(--danger)' : 'var(--text-muted)', marginBottom: 14 }}>
              {pct}% consommé {over ? '— ⚠ Dépassement!' : pct > 90 ? '— ⚠ Proche du plafond' : ''}
            </div>
            {p.statut !== 'Clôturé' && (
              <div style={{ display: 'flex', gap: 8 }}>
                <input style={{ padding: '8px 12px', border: '1.5px solid var(--border)', borderRadius: 8, fontSize: 13, width: 160 }}
                  type="number" placeholder="Montant (MAD)" value={depInputs[p.id]||''}
                  onChange={e => setDepInputs(d => ({ ...d, [p.id]: e.target.value }))} />
                <input style={{ padding: '8px 12px', border: '1.5px solid var(--border)', borderRadius: 8, fontSize: 13, flex: 1 }}
                  placeholder="Description de la dépense" value={depInputs[`desc_${p.id}`]||''}
                  onChange={e => setDepInputs(d => ({ ...d, [`desc_${p.id}`]: e.target.value }))} />
                <button className="btn btn-primary btn-sm" disabled={loading[p.id]}
                  onClick={() => addDepense(p.id, depInputs[p.id])}>
                  <i className="ti ti-plus" /> Ajouter
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
