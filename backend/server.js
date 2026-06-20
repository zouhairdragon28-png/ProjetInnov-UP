require('dotenv').config();
const express   = require('express');
const cors      = require('cors');
const bcrypt    = require('bcryptjs');
const jwt       = require('jsonwebtoken');
const mysql     = require('mysql2/promise');
const multer    = require('multer');
const path      = require('path');
const fs        = require('fs');
const speakeasy = require('speakeasy');
const QRCode    = require('qrcode');

const app  = express();
const PORT = process.env.PORT || 3001;
const JWT  = process.env.JWT_SECRET || 'projetinnov_secret_2025';

/* ── Uploads dir ── */
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename:    (_, f, cb)  => cb(null, Date.now() + '-' + f.originalname),
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

/* ── Middleware ── */
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (Postman, curl, etc.) and all localhost origins
    if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(express.json());
app.use('/uploads', express.static(uploadDir));

/* ════════════════════════════════════════
   AUTO-SETUP DATABASE (crée DB + tables)
════════════════════════════════════════ */
const DB_NAME = process.env.DB_NAME || 'projetinnov_db';

async function setupDatabase() {
  // 1. Connect WITHOUT database to create it
  const setup = await mysql.createConnection({
    host:     process.env.DB_HOST || 'localhost',
    user:     process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    charset:  'utf8mb4',
  });

  await setup.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await setup.query(`USE \`${DB_NAME}\``);

  // 2. Create all tables
  const tables = [
    `CREATE TABLE IF NOT EXISTS utilisateurs (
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
      totp_secret   VARCHAR(255) DEFAULT NULL,
      totp_enabled  BOOLEAN DEFAULT FALSE,
      created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS projets (
      id                     INT AUTO_INCREMENT PRIMARY KEY,
      titre                  VARCHAR(255) NOT NULL,
      resume                 TEXT NOT NULL,
      porteur_id             INT NOT NULL,
      budget_estime          DECIMAL(14,2) DEFAULT 0,
      budget_alloue          DECIMAL(14,2) DEFAULT 0,
      calendrier             VARCHAR(100),
      statut                 VARCHAR(50) DEFAULT 'Soumis',
      domaine                VARCHAR(100),
      avancement             TINYINT DEFAULT 0,
      note_finale            DECIMAL(5,2),
      commentaire_commission TEXT,
      fichier_chemin         VARCHAR(255),
      partenaires_potentiels TEXT,
      date_soumission        TIMESTAMP NULL,
      created_at             TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at             TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (porteur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS evaluations (
      id                INT AUTO_INCREMENT PRIMARY KEY,
      projet_id         INT NOT NULL,
      evaluateur_id     INT NOT NULL,
      score_innovation  DECIMAL(4,2) DEFAULT 0,
      score_faisabilite DECIMAL(4,2) DEFAULT 0,
      score_impact      DECIMAL(4,2) DEFAULT 0,
      score_budget      DECIMAL(4,2) DEFAULT 0,
      note_finale       DECIMAL(5,2),
      decision          VARCHAR(50) NOT NULL,
      commentaires      TEXT,
      budget_propose    DECIMAL(14,2) DEFAULT 0,
      created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (projet_id) REFERENCES projets(id) ON DELETE CASCADE,
      FOREIGN KEY (evaluateur_id) REFERENCES utilisateurs(id)
    )`,
    `CREATE TABLE IF NOT EXISTS depenses (
      id           INT AUTO_INCREMENT PRIMARY KEY,
      projet_id    INT NOT NULL,
      montant      DECIMAL(14,2) NOT NULL,
      description  VARCHAR(255),
      categorie    VARCHAR(100),
      date_depense DATE,
      saisi_par    INT,
      created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (projet_id) REFERENCES projets(id) ON DELETE CASCADE,
      FOREIGN KEY (saisi_par) REFERENCES utilisateurs(id) ON DELETE SET NULL
    )`,
    `CREATE TABLE IF NOT EXISTS livrables (
      id             INT AUTO_INCREMENT PRIMARY KEY,
      projet_id      INT NOT NULL,
      titre          VARCHAR(255) NOT NULL,
      fichier_chemin VARCHAR(255),
      statut         VARCHAR(50) DEFAULT 'En attente',
      uploaded_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (projet_id) REFERENCES projets(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS partenaires (
      id             INT AUTO_INCREMENT PRIMARY KEY,
      utilisateur_id INT,
      nom            VARCHAR(150) NOT NULL,
      type           VARCHAR(50) NOT NULL,
      domaines       JSON,
      description    TEXT,
      contact_email  VARCHAR(150),
      ville          VARCHAR(100),
      site_web       VARCHAR(255),
      actif          BOOLEAN DEFAULT TRUE,
      created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE SET NULL
    )`,
    `CREATE TABLE IF NOT EXISTS notifications (
      id             INT AUTO_INCREMENT PRIMARY KEY,
      utilisateur_id INT NOT NULL,
      message        TEXT NOT NULL,
      type           VARCHAR(20) DEFAULT 'info',
      lu             BOOLEAN DEFAULT FALSE,
      created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS messages (
      id              INT AUTO_INCREMENT PRIMARY KEY,
      expediteur_id   INT NOT NULL,
      destinataire_id INT NOT NULL,
      sujet           VARCHAR(255) NOT NULL,
      corps           TEXT NOT NULL,
      lu              BOOLEAN DEFAULT FALSE,
      created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (expediteur_id)   REFERENCES utilisateurs(id) ON DELETE CASCADE,
      FOREIGN KEY (destinataire_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS collaborations (
      id            INT AUTO_INCREMENT PRIMARY KEY,
      projet_id     INT NOT NULL,
      partenaire_id INT NOT NULL,
      statut        VARCHAR(50) DEFAULT 'En attente',
      message       TEXT,
      created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (projet_id)     REFERENCES projets(id) ON DELETE CASCADE,
      FOREIGN KEY (partenaire_id) REFERENCES partenaires(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS commentaires (
      id          INT AUTO_INCREMENT PRIMARY KEY,
      projet_id   INT NOT NULL,
      auteur_id   INT NOT NULL,
      contenu     TEXT NOT NULL,
      created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (projet_id) REFERENCES projets(id) ON DELETE CASCADE,
      FOREIGN KEY (auteur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
    )`,
  ];

  for (const sql of tables) {
    await setup.query(sql);
  }

  // ── Migrations : ajouter les colonnes 2FA si elles n'existent pas ──
  const migrate = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: DB_NAME,
    charset:  'utf8mb4',
  });
  const migrations = [
    `ALTER TABLE utilisateurs ADD COLUMN IF NOT EXISTS totp_secret  VARCHAR(255) DEFAULT NULL`,
    `ALTER TABLE utilisateurs ADD COLUMN IF NOT EXISTS totp_enabled BOOLEAN DEFAULT FALSE`,
  ];
  for (const m of migrations) {
    await migrate.query(m).catch(() => {}); // ignore si déjà existante
  }
  await migrate.end();

  // ── Seeding des partenaires premium marocains par défaut ──
  const seedConn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: DB_NAME,
    charset:  'utf8mb4',
  });
  try {
    const [rows] = await seedConn.query('SELECT COUNT(*) as count FROM partenaires');
    if (rows[0].count === 0) {
      console.log('🌱 Seeding de partenaires premium marocains...');
      const defaultPartners = [
        {
          nom: 'OCP Solutions',
          type: 'Industriel',
          domaines: JSON.stringify(['Smart Farming', 'CleanTech', 'Agriculture', 'IoT']),
          description: 'Filiale digitale et d\'innovation technologique du groupe OCP, dédiée à la transformation numérique industrielle et à l\'intégration de solutions technologiques vertes.',
          contact_email: 'contact@ocpsolutions.ma',
          ville: 'Casablanca',
          site_web: 'www.ocpgroup.ma'
        },
        {
          nom: 'Université Mohammed VI Polytechnique (UM6P)',
          type: 'Académique',
          domaines: JSON.stringify(['R&D appliquée', 'IA', 'Énergie Solaire', 'Biotech']),
          description: 'Institution académique marocaine d\'excellence axée sur la recherche appliquée, l\'innovation de pointe et le développement durable.',
          contact_email: 'research@um6p.ma',
          ville: 'Benguerir',
          site_web: 'www.um6p.ma'
        },
        {
          nom: 'Masen (Moroccan Agency for Sustainable Energy)',
          type: 'Institutionnel',
          domaines: JSON.stringify(['Énergies Renouvelables', 'Solaire', 'Éolien', 'Hydrogène Vert']),
          description: 'Agence nationale chargée de piloter et de valoriser les ressources renouvelables du Royaume du Maroc à travers des projets énergétiques de classe mondiale.',
          contact_email: 'info@masen.ma',
          ville: 'Rabat',
          site_web: 'www.masen.ma'
        },
        {
          nom: 'Morocco AI Association',
          type: 'Startup',
          domaines: JSON.stringify(['Intelligence Artificielle', 'Machine Learning', 'Big Data']),
          description: 'Réseau marocain dynamique favorisant le partage de compétences, de recherches et d\'initiatives industrielles dans le secteur de l\'IA.',
          contact_email: 'hello@morocco.ai',
          ville: 'Rabat',
          site_web: 'www.morocco.ai'
        },
        {
          nom: 'HPS (Hightech Payment Systems)',
          type: 'Industriel',
          domaines: JSON.stringify(['FinTech', 'Paiement Électronique', 'Cybersécurité']),
          description: 'Leader international dans la fourniture de solutions de paiement électronique et de transactions sécurisées pour le secteur financier et commercial.',
          contact_email: 'contact@hps-worldwide.com',
          ville: 'Casablanca',
          site_web: 'www.hps-worldwide.com'
        },
        {
          nom: 'CDG Invest (212Foundry)',
          type: 'Institutionnel',
          domaines: JSON.stringify(['Capital-Investissement', 'Accompagnement Startup', 'Innovation']),
          description: 'Branche investissement du Groupe CDG finançant et accompagnant les startups marocaines innovantes à fort potentiel de croissance internationale.',
          contact_email: 'invest@cdg.ma',
          ville: 'Casablanca',
          site_web: 'www.cdginvest.ma'
        }
      ];
      for (const p of defaultPartners) {
        await seedConn.query(
          'INSERT INTO partenaires (nom, type, domaines, description, contact_email, ville, site_web) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [p.nom, p.type, p.domaines, p.description, p.contact_email, p.ville, p.site_web]
        );
      }
      console.log('✓ Seeding des partenaires terminé avec succès !');
    }
  } catch (err) {
    console.error('⚠️ Erreur lors du seeding des partenaires :', err);
  } finally {
    await seedConn.end();
  }

  console.log(`✅ Base de données "${DB_NAME}" prête.`);
}


