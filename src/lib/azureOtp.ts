/**
 * OTP Verification System
 * Provides email and SMS OTP verification
 */

import { prisma } from "./prisma";
import { sendOTPEmail } from "./gmailEmail";

// Generate 6-digit OTP
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// OTP expiry time in minutes
const OTP_EXPIRY_MINUTES = 5;

interface SendOTPResult {
  success: boolean;
  message: string;
  error?: string;
}

/**
 * Send Email OTP using Azure Communication Services
 */
export async function sendEmailOTP(email: string): Promise<SendOTPResult> {
  try {
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    // Run DB storage and Email sending in parallel for better performance
    const [_, emailResult] = await Promise.all([
      prisma.otpVerification.upsert({
        where: { identifier_type: { identifier: email, type: "EMAIL" } },
        update: { otp, expiresAt, verified: false, attempts: 0 },
        create: { identifier: email, type: "EMAIL", otp, expiresAt },
      }),
      sendOTPEmail(email, otp)
    ]);

    if (emailResult.success) {
      return { success: true, message: "OTP sent to your email" };
    } else {
      // Fallback to console logging ONLY in Development
      if (process.env.NODE_ENV === "development") {
        console.log(`\n📧 EMAIL OTP for ${email}: ${otp}\n`);
        return {
          success: true,
          message: "OTP sent to your email (DEV CHECK CONSOLE)",
        };
      }
      
      return {
        success: false,
        message: "Failed to send OTP email. Please try again later.",
      };
    }
  } catch (error) {
    console.error("Email OTP Error:", error);
    return {
      success: false,
      message: "Failed to send OTP",
      error: String(error),
    };
  }
}

/**
 * Send SMS OTP using Twilio
 */
export async function sendSmsOTP(phone: string): Promise<SendOTPResult> {
  try {
    // Normalize phone number (ensure it starts with country code)
    const normalizedPhone = phone.startsWith("+")
      ? phone
      : `+91${phone.replace(/\D/g, "")}`;

    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    // Store OTP in database
    await prisma.otpVerification.upsert({
      where: {
        identifier_type: { identifier: normalizedPhone, type: "PHONE" },
      },
      update: { otp, expiresAt, verified: false, attempts: 0 },
      create: { identifier: normalizedPhone, type: "PHONE", otp, expiresAt },
    });

    // Check if Twilio credentials are configured
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioPhone = process.env.TWILIO_PHONE_NUMBER;

    if (accountSid && authToken && twilioPhone) {
      // Use Twilio for SMS
      const twilio = (await import("twilio")).default;
      const client = twilio(accountSid, authToken);

      await client.messages.create({
        body: `Your Makeup Xperts verification code is: ${otp}. Valid for ${OTP_EXPIRY_MINUTES} minutes.`,
        from: twilioPhone,
        to: normalizedPhone,
      });

      return { success: true, message: "OTP sent to your phone" };
    } else {
      // Development mode - log OTP to console
      if (process.env.NODE_ENV === "development") {
        console.log(`\n📱 SMS OTP for ${normalizedPhone}: ${otp}\n`);
        return {
          success: true,
          message: "OTP sent to your phone (DEV CHECK CONSOLE)",
        };
      }

      return {
        success: false,
        message: "SMS service not configured. Please try email.",
      };
    }
  } catch (error: any) {
    console.error("[Twilio Error Details]:", {
      code: error.code,
      message: error.message,
      moreInfo: error.moreInfo,
    });
    console.error("SMS OTP Error:", error);
    return {
      success: false,
      message: "Failed to send OTP",
      error: String(error),
    };
  }
}

/**
 * Verify OTP
 */
export async function verifyOTP(
  identifier: string,
  type: "EMAIL" | "PHONE",
  otp: string,
): Promise<{ success: boolean; message: string }> {
  try {
    const normalizedIdentifier =
      type === "PHONE"
        ? identifier.startsWith("+")
          ? identifier
          : `+91${identifier.replace(/\D/g, "")}`
        : identifier;

    const record = await prisma.otpVerification.findUnique({
      where: { identifier_type: { identifier: normalizedIdentifier, type } },
    });

    if (!record) {
      return {
        success: false,
        message: "No OTP found. Please request a new one.",
      };
    }

    if (record.verified) {
      return { success: true, message: "Already verified" };
    }

    if (record.attempts >= 5) {
      return {
        success: false,
        message: "Too many attempts. Please request a new OTP.",
      };
    }

    if (new Date() > record.expiresAt) {
      return {
        success: false,
        message: "OTP expired. Please request a new one.",
      };
    }

    if (record.otp !== otp) {
      await prisma.otpVerification.update({
        where: { id: record.id },
        data: { attempts: record.attempts + 1 },
      });
      return { success: false, message: "Invalid OTP. Please try again." };
    }

    // Mark as verified
    await prisma.otpVerification.update({
      where: { id: record.id },
      data: { verified: true },
    });

    return { success: true, message: "Verified successfully" };
  } catch (error) {
    console.error("Verify OTP Error:", error);
    return { success: false, message: "Verification failed" };
  }
}

/**
 * Check if identifier is verified
 */
export async function isVerified(
  identifier: string,
  type: "EMAIL" | "PHONE",
): Promise<boolean> {
  try {
    const normalizedIdentifier =
      type === "PHONE"
        ? identifier.startsWith("+")
          ? identifier
          : `+91${identifier.replace(/\D/g, "")}`
        : identifier;

    const record = await prisma.otpVerification.findUnique({
      where: { identifier_type: { identifier: normalizedIdentifier, type } },
    });

    return record?.verified ?? false;
  } catch {
    return false;
  }
}
