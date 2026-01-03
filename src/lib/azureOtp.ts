/**
 * Azure Communication Services Integration
 * Provides email and SMS OTP verification
 */

// For email, we use Azure Communication Services Email
// For SMS, we use Azure Communication Services SMS
// Install: npm install @azure/communication-email @azure/communication-sms

import { prisma } from './prisma';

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

    // Store OTP in database
    await prisma.otpVerification.upsert({
      where: { identifier_type: { identifier: email, type: 'EMAIL' } },
      update: { otp, expiresAt, verified: false, attempts: 0 },
      create: { identifier: email, type: 'EMAIL', otp, expiresAt },
    });

    // Check if Azure credentials are configured
    const connectionString = process.env.AZURE_COMMUNICATION_CONNECTION_STRING;
    const senderEmail = process.env.AZURE_SENDER_EMAIL;

    if (connectionString && senderEmail) {
      // Use Azure Communication Services Email
      const { EmailClient } = await import('@azure/communication-email');
      const emailClient = new EmailClient(connectionString);

      const message = {
        senderAddress: senderEmail,
        recipients: {
          to: [{ address: email }],
        },
        content: {
          subject: 'Your Makeup K Xperts Verification Code',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #1B6B4D;">Makeup K Xperts</h1>
              </div>
              <div style="background: #f9f9f9; padding: 30px; border-radius: 10px; text-align: center;">
                <h2 style="color: #333;">Verify Your Email</h2>
                <p style="color: #666; margin-bottom: 20px;">Use the code below to complete your registration:</p>
                <div style="background: #1B6B4D; color: white; font-size: 32px; font-weight: bold; padding: 15px 30px; border-radius: 8px; letter-spacing: 8px; display: inline-block;">
                  ${otp}
                </div>
                <p style="color: #999; margin-top: 20px; font-size: 14px;">
                  This code expires in ${OTP_EXPIRY_MINUTES} minutes.
                </p>
              </div>
              <p style="color: #999; font-size: 12px; text-align: center; margin-top: 20px;">
                If you didn't request this code, please ignore this email.
              </p>
            </div>
          `,
        },
      };

      const poller = await emailClient.beginSend(message);
      await poller.pollUntilDone();

      return { success: true, message: 'OTP sent to your email' };
    } else {
      // Development mode - log OTP to console
      console.log(`\n📧 EMAIL OTP for ${email}: ${otp}\n`);
      return { success: true, message: 'OTP sent to your email (dev mode - check console)' };
    }
  } catch (error) {
    console.error('Email OTP Error:', error);
    return { success: false, message: 'Failed to send OTP', error: String(error) };
  }
}

/**
 * Send SMS OTP using Azure Communication Services
 */
export async function sendSmsOTP(phone: string): Promise<SendOTPResult> {
  try {
    // Normalize phone number (ensure it starts with country code)
    const normalizedPhone = phone.startsWith('+') ? phone : `+91${phone.replace(/\D/g, '')}`;
    
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    // Store OTP in database
    await prisma.otpVerification.upsert({
      where: { identifier_type: { identifier: normalizedPhone, type: 'PHONE' } },
      update: { otp, expiresAt, verified: false, attempts: 0 },
      create: { identifier: normalizedPhone, type: 'PHONE', otp, expiresAt },
    });

    // Check if Azure credentials are configured
    const connectionString = process.env.AZURE_COMMUNICATION_CONNECTION_STRING;
    const senderPhone = process.env.AZURE_SENDER_PHONE;

    if (connectionString && senderPhone) {
      // Use Azure Communication Services SMS
      const { SmsClient } = await import('@azure/communication-sms');
      const smsClient = new SmsClient(connectionString);

      await smsClient.send({
        from: senderPhone,
        to: [normalizedPhone],
        message: `Your Makeup K Xperts verification code is: ${otp}. Valid for ${OTP_EXPIRY_MINUTES} minutes.`,
      });

      return { success: true, message: 'OTP sent to your phone' };
    } else {
      // Development mode - log OTP to console
      console.log(`\n📱 SMS OTP for ${normalizedPhone}: ${otp}\n`);
      return { success: true, message: 'OTP sent to your phone (dev mode - check console)' };
    }
  } catch (error) {
    console.error('SMS OTP Error:', error);
    return { success: false, message: 'Failed to send OTP', error: String(error) };
  }
}

/**
 * Verify OTP
 */
export async function verifyOTP(
  identifier: string,
  type: 'EMAIL' | 'PHONE',
  otp: string
): Promise<{ success: boolean; message: string }> {
  try {
    const normalizedIdentifier = type === 'PHONE' 
      ? (identifier.startsWith('+') ? identifier : `+91${identifier.replace(/\D/g, '')}`)
      : identifier;

    const record = await prisma.otpVerification.findUnique({
      where: { identifier_type: { identifier: normalizedIdentifier, type } },
    });

    if (!record) {
      return { success: false, message: 'No OTP found. Please request a new one.' };
    }

    if (record.verified) {
      return { success: true, message: 'Already verified' };
    }

    if (record.attempts >= 5) {
      return { success: false, message: 'Too many attempts. Please request a new OTP.' };
    }

    if (new Date() > record.expiresAt) {
      return { success: false, message: 'OTP expired. Please request a new one.' };
    }

    if (record.otp !== otp) {
      await prisma.otpVerification.update({
        where: { id: record.id },
        data: { attempts: record.attempts + 1 },
      });
      return { success: false, message: 'Invalid OTP. Please try again.' };
    }

    // Mark as verified
    await prisma.otpVerification.update({
      where: { id: record.id },
      data: { verified: true },
    });

    return { success: true, message: 'Verified successfully' };
  } catch (error) {
    console.error('Verify OTP Error:', error);
    return { success: false, message: 'Verification failed' };
  }
}

/**
 * Check if identifier is verified
 */
export async function isVerified(
  identifier: string,
  type: 'EMAIL' | 'PHONE'
): Promise<boolean> {
  try {
    const normalizedIdentifier = type === 'PHONE'
      ? (identifier.startsWith('+') ? identifier : `+91${identifier.replace(/\D/g, '')}`)
      : identifier;

    const record = await prisma.otpVerification.findUnique({
      where: { identifier_type: { identifier: normalizedIdentifier, type } },
    });

    return record?.verified ?? false;
  } catch {
    return false;
  }
}
