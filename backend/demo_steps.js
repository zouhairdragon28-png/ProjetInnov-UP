const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const DB_CONFIG = {
  host:     process.env.DB_HOST || 'localhost',
  user:     process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'projetinnov_db',
  charset:  'utf8mb4',
};

async function getDb() {
  return await mysql.createConnection(DB_CONFIG);
}

async function step1() {
  console.log('🎬 Running Step 1: Creating Enseignant and Submitting Project...');
  const conn = await getDb();
  try {
    const salt = await bcrypt.genSalt(10);
    const passHash = await bcrypt.hash('123456', salt);

    // 1. Create Enseignant
    const [userResult] = await conn.query(
      `INSERT INTO utilisateurs (nom, email, password_hash, role, titre, departement) VALUES (?, ?, ?, ?, ?, ?)`,
      ['Dr. Karim El Mansouri', 'karim.elmansouri@uhp.ac.ma', passHash, 'enseignant', 'Professeur Habilité', 'Informatique']
    );
    const porteurId = userResult.insertId;
    console.log('✓ Enseignant created with ID:', porteurId);

    // 2. Submit Project
    const [projResult] = await conn.query(
      `INSERT INTO projets (titre, resume, porteur_id, budget_estime, statut, domaine, date_soumission) VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [
        'MindBridge - Assistant Pedagogique IA',
        'MindBridge est une plateforme intelligente qui utilise le traitement du langage naturel (NLP) et le machine learning pour analyser les difficultes d\'apprentissage des etudiants. Le systeme propose des ressources personnalisees, detecte les lacunes en temps reel et genere des exercices adaptatifs pour ameliorer les performances academiques.',
        porteurId,
        95000.00,
        'Soumis',
        'IA'
      ]
    );
    console.log('✓ Project submitted with ID:', projResult.insertId);
    console.log('⭐ Step 1 complete! Refresh your browser under Enseignant (karim.elmansouri@uhp.ac.ma / 123456) to see the submitted project.');
  } catch (e) {
    console.error('Error in Step 1:', e);
  } finally {
    await conn.end();
  }
}

async function step2() {
  console.log('🎬 Running Step 2: Evaluating Project (as Commission)...');
  const conn = await getDb();
  try {
    // Get project and commission user
    const [[proj]] = await conn.query(`SELECT id FROM projets WHERE titre LIKE '%MindBridge%' LIMIT 1`);
    const [[comm]] = await conn.query(`SELECT id FROM utilisateurs WHERE role = 'commission' LIMIT 1`);

    if (!proj || !comm) {
      throw new Error('Project or Commission user not found. Run Step 1 first.');
    }

    // 1. Insert Evaluation
    await conn.query(
      `INSERT INTO evaluations (projet_id, evaluateur_id, score_innovation, score_faisabilite, score_impact, score_budget, note_finale, decision, commentaires, budget_propose) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [proj.id, comm.id, 18.0, 17.0, 18.0, 16.0, 17.25, 'Approuvé', 'Excellent projet avec un fort potentiel d\'innovation. Recommande pour approbation immediate.', 90000.00]
    );

    // 2. Update Project Status & Notes
    await conn.query(
      `UPDATE projets SET statut = 'Approuvé', budget_alloue = 90000.00, note_finale = 17.25 WHERE id = ?`,
      [proj.id]
    );

    // 3. Add Notification for Enseignant
    const [[projPorteur]] = await conn.query(`SELECT porteur_id FROM projets WHERE id = ?`, [proj.id]);
    await conn.query(
      `INSERT INTO notifications (utilisateur_id, message, type) VALUES (?, ?, ?)`,
      [projPorteur.porteur_id, `Votre projet "MindBridge" a été approuvé avec une note de 17.25/20 !`, 'success']
    );

    console.log('✓ Project evaluated and approved.');
    console.log('⭐ Step 2 complete! Refresh your browser under Commission (ahmed.aboufala@uhp.ac.ma / 123456) or Enseignant to see the approved status.');
  } catch (e) {
    console.error('Error in Step 2:', e);
  } finally {
    await conn.end();
  }
}

async function step3() {
  console.log('🎬 Running Step 3: Adding Expenses and Updating Avancement...');
  const conn = await getDb();
  try {
    const [[proj]] = await conn.query(`SELECT id, porteur_id FROM projets WHERE titre LIKE '%MindBridge%' LIMIT 1`);
    const [[admin]] = await conn.query(`SELECT id FROM utilisateurs WHERE role = 'admin' LIMIT 1`);

    if (!proj || !admin) {
      throw new Error('Project or Admin not found. Run Step 1 and 2 first.');
    }

    // 1. Update project status to "En cours" and avancement to 40%
    await conn.query(
      `UPDATE projets SET statut = 'En cours', avancement = 40 WHERE id = ?`,
      [proj.id]
    );

    // 2. Add Expenses
    const expenses = [
      { montant: 18000.00, desc: 'Achat serveurs GPU pour entrainement modeles', cat: 'Matériel' },
      { montant: 7500.00, desc: 'Abonnements API OpenAI et services cloud', cat: 'Services' },
      { montant: 4500.00, desc: 'Frais de participation a la conference nationale IA', cat: 'Déplacement' }
    ];

    for (const exp of expenses) {
      await conn.query(
        `INSERT INTO depenses (projet_id, montant, description, categorie, date_depense, saisi_par) VALUES (?, ?, ?, ?, CURDATE(), ?)`,
        [proj.id, exp.montant, exp.desc, exp.cat, admin.id]
      );
    }

    // 3. Send Message to Admin from Enseignant
    await conn.query(
      `INSERT INTO messages (expediteur_id, destinataire_id, sujet, corps) VALUES (?, ?, ?, ?)`,
      [proj.porteur_id, admin.id, 'Rapport d\'avancement de MindBridge', 'Bonjour Monsieur, nous avons commence l\'achat des serveurs GPU et le developpement du prototype avance bien. Nous sommes deja a 40% d\'avancement. Cordialement.']
    );

    console.log('✓ Project avancement updated and expenses added.');
    console.log('⭐ Step 3 complete! Refresh your browser under Admin (tchiouch.zouhair.fst@uhp.ac.ma / 123456) to see the budget dashboard, the GPU expenses, and the message.');
  } catch (e) {
    console.error('Error in Step 3:', e);
  } finally {
    await conn.end();
  }
}

const args = process.argv.slice(2);
const step = parseInt(args[0]);

if (step === 1) {
  step1();
} else if (step === 2) {
  step2();
} else if (step === 3) {
  step3();
} else {
  console.log('Please provide a valid step number (1, 2, or 3). Example: node demo_steps.js 1');
}
