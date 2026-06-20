/**
 * ProtectedPage — Garde de page côté rendu (client-side)
 *
 * Remplace l'équivalent de <ProtectedRoute> de react-router-dom
 * pour une architecture sans routeur URL (page state).
 *
 * Usage :
 *   <ProtectedPage pageKey="admin" role={user.role} onRedirect={setPage}>
 *     <AdminPage />
 *   </ProtectedPage>
 */
import { useEffect } from 'react';
import { canAccess, DEFAULT_PAGE } from '../rbac.js';

export default function ProtectedPage({ pageKey, role, onRedirect, children }) {
  const allowed = canAccess(role, pageKey);

  useEffect(() => {
    if (!allowed) {
      // Redirection silencieuse vers la page par défaut du rôle
      const fallback = DEFAULT_PAGE[role] || 'dashboard';
      onRedirect(fallback);
    }
  }, [allowed, role, pageKey, onRedirect]);

  if (!allowed) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', minHeight: '60vh', gap: 12,
        color: 'var(--text-muted)',
      }}>
        <i className="ti ti-lock" style={{ fontSize: 48, color: 'var(--border)' }} />
        <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-h)' }}>Accès refusé</div>
        <div style={{ fontSize: 13 }}>Vous n'avez pas les permissions pour accéder à cette page.</div>
        <div style={{ fontSize: 11, background: 'var(--bg-page)', padding: '4px 12px', borderRadius: 99 }}>
          Rôle actuel : <strong>{role}</strong>
        </div>
      </div>
    );
  }

  return children;
}
