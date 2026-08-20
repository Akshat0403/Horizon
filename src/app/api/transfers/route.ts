import { NextRequest, NextResponse } from 'next/server';
import { query, transaction } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

function getUserId(request: NextRequest): number | null {
  const token = request.cookies.get('token')?.value;
  if (!token) return null;
  const decoded = verifyToken(token);
  return decoded ? decoded.userId : null;
}

// POST /api/transfers - Transfer money
export async function POST(request: NextRequest) {
  try {
    const userId = getUserId(request);
    if (!userId) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { sourceCardId, recipientType, targetCardId, recipientEmail, amount, description } = body;

    // 1. Basic validation
    if (!sourceCardId || !recipientType || amount === undefined) {
      return NextResponse.json(
        { success: false, message: 'Please provide source card, recipient type, and amount' },
        { status: 400 }
      );
    }

    const transferAmount = parseFloat(amount);
    if (isNaN(transferAmount) || transferAmount <= 0) {
      return NextResponse.json(
        { success: false, message: 'Amount must be a positive number' },
        { status: 400 }
      );
    }

    if (recipientType !== 'card' && recipientType !== 'user') {
      return NextResponse.json(
        { success: false, message: 'Recipient type must be "card" or "user"' },
        { status: 400 }
      );
    }

    // 2. Perform database transaction
    const result = await transaction(async (client) => {
      // Check sender card and user
      const senderRes = await client.query(
        'SELECT name FROM users WHERE id = $1',
        [userId]
      );
      const senderName = senderRes.rows[0]?.name || 'Unknown User';

      const sourceCardCheck = await client.query(
        'SELECT * FROM cards WHERE id = $1 AND user_id = $2',
        [sourceCardId, userId]
      );

      if (sourceCardCheck.rowCount === 0) {
        throw new Error('Source card not found or does not belong to you');
      }

      const sourceCard = sourceCardCheck.rows[0];
      const sourceBalance = parseFloat(sourceCard.balance);

      if (sourceBalance < transferAmount) {
        throw new Error(`Insufficient funds. Your current balance is $${sourceBalance.toFixed(2)}`);
      }

      const newSourceBalance = sourceBalance - transferAmount;

      if (recipientType === 'card') {
        // Internal Transfer
        if (!targetCardId) {
          throw new Error('Please select a recipient card');
        }
        if (Number(sourceCardId) === Number(targetCardId)) {
          throw new Error('Source card and destination card cannot be the same');
        }

        const targetCardCheck = await client.query(
          'SELECT * FROM cards WHERE id = $1 AND user_id = $2',
          [targetCardId, userId]
        );

        if (targetCardCheck.rowCount === 0) {
          throw new Error('Destination card not found');
        }

        const targetCard = targetCardCheck.rows[0];
        const targetBalance = parseFloat(targetCard.balance);
        const newTargetBalance = targetBalance + transferAmount;

        // Deduct from source
        await client.query('UPDATE cards SET balance = $1 WHERE id = $2', [newSourceBalance, sourceCardId]);

        // Add to target
        await client.query('UPDATE cards SET balance = $1 WHERE id = $2', [newTargetBalance, targetCardId]);

        const desc = description || `Transfer to ${targetCard.card_name}`;

        // Insert transaction for source card
        const sourceTx = await client.query(
          `INSERT INTO transactions (user_id, card_id, type, amount, category, description, date)
           VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
           RETURNING *`,
          [userId, sourceCardId, 'expense', transferAmount, 'Transfer', desc]
        );

        // Insert transaction for target card
        await client.query(
          `INSERT INTO transactions (user_id, card_id, type, amount, category, description, date)
           VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)`,
          [userId, targetCardId, 'income', transferAmount, 'Transfer', description || `Transfer from ${sourceCard.card_name}`]
        );

        return {
          success: true,
          message: `Transferred $${transferAmount.toFixed(2)} internally successfully`,
          newBalance: newSourceBalance,
          transaction: sourceTx.rows[0]
        };

      } else {
        // Peer-to-Peer Transfer
        if (!recipientEmail) {
          throw new Error('Please enter a recipient email address');
        }

        const normalizedEmail = recipientEmail.toLowerCase().trim();

        // Query recipient
        const recipientUserRes = await client.query(
          'SELECT id, name FROM users WHERE email = $1',
          [normalizedEmail]
        );

        if (recipientUserRes.rowCount === 0) {
          throw new Error(`User with email "${recipientEmail}" not found`);
        }

        const recipientUser = recipientUserRes.rows[0];

        if (recipientUser.id === userId) {
          throw new Error('You cannot transfer funds to yourself via email. Use internal transfer instead.');
        }

        // Get recipient cards
        const recipientCardsRes = await client.query(
          'SELECT * FROM cards WHERE user_id = $1 ORDER BY id ASC LIMIT 1',
          [recipientUser.id]
        );

        if (recipientCardsRes.rowCount === 0) {
          throw new Error('Recipient does not have any active cards to receive funds');
        }

        const recipientCard = recipientCardsRes.rows[0];
        const newRecipientBalance = parseFloat(recipientCard.balance) + transferAmount;

        // Deduct from source
        await client.query('UPDATE cards SET balance = $1 WHERE id = $2', [newSourceBalance, sourceCardId]);

        // Add to recipient's card
        await client.query('UPDATE cards SET balance = $1 WHERE id = $2', [newRecipientBalance, recipientCard.id]);

        const sourceDesc = description || `Sent to ${recipientUser.name} (${normalizedEmail})`;

        // Insert transaction for source card
        const sourceTx = await client.query(
          `INSERT INTO transactions (user_id, card_id, type, amount, category, description, date)
           VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
           RETURNING *`,
          [userId, sourceCardId, 'expense', transferAmount, 'Transfer', sourceDesc]
        );

        // Insert transaction for recipient card
        await client.query(
          `INSERT INTO transactions (user_id, card_id, type, amount, category, description, date)
           VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)`,
          [recipientUser.id, recipientCard.id, 'income', transferAmount, 'Transfer', `Received from ${senderName}`]
        );

        return {
          success: true,
          message: `Sent $${transferAmount.toFixed(2)} to ${recipientUser.name} successfully`,
          newBalance: newSourceBalance,
          transaction: sourceTx.rows[0]
        };
      }
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('POST /api/transfers error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'An internal server error occurred' },
      { status: 500 }
    );
  }
}
