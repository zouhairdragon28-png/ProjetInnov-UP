const mysql = require('mysql2/promise');
require('dotenv').config();

async function runMigration() {
  const DB_NAME = process.env.DB_NAME || 'projetinnov_db';
  console.log('Connecting to database:', DB_NAME);
  const conn = await mysql.createConnection({
    host:     process.env.DB_HOST || 'localhost',
    user:     process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: DB_NAME,
    charset:  'utf8mb4',
  });

  try {
    console.log('Altering tables to change ENUM columns with accents to VARCHAR to avoid encoding corruption...');
    
    // 1. Alter Table Projets
    await conn.query(`ALTER TABLE projets MODIFY COLUMN statut VARCHAR(50) DEFAULT 'Soumis'`);
    console.log('✓ projets.statut updated to VARCHAR(50)');

    // 2. Alter Table Evaluations
    await conn.query(`ALTER TABLE evaluations MODIFY COLUMN decision VARCHAR(50) NOT NULL`);
    console.log('✓ evaluations.decision updated to VARCHAR(50)');

    // 3. Alter Table Livrables
    await conn.query(`ALTER TABLE livrables MODIFY COLUMN statut VARCHAR(50) DEFAULT 'En attente'`);
    console.log('✓ livrables.statut updated to VARCHAR(50)');

    // 4. Alter Table Partenaires
    await conn.query(`ALTER TABLE partenaires MODIFY COLUMN type VARCHAR(50) NOT NULL`);
    console.log('✓ partenaires.type updated to VARCHAR(50)');

    // 5. Alter Table Collaborations
    await conn.query(`ALTER TABLE collaborations MODIFY COLUMN statut VARCHAR(50) DEFAULT 'En attente'`);
    console.log('✓ collaborations.statut updated to VARCHAR(50)');

    // ── Repairing corrupted/blank statuses ──
    console.log('\nRepairing empty statuses and decisions...');
    
    // Repair evaluations
    // Evaluation ID 1 (projet_id 2, score 75.75) -> Approuvé
    await conn.query(`UPDATE evaluations SET decision = 'Approuvé' WHERE id = 1 AND (decision = '' OR decision IS NULL)`);
    // Evaluation ID 2 (projet_id 1, score 39.63) -> Rejeté
    await conn.query(`UPDATE evaluations SET decision = 'Rejeté' WHERE id = 2 AND (decision = '' OR decision IS NULL)`);
    // Evaluation ID 3 (projet_id 4, score 16.60) -> Approuvé
    await conn.query(`UPDATE evaluations SET decision = 'Approuvé' WHERE id = 3 AND (decision = '' OR decision IS NULL)`);
    
    // Repair projects
    // Project 1 (budget alloué 4000) -> Rejeté
    await conn.query(`UPDATE projets SET statut = 'Rejeté' WHERE id = 1 AND (statut = '' OR statut IS NULL)`);
    // Project 2 (budget alloué 20000) -> Approuvé
    await conn.query(`UPDATE projets SET statut = 'Approuvé' WHERE id = 2 AND (statut = '' OR statut IS NULL)`);
    // Project 4 (budget alloué 0) -> Approuvé
    await conn.query(`UPDATE projets SET statut = 'Approuvé' WHERE id = 4 AND (statut = '' OR statut IS NULL)`);

    console.log('✓ Empty statuses and decisions repaired successfully!');

    // Show updated projects table
    const [rows] = await conn.query('SELECT id, titre, statut, budget_alloue FROM projets');
    console.log('\nUpdated Projects:');
    console.log(rows);

  } catch (e) {
    console.error('Error during migration:', e);
  } finally {
    await conn.end();
  }
}

runMigration();
