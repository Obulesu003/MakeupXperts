import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { authOptions } from '@/lib/auth';

// POST - Create Razorpay order
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { bookingId, amount } = body;

    // Verify booking exists and belongs to user
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId }
    });

    if (!booking || booking.customerId !== session.user.id) {
      return NextResponse.json(
        { error: 'Booking not found or unauthorized' },
        { status: 404 }
      );
    }

    // INTEGRATION: Check if Razorpay keys are configured
    const RAZORPAY_KEY_ID = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;
    
    // --- REAL MODE ---
    if (RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET && RAZORPAY_KEY_SECRET !== 'mock_secret') {
        try {
            const Razorpay = require('razorpay');
            const razorpay = new Razorpay({
                key_id: RAZORPAY_KEY_ID,
                key_secret: RAZORPAY_KEY_SECRET
            });

            const order = await razorpay.orders.create({
                amount: amount * 100, // Amount in paise
                currency: 'INR',
                receipt: bookingId,
                notes: {
                    bookingId,
                    customerId: session.user.id
                }
            });

            return NextResponse.json({
                orderId: order.id,
                amount: order.amount,
                currency: order.currency,
                keyId: RAZORPAY_KEY_ID
            });
        } catch (rpError) {
            console.error('Razorpay Order Creation Failed:', rpError);
            return NextResponse.json({ error: 'Payment gateway error' }, { status: 502 });
        }
    }

    // --- MOCK MODE (Fallback) ---
    console.warn('⚠️ Razorpay keys missing or invalid. Using MOCK payment mode.');
    
    const mockOrder = {
      id: `order_mock_${Date.now()}`,
      amount: amount * 100,
      currency: 'INR',
      receipt: bookingId
    };

    return NextResponse.json({
      orderId: mockOrder.id,
      amount: mockOrder.amount,
      currency: mockOrder.currency,
      keyId: 'mock_key_id'
    });
  } catch (error) {
    console.error('Payment order creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create payment order' },
      { status: 500 }
    );
  }
}
