import { NextRequest, NextResponse } from 'next/server';
import { query, transaction } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

function getUserId(request: NextRequest): number | null {
  const token = request.cookies.get('token')?.value;
  if (!token) return null;
  const decoded = verifyToken(token);
  return decoded ? decoded.userId : null;
}

// GET /api/transactions - Get all transactions for the user
// Supports query parameters: cardId, limit, offset, type
export async function GET(request: NextRequest) {
  try {
    const userId = getUserId(request);
    if (!userId) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = request.nextUrl;
    const cardId = searchParams.get('cardId');
    const type = searchParams.get('type');
    const category = searchParams.get('category');
    const search = searchParams.get('search');

    let sql = `
      SELECT t.*, c.card_name, c.color_scheme, c.card_type, c.card_number_last4
      FROM transactions t
      LEFT JOIN cards c ON t.card_id = c.id
      WHERE t.user_id = $1
    `;
    const params: any[] = [userId];
    let paramCounter = 2;

    if (cardId) {
      sql += ` AND t.card_id = $${paramCounter}`;
      params.push(cardId);
      paramCounter++;
    }

    if (type) {
      sql += ` AND t.type = $${paramCounter}`;
      params.push(type);
      paramCounter++;
    }

    if (category) {
      sql += ` AND t.category = $${paramCounter}`;
      params.push(category);
      paramCounter++;
    }

    if (search) {
      sql += ` AND (t.description ILIKE $${paramCounter} OR t.category ILIKE $${paramCounter})`;
      params.push(`%${search}%`);
      paramCounter++;
    }

    sql += ` ORDER BY t.date DESC, t.id DESC`;

    const txsRes = await query(sql, params);

    return NextResponse.json({
      success: true,
      transactions: txsRes.rows,
    });
  } catch (error: any) {
    console.error('GET /api/transactions error:', error);
    return NextResponse.json(
      { success: false, message: 'An internal server error occurred' },
      { status: 500 }
    );
  }
}

// POST /api/transactions - Add income or expense transaction
export async function POST(request: NextRequest) {
  try {
    const userId = getUserId(request);
    if (!userId) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { cardId, type, amount, category, description, date } = body;

    // Validate inputs
    if (!cardId || !type || amount === undefined || !category) {
      return NextResponse.json(
        { success: false, message: 'Please provide card, type, amount, and category' },
        { status: 400 }
      );
    }

    if (type !== 'income' && type !== 'expense') {
      return NextResponse.json(
        { success: false, message: 'Type must be "income" or "expense"' },
        { status: 400 }
      );
    }

    const txAmount = parseFloat(amount);
    if (isNaN(txAmount) || txAmount <= 0) {
      return NextResponse.json(
        { success: false, message: 'Amount must be a positive number' },
        { status: 400 }
      );
    }

    const txDate = date ? new Date(date) : new Date();

    // Execute inside database transaction
    const result = await transaction(async (client) => {
      // 1. Verify card belongs to user and get current balance
      const cardCheck = await client.query(
        'SELECT balance FROM cards WHERE id = $1 AND user_id = $2',
        [cardId, userId]
      );

      if (cardCheck.rowCount === 0) {
        throw new Error('Card not found or does not belong to user');
      }

      const currentBalance = parseFloat(cardCheck.rows[0].balance);
      let newBalance = currentBalance;

      if (type === 'expense') {
        newBalance -= txAmount;
      } else {
        newBalance += txAmount;
      }

      // 2. Insert transaction
      const txInsert = await client.query(
        `INSERT INTO transactions (user_id, card_id, type, amount, category, description, date)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [userId, cardId, type, txAmount, category, description || '', txDate]
      );

      // 3. Update card balance
      await client.query(
        'UPDATE cards SET balance = $1 WHERE id = $2',
        [newBalance, cardId]
      );

      return {
        transaction: txInsert.rows[0],
        newBalance,
      };
    });

    return NextResponse.json(
      {
        success: true,
        message: `${type === 'income' ? 'Income' : 'Expenditure'} added successfully`,
        transaction: result.transaction,
        newBalance: result.newBalance,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('POST /api/transactions error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'An internal server error occurred' },
      { status: 500 }
    );
  }
}
