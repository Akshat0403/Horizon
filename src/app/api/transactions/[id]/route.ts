import { NextRequest, NextResponse } from 'next/server';
import { query, transaction } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

function getUserId(request: NextRequest): number | null {
  const token = request.cookies.get('token')?.value;
  if (!token) return null;
  const decoded = verifyToken(token);
  return decoded ? decoded.userId : null;
}

// DELETE /api/transactions/[id] - Delete a transaction and reverse card balance
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = getUserId(request);
    if (!userId) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const txId = parseInt(id);

    if (isNaN(txId)) {
      return NextResponse.json({ success: false, message: 'Invalid transaction ID' }, { status: 400 });
    }

    // Execute deletion and reversal inside database transaction
    const result = await transaction(async (client) => {
      // 1. Fetch transaction details to know card_id, amount, and type
      const txCheck = await client.query(
        'SELECT * FROM transactions WHERE id = $1 AND user_id = $2',
        [txId, userId]
      );

      if (txCheck.rowCount === 0) {
        throw new Error('Transaction not found or does not belong to user');
      }

      const tx = txCheck.rows[0];
      const cardId = tx.card_id;
      const amount = parseFloat(tx.amount);
      const type = tx.type;

      // 2. Fetch card to adjust balance
      const cardCheck = await client.query(
        'SELECT balance FROM cards WHERE id = $1 AND user_id = $2',
        [cardId, userId]
      );

      if (cardCheck.rowCount === 0) {
        throw new Error('Associated card not found');
      }

      const currentBalance = parseFloat(cardCheck.rows[0].balance);
      let newBalance = currentBalance;

      // Reverse transaction effect on card balance:
      // If it was an expense, adding it back increases balance.
      // If it was an income, removing it decreases balance.
      if (type === 'expense') {
        newBalance += amount;
      } else {
        newBalance -= amount;
      }

      // 3. Delete the transaction
      await client.query(
        'DELETE FROM transactions WHERE id = $1',
        [txId]
      );

      // 4. Update the card balance
      await client.query(
        'UPDATE cards SET balance = $1 WHERE id = $2',
        [newBalance, cardId]
      );

      return {
        cardId,
        newBalance,
      };
    });

    return NextResponse.json({
      success: true,
      message: 'Transaction deleted and card balance reversed successfully',
      cardId: result.cardId,
      newBalance: result.newBalance,
    });
  } catch (error: any) {
    console.error('DELETE /api/transactions/[id] error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'An internal server error occurred' },
      { status: 500 }
    );
  }
}
