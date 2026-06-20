import { useState, useEffect } from 'react';
import { apiFetch, fmt, statusBadge } from '../constants.js';

export default function AnalyticsPage({ projects }) {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch('/analytics')
      .then(setAnalytics)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [projects]);

  /* ══ Export PDF — via print dialog (no external lib needed) ══ */
  const exportPDF = () => {
    if (!analytics) return;
    const date = new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
    const totalA = Number(analytics.totaux.budget_alloue || 0);
    const totalD = Number(analytics.depTotal || 0);
    const totalE = Number(analytics.totaux.budget_estime || 0);

    const statusRows = analytics.parStatut.map(s => {
      const pct = analytics.totaux.total ? Math.round((s.cnt / analytics.totaux.total) * 100) : 0;
      return `<tr>
        <td>${s.statut}</td>
        <td style="text-align:center;font-weight:700">${s.cnt}</td>
        <td style="text-align:center">${pct}%</td>
        <td style="padding:6px 10px">
          <div style="background:#e2e8f0;border-radius:4px;height:8px">
            <div style="background:#4f46e5;border-radius:4px;height:8px;width:${pct}%"></div>
          </div>
        </td>
      </tr>`;
    }).join('');

    const domaineRows = analytics.parDomaine.map(d => {
      const pct = analytics.totaux.total ? Math.round((d.cnt / analytics.totaux.total) * 100) : 0;
      return `<tr>
        <td>${d.domaine || '—'}</td>
        <td style="text-align:center;font-weight:700">${d.cnt}</td>
        <td style="text-align:center">${pct}%</td>
      </tr>`;
    }).join('');

    const projectRows = projects.map(p => `<tr>
      <td style="font-weight:600;max-width:180px">${p.titre?.slice(0, 40)}${p.titre?.length > 40 ? '…' : ''}</td>
      <td>${p.porteur_nom || '—'}</td>
      <td>${p.domaine || '—'}</td>
      <td style="text-align:center;font-weight:700;color:${p.note_finale >= 14 ? '#059669' : p.note_finale >= 10 ? '#d97706' : '#dc2626'}">${p.note_finale ? p.note_finale + '/20' : '—'}</td>
      <td style="text-align:right">${fmt(p.budget_alloue)} MAD</td>
      <td style="text-align:center">
        <span style="
          padding:2px 8px;border-radius:99px;font-size:10px;font-weight:700;
          background:${{ 'Approuvé': '#d1fae5', 'Rejeté': '#fee2e2', 'En cours': '#ccfbf1', 'Soumis': '#dbeafe', 'Clôturé': '#f1f5f9', 'À améliorer': '#ede9fe' }[p.statut] || '#f1f5f9'};
          color:${{ 'Approuvé': '#065f46', 'Rejeté': '#991b1b', 'En cours': '#0f766e', 'Soumis': '#1e40af', 'Clôturé': '#475569', 'À améliorer': '#5b21b6' }[p.statut] || '#475569'}
        ">${p.statut}</span>
      </td>
    </tr>`).join('');

    const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Rapport Analytique — ProjetInnov'UP</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
    * { margin:0; padding:0; box-sizing:border-box; }
    body { font-family:'Inter',Arial,sans-serif; color:#1e293b; background:#fff; padding:32px; font-size:12px; }
    h1 { font-size:22px; font-weight:800; color:#4f46e5; margin-bottom:4px; }
    .subtitle { color:#64748b; font-size:12px; margin-bottom:24px; }
    .kpi-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:24px; }
    .kpi { background:linear-gradient(135deg,#f8fafc,#f1f5f9); border:1px solid #e2e8f0; border-radius:10px; padding:14px; }
    .kpi-label { font-size:10px; font-weight:600; color:#64748b; text-transform:uppercase; letter-spacing:.05em; margin-bottom:6px; }
    .kpi-value { font-size:20px; font-weight:800; color:#4f46e5; }
    section { margin-bottom:24px; }
    h2 { font-size:13px; font-weight:700; color:#1e293b; margin-bottom:10px; padding-bottom:6px; border-bottom:2px solid #e2e8f0; }
    table { width:100%; border-collapse:collapse; font-size:11px; }
    th { background:#f8fafc; color:#64748b; font-weight:700; text-align:left; padding:8px 10px; border-bottom:1px solid #e2e8f0; font-size:10px; text-transform:uppercase; }
    td { padding:7px 10px; border-bottom:1px solid #f1f5f9; color:#374151; vertical-align:middle; }
    tr:last-child td { border-bottom:none; }
    .footer { margin-top:32px; text-align:center; color:#94a3b8; font-size:10px; border-top:1px solid #e2e8f0; padding-top:12px; }
    .budget-row { display:flex; gap:12px; margin-bottom:12px; }
    .budget-box { flex:1; background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:12px; text-align:center; }
    .budget-box .val { font-size:16px; font-weight:800; margin-bottom:4px; }
    .budget-box .lbl { font-size:10px; color:#64748b; font-weight:600; text-transform:uppercase; }
    @media print {
      body { padding:16px; }
      @page { margin:1.5cm; size:A4; }
    }
  </style>
</head>
<body>
  <h1>📊 Rapport Analytique — ProjetInnov'UP</h1>
  <div class="subtitle">Généré automatiquement le ${date} · Confidentiel</div>

  <div class="kpi-grid">
    <div class="kpi"><div class="kpi-label">Total projets</div><div class="kpi-value">${analytics.totaux.total}</div></div>
    <div class="kpi"><div class="kpi-label">Utilisateurs actifs</div><div class="kpi-value">${analytics.users}</div></div>
    <div class="kpi"><div class="kpi-label">Note moyenne</div><div class="kpi-value">${analytics.avgNote ? Number(analytics.avgNote).toFixed(1) + '/20' : '—'}</div></div>
    <div class="kpi"><div class="kpi-label">Budget alloué</div><div class="kpi-value" style="font-size:14px">${fmt(totalA)} MAD</div></div>
  </div>

  <section>
    <h2>Suivi financier global</h2>
    <div class="budget-row">
      <div class="budget-box"><div class="val" style="color:#4f46e5">${fmt(totalE)} MAD</div><div class="lbl">Budget estimé demandé</div></div>
      <div class="budget-box"><div class="val" style="color:#059669">${fmt(totalA)} MAD</div><div class="lbl">Budget alloué</div></div>
      <div class="budget-box"><div class="val" style="color:#d97706">${fmt(totalD)} MAD</div><div class="lbl">Dépenses réalisées</div></div>
    </div>
  </section>

  <section>
    <h2>Répartition par statut</h2>
    <table>
      <thead><tr><th>Statut</th><th style="text-align:center">Nb projets</th><th style="text-align:center">Pourcentage</th><th>Barre</th></tr></thead>
      <tbody>${statusRows}</tbody>
    </table>
  </section>

  ${analytics.parDomaine.length > 0 ? `
  <section>
    <h2>Répartition par domaine</h2>
    <table>
      <thead><tr><th>Domaine</th><th style="text-align:center">Nb projets</th><th style="text-align:center">Pourcentage</th></tr></thead>
      <tbody>${domaineRows}</tbody>
    </table>
  </section>` : ''}

  ${projects.length > 0 ? `
  <section>
    <h2>Récapitulatif des projets (${projects.length})</h2>
    <table>
      <thead><tr><th>Titre</th><th>Porteur</th><th>Domaine</th><th style="text-align:center">Note</th><th style="text-align:right">Budget alloué</th><th style="text-align:center">Statut</th></tr></thead>
      <tbody>${projectRows}</tbody>
    </table>
  </section>` : ''}

  <div class="footer">
    ProjetInnov'UP — Plateforme de gestion des projets innovants universitaires<br>
    Rapport généré le ${date} — Document confidentiel
  </div>

  <script>window.onload = () => { window.print(); }</script>
</body>
</html>`;

    const win = window.open('', '_blank');
    win.document.write(html);
    win.document.close();
  };

  /* ══ Export TXT (fallback) ══ */
  const exportTXT = () => {
    if (!analytics) return;
    const lines = [
      "RAPPORT ANALYTIQUE — ProjetInnov'UP",
      `Généré le : ${new Date().toLocaleDateString('fr-FR')}`, '',
      '=== KPI ===',
      `Total projets : ${analytics.totaux.total}`,
      `Utilisateurs actifs : ${analytics.users}`,
      `Note moyenne : ${analytics.avgNote ? Number(analytics.avgNote).toFixed(2) : '—'}/20`,
      `Budget alloué : ${fmt(analytics.totaux.budget_alloue)} MAD`,
      `Dépenses : ${fmt(analytics.depTotal)} MAD`, '',
      '=== PAR STATUT ===',
      ...analytics.parStatut.map(s => `${s.statut} : ${s.cnt}`), '',
      '=== PAR DOMAINE ===',
      ...analytics.parDomaine.map(d => `${d.domaine || '—'} : ${d.cnt}`),
    ];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' }));
    a.download = 'rapport_analytique.txt';
    a.click();
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>;
  if (!analytics) return <div className="card empty-state"><i className="ti ti-chart-off" /><p>Données analytiques non disponibles.</p></div>;

  const totalA = Number(analytics.totaux.budget_alloue || 0);
  const totalD = Number(analytics.depTotal || 0);
  const totalE = Number(analytics.totaux.budget_estime || 0);

  return (
    <div className="fade-up">
      <div className="page-header">
        <div>
          <div className="page-title">Tableaux de bord analytiques</div>
          <div className="page-sub">Vue d'ensemble et indicateurs de performance</div>
        </div>
        {/* Export buttons */}
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-primary btn-sm" onClick={exportPDF}>
            <i className="ti ti-file-type-pdf" /> Exporter PDF
          </button>
          <button className="btn btn-outline btn-sm" onClick={exportTXT}>
            <i className="ti ti-download" /> Exporter TXT
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        {[
          { label: 'Total projets',       v: analytics.totaux.total,        color: 'var(--primary)' },
          { label: 'Utilisateurs actifs', v: analytics.users,               color: 'var(--green)' },
          { label: 'Note moyenne',        v: analytics.avgNote ? `${Number(analytics.avgNote).toFixed(1)}/20` : '—', color: 'var(--warning)' },
          { label: 'Budget engagé',       v: `${(totalA / 1000).toFixed(0)}k MAD`, color: 'var(--primary)' },
        ].map(k => (
          <div key={k.label} className="kpi-card" style={{ '--kpi-color': k.color }}>
            <div className="kpi-label">{k.label}</div>
            <div className="kpi-value" style={{ color: k.color }}>{k.v}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        {/* Status distribution */}
        <div className="card">
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 14 }}>Répartition par statut</div>
          {analytics.parStatut.map(s => {
            const pct = analytics.totaux.total ? Math.round((s.cnt / analytics.totaux.total) * 100) : 0;
            return (
              <div key={s.statut} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 }}>
                  <span className={`badge ${statusBadge(s.statut)}`}>{s.statut}</span>
                  <span style={{ fontWeight: 600 }}>{s.cnt} ({pct}%)</span>
                </div>
                <div className="progress"><div className="progress-fill" style={{ width: `${pct}%`, background: 'var(--primary)' }} /></div>
              </div>
            );
          })}
        </div>

        {/* Domain distribution */}
        <div className="card">
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 14 }}>Répartition par domaine</div>
          {analytics.parDomaine.map(d => {
            const pct = analytics.totaux.total ? Math.round((d.cnt / analytics.totaux.total) * 100) : 0;
            return (
              <div key={d.domaine} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 }}>
                  <span>{d.domaine || 'Non défini'}</span>
                  <span style={{ fontWeight: 600 }}>{d.cnt}</span>
                </div>
                <div className="progress"><div className="progress-fill" style={{ width: `${pct}%`, background: 'var(--green)' }} /></div>
              </div>
            );
          })}
          {analytics.parDomaine.length === 0 && <div className="empty-state" style={{ padding: '16px' }}><p>Aucun projet avec domaine défini.</p></div>}
        </div>

        {/* Budget tracking */}
        <div className="card" style={{ gridColumn: '1/-1' }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 14 }}>Suivi financier global</div>
          {[
            { label: 'Budget estimé total demandé', val: totalE, max: totalE, color: 'var(--primary)' },
            { label: 'Budget total alloué',         val: totalA, max: totalE, color: 'var(--green)' },
            { label: 'Dépenses réalisées',          val: totalD, max: totalA, color: 'var(--warning)' },
          ].map(r => {
            const pct = r.max ? Math.min(100, Math.round((r.val / r.max) * 100)) : 0;
            return (
              <div key={r.label} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                  <span style={{ color: 'var(--text)' }}>{r.label}</span>
                  <span style={{ fontWeight: 600, color: r.color }}>{pct}% — {fmt(r.val)} MAD</span>
                </div>
                <div className="progress" style={{ height: 8 }}><div className="progress-fill" style={{ width: `${pct}%`, background: r.color }} /></div>
              </div>
            );
          })}
          <div className="grid-3" style={{ marginTop: 16 }}>
            {[['Estimé', fmt(totalE), 'var(--primary)'], ['Alloué', fmt(totalA), 'var(--green)'], ['Dépensé', fmt(totalD), 'var(--warning)']].map(([l, v, c]) => (
              <div key={l} style={{ padding: '12px', background: 'var(--bg-page)', borderRadius: 8, textAlign: 'center' }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: c }}>{v}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{l} MAD</div>
              </div>
            ))}
          </div>
        </div>

        {/* Projects table */}
        <div className="card" style={{ gridColumn: '1/-1' }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 14 }}>Récapitulatif des projets</div>
          {projects.length === 0
            ? <div className="empty-state"><i className="ti ti-folder-off" /><p>Aucun projet enregistré.</p></div>
            : (
              <div style={{ overflowX: 'auto' }}>
                <table className="table">
                  <thead><tr><th>Projet</th><th>Porteur</th><th>Domaine</th><th>Note</th><th>Alloué</th><th>Dépensé</th><th>Statut</th></tr></thead>
                  <tbody>
                    {projects.map(p => (
                      <tr key={p.id}>
                        <td style={{ fontWeight: 500, maxWidth: 200 }}>{p.titre?.slice(0, 35)}{p.titre?.length > 35 ? '…' : ''}</td>
                        <td style={{ color: 'var(--text-muted)' }}>{p.porteur_nom}</td>
                        <td>{p.domaine || '—'}</td>
                        <td style={{ fontWeight: 700, color: p.note_finale >= 14 ? 'var(--green)' : p.note_finale >= 10 ? 'var(--warning)' : 'var(--danger)' }}>{p.note_finale ? `${p.note_finale}/20` : '—'}</td>
                        <td>{fmt(p.budget_alloue)} MAD</td>
                        <td>{fmt(p.depenses_totales)} MAD</td>
                        <td><span className={`badge ${statusBadge(p.statut)}`}>{p.statut}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          }
        </div>
      </div>
    </div>
  );
}
