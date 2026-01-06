import Razorpay from "razorpay";

interface RefundResult {
  success: boolean;
  refundId?: string;
  error?: string;
}

interface PayoutResult {
  success: boolean;
  payoutId?: string;
  utr?: string;
  error?: string;
}

interface BankDetails {
  accountNumber: string;
  ifscCode: string;
  accountHolderName: string;
}

/**
 * Get Razorpay client instance
 * PRODUCTION: Razorpay credentials are now REQUIRED
 */
function getRazorpayClient(): Razorpay {
  const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    throw new Error("Razorpay credentials not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.");
  }

  return new Razorpay({
    key_id: RAZORPAY_KEY_ID,
    key_secret: RAZORPAY_KEY_SECRET,
  });
}

/**
 * Process refund via Razorpay
 * PRODUCTION MODE: No mock fallback
 */
export async function processRazorpayRefund(
  paymentId: string,
  amount: number, // in INR
  notes: Record<string, string>,
): Promise<RefundResult> {
  try {
    const razorpay = getRazorpayClient();

    const refund = await razorpay.payments.refund(paymentId, {
      amount: Math.round(amount * 100), // Convert to paise (integer)
      notes: notes,
    });

    return { success: true, refundId: refund.id };
  } catch (error: any) {
    console.error("[REFUND] Razorpay refund failed:", error);
    return { 
      success: false, 
      error: error.message || "Refund failed. Please contact support." 
    };
  }
}

/**
 * Process a payout to artist's bank account via Razorpay Payouts API
 * PRODUCTION MODE: Requires RazorpayX activation
 */
export async function processRazorpayPayout(
  amount: number, // in INR
  bankDetails: BankDetails,
  reference: string,
  notes: Record<string, string>,
): Promise<PayoutResult> {
  try {
    const razorpay = getRazorpayClient();
    const accountNumber = process.env.RAZORPAY_ACCOUNT_NUMBER;

    if (!accountNumber) {
      return { 
        success: false, 
        error: "RazorpayX account not configured. Set RAZORPAY_ACCOUNT_NUMBER." 
      };
    }

    // Create a fund account first (required for payouts)
    const fundAccount = await (razorpay as any).fundAccount.create({
      contact_id: reference,
      account_type: "bank_account",
      bank_account: {
        name: bankDetails.accountHolderName,
        ifsc: bankDetails.ifscCode,
        account_number: bankDetails.accountNumber,
      },
    });

    // Create payout
    const payout = await (razorpay as any).payouts.create({
      account_number: accountNumber,
      fund_account_id: fundAccount.id,
      amount: Math.round(amount * 100), // in paise
      currency: "INR",
      mode: "IMPS", // IMPS for fast transfer
      purpose: "payout",
      queue_if_low_balance: true,
      reference_id: reference,
      narration: "Makeup Xpert Artist Payout",
      notes: notes,
    });

    return { 
      success: true, 
      payoutId: payout.id,
      utr: payout.utr || undefined
    };
  } catch (error: any) {
    console.error("[PAYOUT] Razorpay payout failed:", error);
    
    // Provide helpful error for RazorpayX activation
    if (error.message?.includes("not activated") || error.statusCode === 400) {
      return {
        success: false,
        error: "RazorpayX is not activated. Please activate it in your Razorpay dashboard to process payouts."
      };
    }
    
    return { 
      success: false, 
      error: error.message || "Payout failed. Please try again." 
    };
  }
}

/**
 * Check payout status
 */
export async function getPayoutStatus(payoutId: string): Promise<{
  status: string;
  utr?: string;
  error?: string;
}> {
  try {
    const razorpay = getRazorpayClient();
    const payout = await (razorpay as any).payouts.fetch(payoutId);
    return { 
      status: payout.status, 
      utr: payout.utr 
    };
  } catch (error: any) {
    console.error("[PAYOUT STATUS] Error:", error);
    return { 
      status: "error", 
      error: error.message || "Failed to fetch payout status" 
    };
  }
}
