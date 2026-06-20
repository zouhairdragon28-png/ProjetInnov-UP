-- =====================================================
--  ProjetInnov'UP — Base de données MySQL (XAMPP)
--  Importer via phpMyAdmin : http://localhost/phpmyadmin
-- =====================================================

CREATE DATABASE IF NOT EXISTS projetinnov_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE projetinnov_db;

-- ── Utilisateurs ──────────────────────────────────
CREATE TABLE IF NOT EXISTS utilisateurs (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nom           VARCHAR(150) NOT NULL,
  email         VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('enseignant','commission','admin','partenaire') NOT NULL DEFAULT 'enseignant',
  titre         VARCHAR(200),
  departement   VARCHAR(200),
  expertise     JSON,
  publications  INT DEFAULT 0,
  telephone     VARCHAR(30),
  actif         BOOLEAN DEFAULT TRUE,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── Projets ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS projets (
  id                      INT AUTO_INCREMENT PRIMARY KEY,
  titre                   VARCHAR(255) NOT NULL,
  resume                  TEXT NOT NULL,
  porteur_id              INT NOT NULL,
  budget_estime           DECIMAL(14,2) DEFAULT 0,
  budget_alloue           DECIMAL(14,2) DEFAULT 0,
  calendrier              VARCHAR(100),
  statut                  ENUM('Brouillon','Soumis','En cours d''examen','Approuvé','Rejeté','À améliorer','En révision','En cours','Clôturé') DEFAULT 'Brouillon',
  domaine                 VARCHAR(100),
  avancement              TINYINT DEFAULT 0,
  note_finale             DECIMAL(5,2),
  commentaire_commission  TEXT,
  fichier_chemin          VARCHAR(255),
  partenaires_potentiels  TEXT,
  date_soumission         TIMESTAMP NULL,
  created_at              TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at              TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (porteur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
);

-- ── Évaluations ───────────────────────────────────
CREATE TABLE IF NOT EXISTS evaluations (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  projet_id        INT NOT NULL,
  evaluateur_id    INT NOT NULL,
  score_innovation DECIMAL(4,2) DEFAULT 0,
  score_faisabilite DECIMAL(4,2) DEFAULT 0,
  score_impact     DECIMAL(4,2) DEFAULT 0,
  score_budget     DECIMAL(4,2) DEFAULT 0,
  note_finale      DECIMAL(5,2),
  decision         ENUM('Approuvé','Rejeté','À améliorer') NOT NULL,
  commentaires     TEXT,
  budget_propose   DECIMAL(14,2) DEFAULT 0,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (projet_id) REFERENCES projets(id) ON DELETE CASCADE,
  FOREIGN KEY (evaluateur_id) REFERENCES utilisateurs(id)
);

-- ── Dépenses ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS depenses (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  projet_id   INT NOT NULL,
  montant     DECIMAL(14,2) NOT NULL,
  description VARCHAR(255),
  categorie   VARCHAR(100),
  date_depense DATE,
  saisi_par   INT,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (projet_id) REFERENCES projets(id) ON DELETE CASCADE,
  FOREIGN KEY (saisi_par) REFERENCES utilisateurs(id) ON DELETE SET NULL
);

-- ── Livrables ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS livrables (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  projet_id     INT NOT NULL,
  titre         VARCHAR(255) NOT NULL,
  fichier_chemin VARCHAR(255),
  statut        ENUM('En attente','Soumis','Validé','Rejeté') DEFAULT 'En attente',
  uploaded_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (projet_id) REFERENCES projets(id) ON DELETE CASCADE
);

-- ── Partenaires ───────────────────────────────────
CREATE TABLE IF NOT EXISTS partenaires (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  utilisateur_id INT,
  nom            VARCHAR(150) NOT NULL,
  type           ENUM('Industriel','Académique','Startup','Institutionnel') NOT NULL,
  domaines       JSON,
  description    TEXT,
  contact_email  VARCHAR(150),
  ville          VARCHAR(100),
  site_web       VARCHAR(255),
  actif          BOOLEAN DEFAULT TRUE,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE SET NULL
);

-- ── Notifications ─────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  utilisateur_id INT NOT NULL,
  message        TEXT NOT NULL,
  type           ENUM('success','warning','info','error') DEFAULT 'info',
  lu             BOOLEAN DEFAULT FALSE,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
);

-- ── Messages internes ─────────────────────────────
CREATE TABLE IF NOT EXISTS messages (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  expediteur_id  INT NOT NULL,
  destinataire_id INT NOT NULL,
  sujet          VARCHAR(255) NOT NULL,
  corps          TEXT NOT NULL,
  lu             BOOLEAN DEFAULT FALSE,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (expediteur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE,
  FOREIGN KEY (destinataire_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
);

-- ── Collaborations ────────────────────────────────
CREATE TABLE IF NOT EXISTS collaborations (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  projet_id    INT NOT NULL,
  partenaire_id INT NOT NULL,
  statut       ENUM('En attente','Accepté','Refusé') DEFAULT 'En attente',
  message      TEXT,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (projet_id) REFERENCES projets(id) ON DELETE CASCADE,
  FOREIGN KEY (partenaire_id) REFERENCES partenaires(id) ON DELETE CASCADE
);
