const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '.env.local' });

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('Error: DATABASE_URL environment variable is not defined in .env.local');
  process.exit(1);
}

console.log('Connecting to PostgreSQL using connection string from .env.local...');

const pool = new Pool({
  connectionString,
  ssl: connectionString.includes('localhost')
    ? false
    : { rejectUnauthorized: false },
});

async function setup() {
  const client = await pool.connect();
  try {
    console.log('Connected successfully. Starting database setup...');

    // 1. Create Users Table
    console.log('Creating "users" table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 2. Create Cards Table
    console.log('Creating "cards" table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS cards (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        card_name VARCHAR(100) NOT NULL,
        card_type VARCHAR(50) NOT NULL,
        card_number_last4 VARCHAR(4) NOT NULL,
        balance NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
        color_scheme VARCHAR(100) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 3. Create Transactions Table
    console.log('Creating "transactions" table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        card_id INTEGER REFERENCES cards(id) ON DELETE CASCADE,
        type VARCHAR(10) NOT NULL CHECK (type IN ('income', 'expense')),
        amount NUMERIC(15, 2) NOT NULL,
        category VARCHAR(100) NOT NULL,
        description TEXT,
        date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('Tables verified/created successfully.');

    // 4. Seed a default test user if users table is empty
    const userRes = await client.query('SELECT * FROM users LIMIT 1');
    if (userRes.rowCount === 0) {
      console.log('No users found. Seeding default user (john@example.com / password123)...');
      const passwordHash = await bcrypt.hash('password123', 10);
      const insertUserRes = await client.query(
        'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id',
        ['John Doe', 'john@example.com', passwordHash]
      );
      const userId = insertUserRes.rows[0].id;
      console.log(`Default user created with ID: ${userId}`);

      // Seed default cards
      console.log('Seeding default credit cards...');
      const card1 = await client.query(
        `INSERT INTO cards (user_id, card_name, card_type, card_number_last4, balance, color_scheme) 
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [userId, 'Chase Sapphire Preferred', 'visa', '4259', 5420.50, 'indigo-emerald']
      );

      const card2 = await client.query(
        `INSERT INTO cards (user_id, card_name, card_type, card_number_last4, balance, color_scheme) 
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [userId, 'Amex Gold', 'amex', '1005', 2150.00, 'gold-amber']
      );

      const card3 = await client.query(
        `INSERT INTO cards (user_id, card_name, card_type, card_number_last4, balance, color_scheme) 
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [userId, 'Capital One Venture', 'mastercard', '8821', 1230.15, 'crimson-rose']
      );

      console.log('Default cards seeded.');

      // Seed initial transactions
      console.log('Seeding default transactions...');
      const c1Id = card1.rows[0].id;
      const c2Id = card2.rows[0].id;

      const transactions = [
        { card_id: c1Id, type: 'income', amount: 3500.00, category: 'Salary', description: 'Monthly Salary Paycheck', date: '2026-06-01T10:00:00Z' },
        { card_id: c1Id, type: 'expense', amount: 120.50, category: 'Food', description: 'Grocery shopping at Whole Foods', date: '2026-06-05T15:30:00Z' },
        { card_id: c1Id, type: 'expense', amount: 85.00, category: 'Utilities', description: 'Electric bill payment', date: '2026-06-10T08:15:00Z' },
        { card_id: c2Id, type: 'expense', amount: 45.00, category: 'Entertainment', description: 'Movie tickets and snacks', date: '2026-06-12T19:45:00Z' },
        { card_id: c2Id, type: 'expense', amount: 250.00, category: 'Shopping', description: 'New clothes purchase', date: '2026-06-18T12:00:00Z' },
        { card_id: c2Id, type: 'income', amount: 450.00, category: 'Freelance', description: 'Web design side project payment', date: '2026-06-20T11:00:00Z' },
      ];

      for (const tx of transactions) {
        await client.query(
          `INSERT INTO transactions (user_id, card_id, type, amount, category, description, date) 
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [userId, tx.card_id, tx.type, tx.amount, tx.category, tx.description, tx.date]
        );
      }
      console.log('Default transactions seeded.');
    } else {
      console.log('Database already has users. Skipping seeding to prevent duplicates.');
    }

    console.log('Database setup completed successfully!');
  } catch (error) {
    console.error('An error occurred during database setup:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

setup();
