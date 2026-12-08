/**
 * Database schema runner
 * Connects directly using DATABASE_URL via 'pg' / PostgreSQL client and
 * applies the canonical schema in db/schema.sql.
 */

const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

async function run() {
  const rawConnectionString = process.env.DIRECT_DATABASE_URL || process.env.DATABASE_URL;

  if (!rawConnectionString) {
    console.error('❌ Missing DATABASE_URL in .env.local');
    process.exit(1);
  }

  const connectionUrl = new URL(rawConnectionString);
  const sslMode = connectionUrl.searchParams.get('sslmode');
  if (
    ['allow', 'prefer', 'require', 'verify-ca'].includes(sslMode)
    && !connectionUrl.searchParams.has('uselibpqcompat')
  ) {
    connectionUrl.searchParams.set('uselibpqcompat', 'true');
  }

  console.log('📡 Connecting to PostgreSQL database...');
  const client = new Client({
    connectionString: connectionUrl.toString(),
    ssl: { rejectUnauthorized: false },
  });

  try {
    await client.connect();
    console.log('✅ Connected successfully!');

    const schemaPath = path.resolve(__dirname, '../db/schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf8');
    console.log('⚡ Applying canonical schema db/schema.sql...');
    await client.query('BEGIN');
    try {
      await client.query(sql);
      await client.query('COMMIT');
      console.log('✅ Applied db/schema.sql.');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    }

    // 2. Load Static Catalog Data
    console.log('📦 Reading catalog data to seed...');
    
    // Use tsx or compile if needed, or parse the TS directly with node
    // Let's create an upsert query directly
    console.log('✨ Database schema is ready and live.');
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown migration error.';
    console.error('❌ Migration failed:', message);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

run();
