const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
require('dotenv').config();

function getEnv(name, fallback) {
  return process.env[name] || fallback;
}

const DB_HOST = getEnv('DB_HOST', 'localhost');
const DB_PORT = getEnv('DB_PORT', '5432');
const DB_NAME = getEnv('DB_NAME', 'event_management');
const DB_USER = getEnv('DB_USER', 'postgres');
const DB_PASSWORD = getEnv('DB_PASSWORD', '');

const schemaPath = path.resolve(__dirname, '..', 'database', 'schema.sql');

async function run() {
  if (!fs.existsSync(schemaPath)) {
    console.error('schema.sql not found at', schemaPath);
    process.exit(1);
  }

  const sql = fs.readFileSync(schemaPath, 'utf8');

  const client = new Client({
    host: DB_HOST,
    port: Number(DB_PORT || 5432),
    database: DB_NAME,
    user: DB_USER,
    password: DB_PASSWORD,
  });

  console.log('Connecting to', DB_HOST, 'database', DB_NAME, 'as', DB_USER);
  try {
    await client.connect();
  } catch (err) {
    console.error('Failed to connect to DB:', err.message || err);
    process.exit(1);
  }

  // Try sending entire file first
  try {
    console.log('Executing schema as a single query...');
    await client.query(sql);
    console.log('Schema applied successfully (single query).');
    await client.end();
    process.exit(0);
  } catch (err) {
    console.warn('Single-query execution failed, falling back to sequential execution.');
    console.warn('Error:', err.message || err.toString());
  }

  // Fallback: simple split on semicolons. This can fail for complex function bodies.
  const statements = sql
    .split(/;\s*\n/)
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'));

  try {
    for (let i = 0; i < statements.length; i++) {
      const stmt = statements[i];
      console.log(`Running statement ${i + 1}/${statements.length}...`);
      await client.query(stmt);
    }
    console.log('Schema applied successfully (sequential).');
  } catch (err) {
    console.error('Failed while executing statements:', err.message || err);
    await client.end();
    process.exit(1);
  }

  await client.end();
  process.exit(0);
}

run();
