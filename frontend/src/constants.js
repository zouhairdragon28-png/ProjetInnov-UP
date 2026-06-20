/* Shared constants — no mock data */
/* Vite proxy (dev) and Nginx (prod) both handle /api → localhost:3001 */
export const API = '/api';
export const UPLOAD_URL = '/uploads';


export const STATUTS = {
  BROUILLON: 'Brouillon', SOUMIS: 'Soumis', EXAMEN: "En cours d'examen",
  APPROUVE: 'Approuvé', REJETE: 'Rejeté', AMELIORER: 'À améliorer',
  REVISION: 'En révision', EN_COURS: 'En cours', CLOTURE: 'Clôturé',
};

export const ROLES = {
  ENSEIGNANT: 'enseignant', COMMISSION: 'commission',
  ADMIN: 'admin', PARTENAIRE: 'partenaire',
};

export const CRITERES = [
  { key: 'score_innovation',  label: 'Innovation & originalité',   poids: 30 },
  { key: 'score_faisabilite', label: 'Faisabilité technique',       poids: 25 },
  { key: 'score_impact',      label: 'Impact académique/social',    poids: 25 },
  { key: 'score_budget',      label: 'Pertinence du budget',        poids: 20 },
];

export const DOMAINES = ['IA', 'IoT', 'NLP', 'EdTech', 'Data', 'Cybersécurité', 'Blockchain', 'RA/VR', 'Biotech', 'Autre'];
export const DEPARTEMENTS = ['Informatique', 'Mathématiques', 'Physique', 'Chimie', 'Biologie', 'Sciences Économiques', 'Droit', 'Médecine', 'Ingénierie', 'Autre'];

export const fmt = (n) => Number(n || 0).toLocaleString('fr-MA');

export const statusBadge = (s) => {
  const m = {
    'Brouillon':          'badge-gray',
    'Soumis':             'badge-blue',
    "En cours d'examen":  'badge-orange',
    'Approuvé':           'badge-green',
    'Rejeté':             'badge-red',
    'À améliorer':        'badge-purple',
    'En révision':        'badge-purple',
    'En cours':           'badge-teal',
    'Clôturé':            'badge-gray',
  };
  return m[s] || 'badge-gray';
};

export const roleBadge = (r) => ({ enseignant: 'badge-blue', commission: 'badge-purple', admin: 'badge-orange', partenaire: 'badge-teal' }[r] || 'badge-gray');

/* Token helpers */
export const getToken  = ()    => localStorage.getItem('innov_token');
export const setToken  = (t)   => localStorage.setItem('innov_token', t);
export const clearToken = ()   => localStorage.removeItem('innov_token');

/* Authenticated fetch — with friendly network error handling */
export async function apiFetch(path, opts = {}) {
  const token = getToken();
  let res;
  
  const headers = {
    Authorization: token ? `Bearer ${token}` : undefined,
    ...opts.headers,
  };
  if (!(opts.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  try {
    res = await fetch(`${API}${path}`, {
      ...opts,
      headers,
      body: opts.body instanceof FormData
        ? opts.body
        : (opts.body ? JSON.stringify(opts.body) : undefined),
    });
  } catch {
    throw new Error('⚠️ Serveur injoignable. Assurez-vous que le backend est démarré (port 3001) et que XAMPP MySQL est actif.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Erreur serveur');
  return data;
}
