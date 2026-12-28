// Create a ClientDesk team account from the command line.
// Use this for the first admin (the API only lets an existing admin create accounts).
//
//   node create-user.js --name "Jane Doe" --email jane@example.com --role admin
//
// The password is read from the CLIENTDESK_PASSWORD environment variable, or
// prompted for interactively, so it never appears in shell history.
require('dotenv').config();
const readline = require('readline');
const bcrypt = require('bcryptjs');
const pool = require('./db');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i];
    if (!key.startsWith('--')) throw new Error(`Unexpected argument: ${key}`);
    args[key.slice(2)] = argv[i + 1];
  }
  return args;
}

function promptPassword() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question('Password: ', (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

async function main() {
  const { name, email, role = 'developer' } = parseArgs(process.argv.slice(2));
  if (!name || !email) {
    console.error('Usage: node create-user.js --name "Full Name" --email user@example.com [--role admin|developer]');
    process.exit(1);
  }
  if (role !== 'admin' && role !== 'developer') {
    console.error('Role must be "admin" or "developer".');
    process.exit(1);
  }

  const password = process.env.CLIENTDESK_PASSWORD || (await promptPassword());
  if (!password || password.length < 8) {
    console.error('Password must be at least 8 characters.');
    process.exit(1);
  }

  try {
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      console.error(`A user with email ${email} already exists.`);
      process.exit(1);
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, email, role',
      [name, email, passwordHash, role]
    );
    const user = result.rows[0];
    console.log(`Created ${user.role} account #${user.id} for ${user.email}.`);
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error('Failed to create user:', err.message);
  process.exit(1);
});
