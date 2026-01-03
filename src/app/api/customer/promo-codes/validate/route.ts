import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { validatePromoCode } from '@/lib/promoCodes';
import prisma from '@/lib/prisma';

// POST /api/customer/promo-codes/validate
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { code } = body;

    if (!code) {
      return NextResponse.json(
        { error: 'Promo code is required' },
        { status: 400 }
      );
    }

    const result = await validatePromoCode(code.toUpperCase(), session.user.id);

    return NextResponse.json({
      success: result.valid,
      valid: result.valid,
      discountType: result.discountType,
      discountValue: result.discountValue,
      message: result.message,
    });
  } catch (error) {
    console.error('Error validating promo code:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
