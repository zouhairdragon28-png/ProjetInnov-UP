const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function reset() {
  const DB_NAME = process.env.DB_NAME || 'projetinnov_db';
  console.log('Connecting to database to reset...');
  const conn = await mysql.createConnection({
    host:     process.env.DB_HOST || 'localhost',
    user:     process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: DB_NAME,
    charset:  'utf8mb4',
  });

  try {
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    
    // Truncate tables
    const tables = ['collaborations', 'messages', 'notifications', 'depenses', 'evaluations', 'projets', 'livrables', 'partenaires', 'utilisateurs'];
    for (const table of tables) {
      await conn.query(`TRUNCATE TABLE ${table}`);
      console.log(`✓ Table ${table} truncated.`);
    }

    // Insert Default Users
    const salt = await bcrypt.genSalt(10);
    const passHash = await bcrypt.hash('123456', salt);

    // 1. Admin
    await conn.query(
      `INSERT INTO utilisateurs (nom, email, password_hash, role, titre, departement) VALUES (?, ?, ?, ?, ?, ?)`,
      ['TCHIOUCHA ZOUHAIR', 'tchiouch.zouhair.fst@uhp.ac.ma', passHash, 'admin', 'Administrateur Principal', 'Direction Cité Innovation']
    );
    console.log('✓ Admin user created.');

    // 2. Commission
    await conn.query(
      `INSERT INTO utilisateurs (nom, email, password_hash, role, titre, departement) VALUES (?, ?, ?, ?, ?, ?)`,
      ['Dr. Ahmed Aboufala', 'ahmed.aboufala@uhp.ac.ma', passHash, 'commission', 'Expert Scientifique', 'Mathématiques & Informatique']
    );
    console.log('✓ Commission user created.');

    // 3. Partenaire
    await conn.query(
      `INSERT INTO utilisateurs (nom, email, password_hash, role, titre, departement) VALUES (?, ?, ?, ?, ?, ?)`,
      ['Zouhair Boss', 'zouhair.boss@uhp.ac.ma', passHash, 'partenaire', 'Directeur R&D OCP', 'Partenariat Industriel']
    );
    console.log('✓ Partenaire user created.');

    // Insert default Partenaires data in partenaires table
    const partners = [
      { nom: 'OCP Group', type: 'Industriel', description: 'Leader mondial des phosphates, soutien aux projets GreenTech et agriculture durable.', email: 'contact@ocp.ma', ville: 'Casablanca' },
      { nom: 'MAScIR', type: 'Institutionnel', description: 'Centre de recherche appliquée en nanotechnologies, biotechnologies et microélectronique.', email: 'r-d@mascir.ma', ville: 'Rabat' },
      { nom: 'Microsoft Maroc', type: 'Industriel', description: 'Accompagnement technologique, cloud Azure gratuit pour les projets IA académiques.', email: 'education-ma@microsoft.com', ville: 'Casablanca' },
      { nom: 'Startup Factory', type: 'Startup', description: 'Incubateur et accélérateur de startups innovantes, mentorat et levée de fonds.', email: 'hello@startupfactory.ma', ville: 'Casablanca' }
    ];

    for (const p of partners) {
      await conn.query(
        `INSERT INTO partenaires (nom, type, description, contact_email, ville) VALUES (?, ?, ?, ?, ?)`,
        [p.nom, p.type, p.description, p.email, p.ville]
      );
    }
    console.log('✓ Default partenaires table seeded.');

    await conn.query('SET FOREIGN_KEY_CHECKS = 1');
    console.log('\n⭐ Database reset complete! Ready for demo.');
  } catch (e) {
    console.error('Error resetting database:', e);
  } finally {
    await conn.end();
  }
}

reset();
