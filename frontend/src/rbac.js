/**
 * RBAC Configuration — ProjetInnov'UP
 * Source unique de vérité pour le contrôle d'accès.
 */

/* ─────────────────────────────────────────────────────
   NAV_CONFIG
   Chaque élément déclare explicitement les rôles autorisés.
   Si "roles" est absent → accessible à tous les authentifiés.
───────────────────────────────────────────────────── */
export const NAV_CONFIG = [
  /* ── PRINCIPAL ── */
  { type: 'section', label: 'Principal' },
  {
    key: 'dashboard',
    label: 'Tableau de bord',
    icon: 'ti-layout-dashboard',
    roles: ['enseignant', 'commission', 'admin', 'partenaire'],
  },
  {
    key: 'analytics',
    label: 'Analytique',
    icon: 'ti-chart-bar',
    roles: ['admin', 'commission'],
  },

  /* ── PROJETS ── */
  { type: 'section', label: 'Projets' },
  {
    key: 'projects',
    label: 'Mes projets',
    icon: 'ti-folder',
    roles: ['enseignant'],                 // Admin voit tous les projets via Analytics
  },
  {
    key: 'submit',
    label: 'Soumettre un projet',
    icon: 'ti-circle-plus',
    roles: ['enseignant'],
  },
  {
    key: 'evaluation',
    label: 'Évaluation',
    icon: 'ti-checklist',
    roles: ['commission'],                 // Admin évalue depuis le panel Admin
  },

  /* ── GESTION ── */
  { type: 'section', label: 'Gestion' },
  {
    key: 'financement',
    label: 'Financement',
    icon: 'ti-coin',
    roles: ['admin', 'commission'],
  },
  {
    key: 'partenaires',
    label: 'Partenaires',
    icon: 'ti-users',
    roles: ['enseignant', 'commission', 'admin', 'partenaire'],
  },

  /* ── COMPTE ── */
  { type: 'section', label: 'Compte' },
  {
    key: 'notifications',
    label: 'Notifications',
    icon: 'ti-bell',
    roles: ['enseignant', 'commission', 'admin', 'partenaire'],
  },
  {
    key: 'messages',
    label: 'Messages',
    icon: 'ti-mail',
    roles: ['enseignant', 'commission', 'admin', 'partenaire'],
  },
  {
    key: 'profil',
    label: 'Mon profil',
    icon: 'ti-user',
    roles: ['enseignant', 'commission', 'admin', 'partenaire'],
  },
  {
    key: 'admin',
    label: 'Administration',
    icon: 'ti-settings',
    roles: ['admin'],
  },
];

/* ─────────────────────────────────────────────────────
   PAGE_ACCESS
   Définit quels rôles peuvent accéder à quelle page.
   Utilisé pour la protection côté rendu (ProtectedPage).
───────────────────────────────────────────────────── */
export const PAGE_ACCESS = {
  dashboard:     ['enseignant', 'commission', 'admin', 'partenaire'],
  analytics:     ['admin', 'commission'],
  projects:      ['enseignant'],
  submit:        ['enseignant'],
  evaluation:    ['commission'],
  financement:   ['admin', 'commission'],
  partenaires:   ['enseignant', 'commission', 'admin', 'partenaire'],
  notifications: ['enseignant', 'commission', 'admin', 'partenaire'],
  messages:      ['enseignant', 'commission', 'admin', 'partenaire'],
  profil:        ['enseignant', 'commission', 'admin', 'partenaire'],
  admin:         ['admin'],
};

/* ─────────────────────────────────────────────────────
   DEFAULT_PAGE
   Page d'atterrissage par défaut selon le rôle.
───────────────────────────────────────────────────── */
export const DEFAULT_PAGE = {
  enseignant:  'dashboard',
  commission:  'evaluation',
  admin:       'dashboard',
  partenaire:  'partenaires',
};

/* ─────────────────────────────────────────────────────
   Helpers
───────────────────────────────────────────────────── */

/** Vérifie si un rôle peut accéder à une page donnée */
export function canAccess(role, pageKey) {
  const allowed = PAGE_ACCESS[pageKey];
  if (!allowed) return false;
  return allowed.includes(role);
}

/** Filtre la nav pour ne montrer que les items du rôle */
export function getNavForRole(role) {
  const result = [];
  let lastSection = null;
  let sectionHasItems = false;

  for (const item of NAV_CONFIG) {
    if (item.type === 'section') {
      lastSection = item;
      sectionHasItems = false;
    } else {
      if (item.roles.includes(role)) {
        if (lastSection && !sectionHasItems) {
          result.push(lastSection);
          sectionHasItems = true;
        }
        result.push(item);
      }
    }
  }
  return result;
}