/* ── DB Pool (with database) ── */
let pool;

async function startServer() {
  try {
    await setupDatabase();
  } catch (e) {
    console.error('❌ Erreur setup DB:', e.message);
    console.error('   → Vérifiez que XAMPP MySQL est démarré.');
    process.exit(1);
  }

  pool = mysql.createPool({
    host:               process.env.DB_HOST || 'localhost',
    user:               process.env.DB_USER || 'root',
    password:           process.env.DB_PASS || '',
    database:           DB_NAME,
    waitForConnections: true,
    connectionLimit:    10,
    timezone:           '+00:00',
    charset:            'utf8mb4',
  });

  /* ── Auth Guard ── */
  const auth = (roles = []) => async (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Non authentifié' });
    try {
      req.user = jwt.verify(token, JWT);
      if (roles.length && !roles.includes(req.user.role))
        return res.status(403).json({ error: 'Accès refusé' });
      next();
    } catch { res.status(401).json({ error: 'Token invalide ou expiré' }); }
  };

  const notif = async (uid, message, type = 'info') => {
    await pool.execute(
      'INSERT INTO notifications (utilisateur_id, message, type) VALUES (?,?,?)',
      [uid, message, type]
    ).catch(() => {});
  };

  /* ════════════════════════════════════════ AUTH ══ */
  app.post('/api/auth/register', async (req, res) => {
    const { nom, email, password, titre, departement } = req.body;
    if (!nom || !email || !password) return res.status(400).json({ error: 'Nom, email et mot de passe requis' });
    if (password.length < 6) return res.status(400).json({ error: 'Mot de passe : 6 caractères minimum' });
    try {
      const [ex] = await pool.execute('SELECT id FROM utilisateurs WHERE email=?', [email]);
      if (ex.length) return res.status(409).json({ error: 'Cet email est déjà utilisé' });

      // Premier utilisateur inscrit = Administrateur automatiquement
      const [countRows] = await pool.execute('SELECT COUNT(*) as cnt FROM utilisateurs');
      const isFirst = countRows[0].cnt === 0;
      const finalRole = isFirst ? 'admin' : (req.body.role || 'enseignant');

      const hash = await bcrypt.hash(password, 10);
      const [r]  = await pool.execute(
        'INSERT INTO utilisateurs (nom,email,password_hash,role,titre,departement) VALUES (?,?,?,?,?,?)',
        [nom, email, hash, finalRole, titre||null, departement||null]
      );
      if (isFirst) {
        await notif(r.insertId, `Bienvenue Administrateur ! Vous êtes le premier utilisateur — accès complet accordé.`, 'success');
      } else {
        await notif(r.insertId, `Bienvenue sur ProjetInnov'UP, ${nom} !`, 'success');
      }
      const token = jwt.sign({ id: r.insertId, nom, email, role: finalRole }, JWT, { expiresIn: '7d' });
      res.status(201).json({ token, user: { id: r.insertId, nom, email, role: finalRole, titre: titre||'', departement: departement||'' } });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email et mot de passe requis' });
    try {
      const [rows] = await pool.execute('SELECT * FROM utilisateurs WHERE email=? AND actif=TRUE', [email]);
      if (!rows.length) return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
      const u = rows[0];
      if (!await bcrypt.compare(password, u.password_hash))
        return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
      const token = jwt.sign({ id: u.id, nom: u.nom, email: u.email, role: u.role }, JWT, { expiresIn: '7d' });
      res.json({ token, user: { id: u.id, nom: u.nom, email: u.email, role: u.role, titre: u.titre, departement: u.departement, expertise: u.expertise, publications: u.publications } });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  app.get('/api/auth/me', auth(), async (req, res) => {
    const [rows] = await pool.execute(
      'SELECT id,nom,email,role,titre,departement,expertise,publications,created_at FROM utilisateurs WHERE id=?',
      [req.user.id]
    );
    rows.length ? res.json(rows[0]) : res.status(404).json({ error: 'Introuvable' });
  });

  /* ════════════════════════════════════════ PROJECTS ══ */
  app.get('/api/projects', auth(), async (req, res) => {
    try {
      let q = `SELECT p.*, u.nom as porteur_nom,
        (SELECT COALESCE(SUM(d.montant),0) FROM depenses d WHERE d.projet_id=p.id) as depenses_totales
        FROM projets p JOIN utilisateurs u ON p.porteur_id=u.id WHERE 1=1`;
      const params = [];
      if (req.user.role === 'enseignant') { q += ' AND p.porteur_id=?'; params.push(req.user.id); }
      if (req.query.statut) { q += ' AND p.statut=?'; params.push(req.query.statut); }
      if (req.query.domaine) { q += ' AND p.domaine=?'; params.push(req.query.domaine); }
      q += ' ORDER BY p.created_at DESC';
      const [rows] = await pool.execute(q, params);
      res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  app.get('/api/projects/:id', auth(), async (req, res) => {
    try {
      const [rows] = await pool.execute(
        `SELECT p.*, u.nom as porteur_nom, u.email as porteur_email,
         (SELECT COALESCE(SUM(d.montant),0) FROM depenses d WHERE d.projet_id=p.id) as depenses_totales
         FROM projets p JOIN utilisateurs u ON p.porteur_id=u.id WHERE p.id=?`, [req.params.id]);
      if (!rows.length) return res.status(404).json({ error: 'Projet introuvable' });
      const [liv] = await pool.execute('SELECT * FROM livrables WHERE projet_id=?', [req.params.id]);
      const [dep] = await pool.execute('SELECT * FROM depenses WHERE projet_id=? ORDER BY date_depense DESC', [req.params.id]);
      res.json({ ...rows[0], livrables: liv, depenses: dep });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  app.post('/api/projects', auth(['enseignant']), upload.single('fichier'), async (req, res) => {
    console.log('--- DEBUG SUBMIT PROJECT ---');
    console.log('Headers:', req.headers);
    console.log('Body:', req.body);
    console.log('File:', req.file);
    const { titre, resume, budget_estime, calendrier, domaine, partenaires_potentiels } = req.body;
    if (!titre || !resume) return res.status(400).json({ error: 'Titre et résumé requis' });
    try {
      const [r] = await pool.execute(
        'INSERT INTO projets (titre,resume,porteur_id,budget_estime,calendrier,domaine,partenaires_potentiels,fichier_chemin,statut,date_soumission) VALUES (?,?,?,?,?,?,?,?,?,NOW())',
        [titre, resume, req.user.id, budget_estime||0, calendrier, domaine, partenaires_potentiels, req.file?.filename||null, 'Soumis']
      );
      await notif(req.user.id, `Votre projet «${titre}» a été soumis avec succès.`, 'success');
      const [comm] = await pool.execute("SELECT id FROM utilisateurs WHERE role='commission' AND actif=TRUE");
      for (const c of comm) await notif(c.id, `Nouveau projet à évaluer : «${titre}»`, 'info');
      res.status(201).json({ id: r.insertId, message: 'Projet soumis' });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  app.put('/api/projects/:id/evaluate', auth(['commission','admin']), async (req, res) => {
    const { decision, score_innovation, score_faisabilite, score_impact, score_budget, note_finale, commentaires, budget_propose } = req.body;
    if (!decision || !['Approuvé', 'Rejeté', 'À améliorer'].includes(decision)) {
      return res.status(400).json({ error: 'Décision d\'évaluation invalide ou manquante.' });
    }
    try {
      await pool.execute(
        'INSERT INTO evaluations (projet_id,evaluateur_id,score_innovation,score_faisabilite,score_impact,score_budget,note_finale,decision,commentaires,budget_propose) VALUES (?,?,?,?,?,?,?,?,?,?)',
        [req.params.id, req.user.id, score_innovation||0, score_faisabilite||0, score_impact||0, score_budget||0, note_finale, decision, commentaires, budget_propose||0]
      );
      await pool.execute(
        'UPDATE projets SET statut=?,note_finale=?,budget_alloue=?,commentaire_commission=? WHERE id=?',
        [decision, note_finale, budget_propose||0, commentaires, req.params.id]
      );
      const [p] = await pool.execute('SELECT porteur_id, titre FROM projets WHERE id=?', [req.params.id]);
      if (p.length) await notif(p[0].porteur_id, `Votre projet «${p[0].titre}» : ${decision}`, decision === 'Approuvé' ? 'success' : decision === 'Rejeté' ? 'error' : 'warning');
      res.json({ message: 'Évaluation enregistrée' });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  app.put('/api/projects/:id/demarrer', auth(['enseignant','admin']), async (req, res) => {
    try {
      await pool.execute("UPDATE projets SET statut='En cours' WHERE id=?", [req.params.id]);
      const [p] = await pool.execute('SELECT porteur_id, titre FROM projets WHERE id=?', [req.params.id]);
      if (p.length) await notif(p[0].porteur_id, `Votre projet «${p[0].titre}» a démarré et est maintenant en cours.`, 'success');
      res.json({ message: 'Projet démarré' });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  app.put('/api/projects/:id/cloture', auth(['admin']), async (req, res) => {
    await pool.execute("UPDATE projets SET statut='Clôturé', avancement=100 WHERE id=?", [req.params.id]);
    res.json({ message: 'Projet clôturé' });
  });

  app.put('/api/projects/:id/avancement', auth(['enseignant','admin']), async (req, res) => {
    await pool.execute('UPDATE projets SET avancement=? WHERE id=?', [req.body.avancement, req.params.id]);
    res.json({ message: 'Avancement mis à jour' });
  });

  /* ════════════════════════════════════════ DÉPENSES ══ */
  app.post('/api/projects/:id/depenses', auth(), async (req, res) => {
    const { montant, description, categorie, date_depense } = req.body;
    if (!montant || Number(montant) <= 0) return res.status(400).json({ error: 'Montant invalide' });
    try {
      await pool.execute(
        'INSERT INTO depenses (projet_id,montant,description,categorie,date_depense,saisi_par) VALUES (?,?,?,?,?,?)',
        [req.params.id, montant, description, categorie, date_depense || new Date().toISOString().slice(0,10), req.user.id]
      );
      const [p] = await pool.execute('SELECT budget_alloue, titre, porteur_id FROM projets WHERE id=?', [req.params.id]);
      if (p.length) {
        const [s] = await pool.execute('SELECT SUM(montant) as total FROM depenses WHERE projet_id=?', [req.params.id]);
        const tot = Number(s[0].total || 0);
        if (tot > Number(p[0].budget_alloue) * 0.9)
          await notif(p[0].porteur_id, `Budget «${p[0].titre}» à ${Math.round(tot/p[0].budget_alloue*100)}% consommé`, 'warning');
      }
      res.status(201).json({ message: 'Dépense ajoutée' });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  /* ════════════════════════════════════════ LIVRABLES ══ */
  app.post('/api/projects/:id/livrables', auth(['enseignant']), upload.single('fichier'), async (req, res) => {
    const { titre } = req.body;
    await pool.execute('INSERT INTO livrables (projet_id,titre,fichier_chemin) VALUES (?,?,?)',
      [req.params.id, titre, req.file?.filename||null]);
    res.status(201).json({ message: 'Livrable ajouté' });
  });

  /* ════════════════════════════════════════ PARTENAIRES ══ */
  app.get('/api/partners', auth(), async (req, res) => {
    const [rows] = await pool.execute('SELECT * FROM partenaires WHERE actif=TRUE ORDER BY nom');
    res.json(rows);
  });

  app.post('/api/partners', auth(['partenaire','admin','enseignant']), async (req, res) => {
    const { nom, type, domaines, description, contact_email, ville, site_web } = req.body;
    if (!nom || !type) return res.status(400).json({ error: 'Nom et type requis' });
    const [r] = await pool.execute(
      'INSERT INTO partenaires (utilisateur_id,nom,type,domaines,description,contact_email,ville,site_web) VALUES (?,?,?,?,?,?,?,?)',
      [req.user.id, nom, type, JSON.stringify(domaines||[]), description, contact_email, ville, site_web]
    );
    res.status(201).json({ id: r.insertId });
  });

  /* ════════════════════════════════════════ NOTIFICATIONS ══ */
  app.get('/api/notifications', auth(), async (req, res) => {
    const [rows] = await pool.execute(
      'SELECT * FROM notifications WHERE utilisateur_id=? ORDER BY created_at DESC LIMIT 50', [req.user.id]);
    res.json(rows);
  });
  app.put('/api/notifications/:id/lu', auth(), async (req, res) => {
    await pool.execute('UPDATE notifications SET lu=TRUE WHERE id=? AND utilisateur_id=?', [req.params.id, req.user.id]);
    res.json({ ok: true });
  });
  app.put('/api/notifications/all/lu', auth(), async (req, res) => {
    await pool.execute('UPDATE notifications SET lu=TRUE WHERE utilisateur_id=?', [req.user.id]);
    res.json({ ok: true });
  });
  app.delete('/api/notifications/:id', auth(), async (req, res) => {
    await pool.execute('DELETE FROM notifications WHERE id=? AND utilisateur_id=?', [req.params.id, req.user.id]);
    res.json({ ok: true });
  });

  /* ════════════════════════════════════════ MESSAGES ══ */
  app.get('/api/messages', auth(), async (req, res) => {
    const [rows] = await pool.execute(
      `SELECT m.*, u.nom as expediteur_nom FROM messages m
       JOIN utilisateurs u ON m.expediteur_id=u.id
       WHERE m.destinataire_id=? ORDER BY m.created_at DESC`, [req.user.id]);
    res.json(rows);
  });
  app.post('/api/messages', auth(), async (req, res) => {
    const { destinataire_id, sujet, corps } = req.body;
    if (!destinataire_id || !sujet || !corps) return res.status(400).json({ error: 'Champs manquants' });
    await pool.execute('INSERT INTO messages (expediteur_id,destinataire_id,sujet,corps) VALUES (?,?,?,?)',
      [req.user.id, destinataire_id, sujet, corps]);
    await notif(destinataire_id, `Nouveau message de ${req.user.nom} : ${sujet}`, 'info');
    res.status(201).json({ message: 'Envoyé' });
  });
  app.put('/api/messages/:id/lu', auth(), async (req, res) => {
    await pool.execute('UPDATE messages SET lu=TRUE WHERE id=? AND destinataire_id=?', [req.params.id, req.user.id]);
    res.json({ ok: true });
  });

  /* ════════════════════════════════════════ USERS ══ */
  /* Liste des destinataires pour la messagerie — accessible à tous les utilisateurs connectés */
  app.get('/api/users/recipients', auth(), async (req, res) => {
    const [rows] = await pool.execute('SELECT id, nom, email, role FROM utilisateurs WHERE actif=TRUE ORDER BY nom');
    res.json(rows);
  });

  app.get('/api/users', auth(['admin']), async (req, res) => {
    const [rows] = await pool.execute('SELECT id,nom,email,role,titre,departement,actif,created_at FROM utilisateurs ORDER BY created_at DESC');
    res.json(rows);
  });
  app.put('/api/users/:id/toggle', auth(['admin']), async (req, res) => {
    await pool.execute('UPDATE utilisateurs SET actif = NOT actif WHERE id=?', [req.params.id]);
    res.json({ ok: true });
  });
  // Changer le rôle d'un utilisateur
  app.put('/api/users/:id/role', auth(['admin']), async (req, res) => {
    const { role } = req.body;
    const validRoles = ['enseignant','commission','admin','partenaire'];
    if (!validRoles.includes(role)) return res.status(400).json({ error: 'Rôle invalide' });
    await pool.execute('UPDATE utilisateurs SET role=? WHERE id=?', [role, req.params.id]);
    res.json({ ok: true, role });
  });

  /* ════════════════════════════════════════ ANALYTICS ══ */
  app.get('/api/analytics', auth(['admin','commission']), async (req, res) => {
    const [[totaux]]   = await pool.execute('SELECT COUNT(*) as total, SUM(budget_alloue) as budget_alloue, SUM(budget_estime) as budget_estime FROM projets');
    const [parStatut]  = await pool.execute('SELECT statut, COUNT(*) as cnt FROM projets GROUP BY statut');
    const [parDomaine] = await pool.execute('SELECT domaine, COUNT(*) as cnt FROM projets WHERE domaine IS NOT NULL GROUP BY domaine');
    const [[avgNote]]  = await pool.execute('SELECT AVG(note_finale) as moyenne FROM projets WHERE note_finale IS NOT NULL');
    const [[depTotal]] = await pool.execute('SELECT COALESCE(SUM(montant),0) as total FROM depenses');
    const [[users]]    = await pool.execute('SELECT COUNT(*) as total FROM utilisateurs WHERE actif=TRUE');
    res.json({ totaux, parStatut, parDomaine, avgNote: avgNote.moyenne, depTotal: depTotal.total, users: users.total });
  });

  /* ════════════════════════════════════════ SÉCURITÉ ══ */

  /* Change password */
  app.put('/api/auth/password', auth(), async (req, res) => {
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password)
      return res.status(400).json({ error: 'Mot de passe actuel et nouveau requis.' });
    if (new_password.length < 6)
      return res.status(400).json({ error: 'Nouveau mot de passe : 6 caractères minimum.' });
    try {
      const [rows] = await pool.execute('SELECT password_hash FROM utilisateurs WHERE id=?', [req.user.id]);
      if (!rows.length) return res.status(404).json({ error: 'Utilisateur introuvable.' });
      const ok = await bcrypt.compare(current_password, rows[0].password_hash);
      if (!ok) return res.status(401).json({ error: 'Mot de passe actuel incorrect.' });
      const hash = await bcrypt.hash(new_password, 10);
      await pool.execute('UPDATE utilisateurs SET password_hash=? WHERE id=?', [hash, req.user.id]);
      await notif(req.user.id, 'Votre mot de passe a été modifié avec succès.', 'success');
      res.json({ message: 'Mot de passe mis à jour.' });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  /* 2FA — Generate secret + QR code */
  app.post('/api/auth/2fa/setup', auth(), async (req, res) => {
    try {
      const [rows] = await pool.execute('SELECT nom, email, totp_enabled FROM utilisateurs WHERE id=?', [req.user.id]);
      if (!rows.length) return res.status(404).json({ error: 'Utilisateur introuvable.' });
      if (rows[0].totp_enabled) return res.status(400).json({ error: '2FA déjà activé.' });

      const secret = speakeasy.generateSecret({
        name: `ProjetInnov'UP (${rows[0].email})`,
        issuer: "ProjetInnov'UP",
        length: 20,
      });
      // Save secret (not yet enabled)
      await pool.execute('UPDATE utilisateurs SET totp_secret=? WHERE id=?', [secret.base32, req.user.id]);
      // Generate QR code as base64 image
      const qrDataUrl = await QRCode.toDataURL(secret.otpauth_url);
      res.json({ qr: qrDataUrl, secret: secret.base32 });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  /* 2FA — Verify OTP and enable */
  app.post('/api/auth/2fa/verify', auth(), async (req, res) => {
    const { token } = req.body;
    if (!token) return res.status(400).json({ error: 'Code OTP requis.' });
    try {
      const [rows] = await pool.execute('SELECT totp_secret FROM utilisateurs WHERE id=?', [req.user.id]);
      if (!rows.length || !rows[0].totp_secret)
        return res.status(400).json({ error: 'Configurez la 2FA d’abord.' });
      const valid = speakeasy.totp.verify({
        secret: rows[0].totp_secret,
        encoding: 'base32',
        token: token.replace(/\s/g, ''),
        window: 2,
      });
      if (!valid) return res.status(401).json({ error: 'Code OTP invalide ou expiré.' });
      await pool.execute('UPDATE utilisateurs SET totp_enabled=TRUE WHERE id=?', [req.user.id]);
      await notif(req.user.id, 'Double authentification (2FA) activée sur votre compte.', 'success');
      res.json({ message: '2FA activée avec succès.' });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  /* 2FA — Disable */
  app.post('/api/auth/2fa/disable', auth(), async (req, res) => {
    const { password } = req.body;
    if (!password) return res.status(400).json({ error: 'Mot de passe requis pour désactiver la 2FA.' });
    try {
      const [rows] = await pool.execute('SELECT password_hash FROM utilisateurs WHERE id=?', [req.user.id]);
      const ok = await bcrypt.compare(password, rows[0].password_hash);
      if (!ok) return res.status(401).json({ error: 'Mot de passe incorrect.' });
      await pool.execute('UPDATE utilisateurs SET totp_secret=NULL, totp_enabled=FALSE WHERE id=?', [req.user.id]);
      await notif(req.user.id, 'Double authentification (2FA) désactivée.', 'warning');
      res.json({ message: '2FA désactivée.' });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  /* 2FA — Status */
  app.get('/api/auth/2fa/status', auth(), async (req, res) => {
    const [rows] = await pool.execute('SELECT totp_enabled FROM utilisateurs WHERE id=?', [req.user.id]);
    res.json({ enabled: rows[0]?.totp_enabled || false });
  });

  /* ════════════════════════════════════════ COMMENTAIRES ══ */
  app.get('/api/projects/:id/commentaires', auth(), async (req, res) => {
    try {
      const [rows] = await pool.execute(
        `SELECT c.*, u.nom as auteur_nom, u.role as auteur_role
         FROM commentaires c
         JOIN utilisateurs u ON c.auteur_id = u.id
         WHERE c.projet_id = ?
         ORDER BY c.created_at ASC`,
        [req.params.id]
      );
      res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  app.post('/api/projects/:id/commentaires', auth(), async (req, res) => {
    const { contenu } = req.body;
    if (!contenu || !contenu.trim()) return res.status(400).json({ error: 'Commentaire vide.' });
    try {
      const [r] = await pool.execute(
        'INSERT INTO commentaires (projet_id, auteur_id, contenu) VALUES (?, ?, ?)',
        [req.params.id, req.user.id, contenu.trim()]
      );
      // Notifier le porteur du projet
      const [p] = await pool.execute('SELECT porteur_id, titre FROM projets WHERE id=?', [req.params.id]);
      if (p.length && p[0].porteur_id !== req.user.id) {
        await notif(p[0].porteur_id, `Nouveau commentaire sur votre projet «${p[0].titre}» de ${req.user.nom}`, 'info');
      }
      res.status(201).json({ id: r.insertId, message: 'Commentaire ajouté' });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  app.delete('/api/commentaires/:id', auth(), async (req, res) => {
    try {
      // Seul l'auteur ou un admin peut supprimer
      const [rows] = await pool.execute('SELECT auteur_id FROM commentaires WHERE id=?', [req.params.id]);
      if (!rows.length) return res.status(404).json({ error: 'Commentaire introuvable.' });
      if (rows[0].auteur_id !== req.user.id && req.user.role !== 'admin')
        return res.status(403).json({ error: 'Non autorisé.' });
      await pool.execute('DELETE FROM commentaires WHERE id=?', [req.params.id]);
      res.json({ ok: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
  });

  /* ── Start ── */
  app.listen(PORT, () => {
    console.log(`🚀 API ProjetInnov'UP : http://localhost:${PORT}`);
    console.log(`   Frontend attendu sur : http://localhost:5173 ou 5174`);
  });
}

startServer();
