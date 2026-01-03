import { NextRequest, NextResponse } from 'next/server';
import { verifyOTP } from '@/lib/azureOtp';

export async function POST(request: NextRequest) {
  try {
    const { identifier, type, otp } = await request.json();

    if (!identifier || !type || !otp) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (type !== 'EMAIL' && type !== 'PHONE') {
      return NextResponse.json(
        { error: 'Type must be EMAIL or PHONE' },
        { status: 400 }
      );
    }

    const result = await verifyOTP(identifier, type, otp);

    if (result.success) {
      return NextResponse.json({ success: true, message: result.message });
    } else {
      return NextResponse.json(
        { success: false, error: result.message },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Verify OTP error:', error);
    return NextResponse.json(
      { error: 'Verification failed' },
      { status: 500 }
    );
  }
}
