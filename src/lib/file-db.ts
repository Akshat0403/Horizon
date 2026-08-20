import fs from 'fs';
import path from 'path';

const DB_FILE_PATH = path.join(process.cwd(), 'data', 'sample-db.json');

export interface UserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  created_at: string;
}

export interface CardRow {
  id: number;
  user_id: number;
  card_name: string;
  card_type: string;
  card_number_last4: string;
  balance: number;
  color_scheme: string;
  created_at: string;
}

export interface TransactionRow {
  id: number;
  user_id: number;
  card_id: number;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string;
  created_at: string;
}

export interface DbData {
  users: UserRow[];
  cards: CardRow[];
  transactions: TransactionRow[];
}

function ensureDataDirectory() {
  const dir = path.dirname(DB_FILE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function readDb(): DbData {
  ensureDataDirectory();
  if (!fs.existsSync(DB_FILE_PATH)) {
    const initial: DbData = { users: [], cards: [], transactions: [] };
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const content = fs.readFileSync(DB_FILE_PATH, 'utf-8');
    return JSON.parse(content);
  } catch (e) {
    return { users: [], cards: [], transactions: [] };
  }
}

export function writeDb(data: DbData) {
  ensureDataDirectory();
  fs.writeFileSync(DB_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

export async function fileDbQuery(text: string, params: any[] = []): Promise<{ rows: any[]; rowCount: number }> {
  const cleanSql = text.replace(/\s+/g, ' ').trim();
  const db = readDb();

  // 1. SELECT id FROM users WHERE email = $1
  if (/^SELECT id FROM users WHERE email = \$1$/i.test(cleanSql)) {
    const email = (params[0] || '').toString().toLowerCase();
    const rows = db.users.filter(u => u.email.toLowerCase() === email).map(u => ({ id: u.id }));
    return { rows, rowCount: rows.length };
  }

  // 2. SELECT * FROM users WHERE email = $1
  if (/^SELECT \* FROM users WHERE email = \$1$/i.test(cleanSql)) {
    const email = (params[0] || '').toString().toLowerCase();
    const rows = db.users.filter(u => u.email.toLowerCase() === email);
    return { rows, rowCount: rows.length };
  }

  // 3. SELECT name FROM users WHERE id = $1
  if (/^SELECT name FROM users WHERE id = \$1$/i.test(cleanSql)) {
    const id = Number(params[0]);
    const rows = db.users.filter(u => u.id === id).map(u => ({ name: u.name }));
    return { rows, rowCount: rows.length };
  }

  // 4. INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email
  if (/^INSERT INTO users/i.test(cleanSql)) {
    const name = params[0];
    const email = (params[1] || '').toString().toLowerCase();
    const password_hash = params[2];
    const maxId = db.users.reduce((max, u) => Math.max(max, u.id), 0);
    const newUser: UserRow = {
      id: maxId + 1,
      name,
      email,
      password_hash,
      created_at: new Date().toISOString()
    };
    db.users.push(newUser);
    writeDb(db);
    return { rows: [{ id: newUser.id, name: newUser.name, email: newUser.email }], rowCount: 1 };
  }

  // 5. SELECT * FROM cards WHERE user_id = $1 ORDER BY id DESC
  if (/^SELECT \* FROM cards WHERE user_id = \$1 ORDER BY id DESC$/i.test(cleanSql)) {
    const userId = Number(params[0]);
    const rows = db.cards
      .filter(c => c.user_id === userId)
      .sort((a, b) => b.id - a.id);
    return { rows, rowCount: rows.length };
  }

  // 6. SELECT balance FROM cards WHERE id = $1 AND user_id = $2
  if (/^SELECT balance FROM cards WHERE id = \$1 AND user_id = \$2$/i.test(cleanSql)) {
    const cardId = Number(params[0]);
    const userId = Number(params[1]);
    const rows = db.cards.filter(c => c.id === cardId && c.user_id === userId).map(c => ({ balance: c.balance }));
    return { rows, rowCount: rows.length };
  }

  // 7. SELECT * FROM cards WHERE id = $1 AND user_id = $2
  if (/^SELECT \* FROM cards WHERE id = \$1 AND user_id = \$2$/i.test(cleanSql)) {
    const cardId = Number(params[0]);
    const userId = Number(params[1]);
    const rows = db.cards.filter(c => c.id === cardId && c.user_id === userId);
    return { rows, rowCount: rows.length };
  }

  // 8. SELECT * FROM cards WHERE user_id = $1 ORDER BY id ASC LIMIT 1
  if (/^SELECT \* FROM cards WHERE user_id = \$1 ORDER BY id ASC LIMIT 1$/i.test(cleanSql)) {
    const userId = Number(params[0]);
    const userCards = db.cards.filter(c => c.user_id === userId).sort((a, b) => a.id - b.id);
    const rows = userCards.length > 0 ? [userCards[0]] : [];
    return { rows, rowCount: rows.length };
  }

  // 9. INSERT INTO cards (user_id, card_name, card_type, card_number_last4, balance, color_scheme) VALUES ...
  if (/^INSERT INTO cards/i.test(cleanSql)) {
    const [user_id, card_name, card_type, card_number_last4, balance, color_scheme] = params;
    const maxId = db.cards.reduce((max, c) => Math.max(max, c.id), 0);
    const newCard: CardRow = {
      id: maxId + 1,
      user_id: Number(user_id),
      card_name: String(card_name),
      card_type: String(card_type),
      card_number_last4: String(card_number_last4),
      balance: Number(balance),
      color_scheme: String(color_scheme),
      created_at: new Date().toISOString()
    };
    db.cards.push(newCard);
    writeDb(db);
    return { rows: [newCard], rowCount: 1 };
  }

  // 10. UPDATE cards SET balance = $1 WHERE id = $2
  if (/^UPDATE cards SET balance = \$1 WHERE id = \$2$/i.test(cleanSql)) {
    const newBalance = Number(params[0]);
    const cardId = Number(params[1]);
    let updated = 0;
    db.cards = db.cards.map(c => {
      if (c.id === cardId) {
        updated++;
        return { ...c, balance: newBalance };
      }
      return c;
    });
    if (updated > 0) writeDb(db);
    return { rows: [], rowCount: updated };
  }

  // 11. SELECT t.*, c.card_name... FROM transactions t LEFT JOIN cards c ON t.card_id = c.id WHERE t.user_id = $1...
  if (/FROM transactions t/i.test(cleanSql)) {
    const userId = Number(params[0]);
    let filtered = db.transactions.filter(t => t.user_id === userId);

    if (cleanSql.includes('t.card_id = $')) {
      const idx = getParamIndex(cleanSql, 't.card_id = $');
      if (idx !== null && params[idx - 1] !== undefined) {
        filtered = filtered.filter(t => Number(t.card_id) === Number(params[idx - 1]));
      }
    }

    if (cleanSql.includes('t.type = $')) {
      const idx = getParamIndex(cleanSql, 't.type = $');
      if (idx !== null && params[idx - 1] !== undefined) {
        filtered = filtered.filter(t => t.type === params[idx - 1]);
      }
    }

    if (cleanSql.includes('t.category = $')) {
      const idx = getParamIndex(cleanSql, 't.category = $');
      if (idx !== null && params[idx - 1] !== undefined) {
        filtered = filtered.filter(t => t.category === params[idx - 1]);
      }
    }

    if (cleanSql.includes('t.description ILIKE')) {
      const idx = getParamIndex(cleanSql, 't.description ILIKE $');
      if (idx !== null && params[idx - 1] !== undefined) {
        const searchTerm = String(params[idx - 1]).replace(/%/g, '').toLowerCase();
        filtered = filtered.filter(t =>
          t.description.toLowerCase().includes(searchTerm) ||
          t.category.toLowerCase().includes(searchTerm)
        );
      }
    }

    // Join cards metadata
    const rows = filtered.map(t => {
      const card = db.cards.find(c => c.id === t.card_id);
      return {
        ...t,
        card_name: card ? card.card_name : 'Unknown Card',
        color_scheme: card ? card.color_scheme : 'indigo-emerald',
        card_type: card ? card.card_type : 'visa',
        card_number_last4: card ? card.card_number_last4 : '0000'
      };
    });

    // Sort by date DESC, id DESC
    rows.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime() || b.id - a.id);

    return { rows, rowCount: rows.length };
  }

  // 12. INSERT INTO transactions
  if (/^INSERT INTO transactions/i.test(cleanSql)) {
    const [user_id, card_id, type, amount, category, description, date] = params;
    const maxId = db.transactions.reduce((max, t) => Math.max(max, t.id), 0);
    const newTx: TransactionRow = {
      id: maxId + 1,
      user_id: Number(user_id),
      card_id: Number(card_id),
      type: type,
      amount: Number(amount),
      category: String(category),
      description: String(description || ''),
      date: date ? new Date(date).toISOString() : new Date().toISOString(),
      created_at: new Date().toISOString()
    };
    db.transactions.push(newTx);
    writeDb(db);
    return { rows: [newTx], rowCount: 1 };
  }

  // 13. SELECT * FROM transactions WHERE id = $1 AND user_id = $2
  if (/^SELECT \* FROM transactions WHERE id = \$1 AND user_id = \$2$/i.test(cleanSql)) {
    const txId = Number(params[0]);
    const userId = Number(params[1]);
    const rows = db.transactions.filter(t => t.id === txId && t.user_id === userId);
    return { rows, rowCount: rows.length };
  }

  // 14. DELETE FROM transactions WHERE id = $1
  if (/^DELETE FROM transactions WHERE id = \$1$/i.test(cleanSql)) {
    const txId = Number(params[0]);
    const initialLen = db.transactions.length;
    db.transactions = db.transactions.filter(t => t.id !== txId);
    const deletedCount = initialLen - db.transactions.length;
    if (deletedCount > 0) writeDb(db);
    return { rows: [], rowCount: deletedCount };
  }

  return { rows: [], rowCount: 0 };
}

function getParamIndex(sql: string, pattern: string): number | null {
  const pos = sql.indexOf(pattern);
  if (pos === -1) return null;
  const sub = sql.substring(pos + pattern.length);
  const match = sub.match(/^(\d+)/);
  return match ? parseInt(match[1], 10) : null;
}
