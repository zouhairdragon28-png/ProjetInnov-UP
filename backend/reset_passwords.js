const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function run() {
  try {
    const hash = await bcrypt.hash('123456', 10);
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      database: process.env.DB_NAME || 'projetinnov_db',
    });
    await conn.query('UPDATE utilisateurs SET password_hash = ?', [hash]);
    console.log('SUCCESS: All passwords reset to "123456"');
    await conn.end();
  } catch (error) {
    console.error('ERROR:', error);
  }
}
run();
