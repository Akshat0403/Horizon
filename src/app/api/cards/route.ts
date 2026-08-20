import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

// Helper to get authenticated user ID from request cookies
function getUserId(request: NextRequest): number | null {
  const token = request.cookies.get('token')?.value;
  if (!token) return null;
  const decoded = verifyToken(token);
  return decoded ? decoded.userId : null;
}

// GET /api/cards - Get all cards for the user
export async function GET(request: NextRequest) {
  try {
    const userId = getUserId(request);
    if (!userId) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const cardsRes = await query(
      'SELECT * FROM cards WHERE user_id = $1 ORDER BY id DESC',
      [userId]
    );

    return NextResponse.json({
      success: true,
      cards: cardsRes.rows,
    });
  } catch (error: any) {
    console.error('GET /api/cards error:', error);
    return NextResponse.json(
      { success: false, message: 'An internal server error occurred' },
      { status: 500 }
    );
  }
}

// POST /api/cards - Add a new card
export async function POST(request: NextRequest) {
  try {
    const userId = getUserId(request);
    if (!userId) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { cardName, cardType, cardNumberLast4, balance, colorScheme } = body;

    // Validate inputs
    if (!cardName || !cardType || !cardNumberLast4 || balance === undefined || !colorScheme) {
      return NextResponse.json(
        { success: false, message: 'Please fill in all card details' },
        { status: 400 }
      );
    }

    if (cardNumberLast4.length !== 4 || isNaN(Number(cardNumberLast4))) {
      return NextResponse.json(
        { success: false, message: 'Card number last 4 digits must be exactly 4 numbers' },
        { status: 400 }
      );
    }

    const startingBalance = parseFloat(balance);
    if (isNaN(startingBalance)) {
      return NextResponse.json(
        { success: false, message: 'Balance must be a valid number' },
        { status: 400 }
      );
    }

    // Insert card
    const insertRes = await query(
      `INSERT INTO cards (user_id, card_name, card_type, card_number_last4, balance, color_scheme)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [userId, cardName, cardType.toLowerCase(), cardNumberLast4, startingBalance, colorScheme]
    );

    return NextResponse.json(
      {
        success: true,
        message: 'Card added successfully',
        card: insertRes.rows[0],
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('POST /api/cards error:', error);
    return NextResponse.json(
      { success: false, message: 'An internal server error occurred' },
      { status: 500 }
    );
  }
}
