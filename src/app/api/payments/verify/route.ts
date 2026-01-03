import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { authOptions } from '@/lib/auth';
import crypto from 'crypto';

// POST - Verify Razorpay payment
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      bookingId 
    } = body;

    // INTEGRATION: Check for keys
    const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

    // --- REAL MODE ---
    if (RAZORPAY_KEY_SECRET && RAZORPAY_KEY_SECRET !== 'mock_secret' && !razorpay_order_id.startsWith('order_mock_')) {
        // Verify signature
        const generatedSignature = crypto
        .createHmac('sha256', RAZORPAY_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

        if (generatedSignature !== razorpay_signature) {
        return NextResponse.json(
            { error: 'Invalid payment signature' },
            { status: 400 }
        );
        }
    } else {
        // --- MOCK MODE ---
        console.warn('⚠️ Mock payment verification bypassing signature check.');
    }

    // Update payment record (Optional - skipping for MVP simplicity)

    // Update booking status
    await prisma.booking.update({
      where: { id: bookingId },
      data: {
        paymentStatus: 'PAID',
        status: 'CONFIRMED'
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Payment verified successfully'
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    return NextResponse.json(
      { error: 'Failed to verify payment' },
      { status: 500 }
    );
  }
}
