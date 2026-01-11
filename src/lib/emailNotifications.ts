// Email Notification System

import nodemailer from "nodemailer";
import { logger } from "@/lib/logger";
import { CircuitBreaker } from "@/lib/circuit-breaker";

// Initialize Nodemailer Transporter
// Lazy Transporter initialization to prevent build-time evaluation
let transporterInstance: nodemailer.Transporter | null = null;

function getTransporter() {
  if (transporterInstance) return transporterInstance;
  
  transporterInstance = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.GMAIL_USER || process.env.SMTP_USER,
      pass: process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASSWORD,
    },
  });
  return transporterInstance;
}

const emailBreaker = new CircuitBreaker("Email_SMTP", {
  failureThreshold: 5,
  resetTimeout: 60000 // 1 minute
});

const FROM_EMAIL = process.env.FROM_EMAIL || process.env.GMAIL_USER || "makeupxpert.in@gmail.com";
const COMPANY_NAME = "Makeup Xpert";

// Helper: Send with Circuit Breaker & Logging
async function sendWithBreaker(
  to: string,
  subject: string,
  html: string,
  logLabel: string
) {
  const transporter = getTransporter();
  // Check if credentials exist
  if (!(transporter as any).options.auth?.user || !(transporter as any).options.auth?.pass) {
    logger.warn(`[EMAIL] SMTP credentials missing. Would send ${logLabel}`, { to });
    return { success: false, error: "Email service not configured (Missing Credentials)" };
  }

  try {
    return await emailBreaker.execute(async () => {
      const result = await (getTransporter() as any).sendMail({
        from: `"${COMPANY_NAME}" <${FROM_EMAIL}>`,
        to,
        subject,
        html,
      });
      logger.info(`[EMAIL] ${logLabel} sent`, { messageId: result.messageId, to });
      return { success: true, result };
    });
  } catch (error: any) {
    logger.error(`[EMAIL] Failed to send ${logLabel}`, { error: error.message });
    return { success: false, error: error.message };
  }
}


// ============================================
// EMAIL TEMPLATES
// ============================================

const TEMPLATES = {
  tierUpgrade: (
    name: string,
    oldTier: string,
    newTier: string,
    benefits: string[],
  ) => ({
    subject: `🎉 Congratulations! You've been upgraded to ${newTier}!`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: 'Inter', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #e91e63, #9c27b0); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #fff; padding: 30px; border: 1px solid #eee; }
            .footer { background: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 10px 10px; }
            .badge { display: inline-block; background: #ffd700; color: #333; padding: 10px 20px; border-radius: 25px; font-weight: bold; font-size: 24px; }
            .benefits { background: #f0fdf4; padding: 20px; border-radius: 10px; margin: 20px 0; }
            .benefit-item { padding: 8px 0; display: flex; align-items: center; }
            .benefit-icon { margin-right: 10px; }
            .cta-button { display: inline-block; background: linear-gradient(135deg, #e91e63, #9c27b0); color: white; padding: 15px 30px; border-radius: 25px; text-decoration: none; font-weight: bold; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Tier Upgrade!</h1>
            </div>
            <div class="content">
              <p>Hi ${name},</p>
              <p>Congratulations! Your loyalty has been recognized. You've been upgraded from <strong>${oldTier}</strong> to:</p>
              <p style="text-align: center;">
                <span class="badge">${newTier}</span>
              </p>
              <div class="benefits">
                <h3>Your New Benefits:</h3>
                ${benefits.map((b) => `<div class="benefit-item"><span class="benefit-icon">✅</span>${b}</div>`).join("")}
              </div>
              <p>Thank you for being a valued customer!</p>
              <p style="text-align: center;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/customer/dashboard" class="cta-button">View Your Dashboard</a>
              </p>
            </div>
            <div class="footer">
              <p>${COMPANY_NAME} | Your Beauty, Our Priority</p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),

  achievementUnlocked: (
    name: string,
    achievementName: string,
    achievementIcon: string,
    pointsReward: number,
    discountReward?: number,
  ) => ({
    subject: `🏆 Achievement Unlocked: ${achievementName}!`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: 'Inter', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #fff; padding: 30px; border: 1px solid #eee; }
            .footer { background: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 10px 10px; }
            .achievement-icon { font-size: 80px; display: block; text-align: center; margin: 20px 0; }
            .rewards { display: flex; justify-content: center; gap: 20px; margin: 20px 0; }
            .reward-item { background: #f0fdf4; padding: 15px 25px; border-radius: 10px; text-align: center; }
            .reward-value { font-size: 24px; font-weight: bold; color: #10b981; }
            .cta-button { display: inline-block; background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 15px 30px; border-radius: 25px; text-decoration: none; font-weight: bold; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🏆 Achievement Unlocked!</h1>
            </div>
            <div class="content">
              <p>Hi ${name},</p>
              <p>Amazing! You've unlocked a new achievement:</p>
              <div class="achievement-icon">${achievementIcon}</div>
              <h2 style="text-align: center;">${achievementName}</h2>
              <div class="rewards">
                <div class="reward-item">
                  <div class="reward-value">+${pointsReward}</div>
                  <div>Points Earned</div>
                </div>
                ${
                  discountReward
                    ? `
                <div class="reward-item">
                  <div class="reward-value">+${discountReward}%</div>
                  <div>Discount Earned</div>
                </div>
                `
                    : ""
                }
              </div>
              <p style="text-align: center;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/customer/achievements" class="cta-button">View All Achievements</a>
              </p>
            </div>
            <div class="footer">
              <p>${COMPANY_NAME} | Your Beauty, Our Priority</p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),

  flashSaleNotification: (
    name: string,
    saleName: string,
    discount: string,
    endsAt: string,
  ) => ({
    subject: `⚡ Flash Sale Alert: ${discount} - Limited Time!`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: 'Inter', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #ff6a00, #ee0979); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #fff; padding: 30px; border: 1px solid #eee; }
            .footer { background: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 10px 10px; }
            .discount-badge { display: inline-block; background: #ff6a00; color: white; padding: 15px 30px; border-radius: 25px; font-weight: bold; font-size: 32px; }
            .timer { background: #fef3c7; padding: 15px; border-radius: 10px; text-align: center; margin: 20px 0; }
            .cta-button { display: inline-block; background: linear-gradient(135deg, #ff6a00, #ee0979); color: white; padding: 15px 30px; border-radius: 25px; text-decoration: none; font-weight: bold; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>⚡ Flash Sale!</h1>
            </div>
            <div class="content">
              <p>Hi ${name},</p>
              <p>A flash sale is live just for you!</p>
              <h2 style="text-align: center;">${saleName}</h2>
              <p style="text-align: center;">
                <span class="discount-badge">${discount}</span>
              </p>
              <div class="timer">
                <p>⏰ <strong>Hurry!</strong> Sale ends: ${endsAt}</p>
              </div>
              <p style="text-align: center;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/customer/flash-sales" class="cta-button">Claim Your Slot</a>
              </p>
            </div>
            <div class="footer">
              <p>${COMPANY_NAME} | Your Beauty, Our Priority</p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),

  reputationWarning: (name: string, currentScore: number, reason: string) => ({
    subject: `⚠️ Important: Your Account Reputation Update`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: 'Inter', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #f59e0b, #d97706); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #fff; padding: 30px; border: 1px solid #eee; }
            .footer { background: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 10px 10px; }
            .score-box { background: #fef3c7; padding: 20px; border-radius: 10px; text-align: center; margin: 20px 0; }
            .score { font-size: 48px; font-weight: bold; color: #f59e0b; }
            .warning-box { background: #fef2f2; border-left: 4px solid #ef4444; padding: 15px; margin: 20px 0; }
            .tips { background: #f0fdf4; padding: 20px; border-radius: 10px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>⚠️ Reputation Update</h1>
            </div>
            <div class="content">
              <p>Hi ${name},</p>
              <p>We noticed some changes to your account reputation score.</p>
              <div class="score-box">
                <div class="score">${currentScore}/100</div>
                <p>Current Reputation Score</p>
              </div>
              <div class="warning-box">
                <strong>Reason:</strong> ${reason}
              </div>
              <div class="tips">
                <h3>How to improve your score:</h3>
                <ul>
                  <li>Complete bookings on time</li>
                  <li>Leave positive reviews for artists</li>
                  <li>Avoid late cancellations</li>
                  <li>Maintain professional communication</li>
                </ul>
              </div>
              <p>We value you as a customer and want to help you maintain a great reputation!</p>
            </div>
            <div class="footer">
              <p>${COMPANY_NAME} | Your Beauty, Our Priority</p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),

  voucherRedemption: (
    name: string,
    itemName: string,
    voucherCode: string,
    voucherValue: number,
    expiresAt: string,
  ) => ({
    subject: `🎟️ Your Voucher is Ready: ${itemName}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: 'Inter', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #fff; padding: 30px; border: 1px solid #eee; }
            .footer { background: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 10px 10px; }
            .voucher-box { background: linear-gradient(135deg, #f0fdf4, #dcfce7); border: 2px dashed #10b981; padding: 30px; border-radius: 10px; text-align: center; margin: 20px 0; }
            .voucher-code { font-size: 32px; font-weight: bold; font-family: monospace; color: #10b981; letter-spacing: 3px; }
            .voucher-value { font-size: 24px; color: #059669; margin-top: 10px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎟️ Voucher Ready!</h1>
            </div>
            <div class="content">
              <p>Hi ${name},</p>
              <p>Your redemption was successful! Here's your voucher:</p>
              <h3 style="text-align: center;">${itemName}</h3>
              <div class="voucher-box">
                <div class="voucher-code">${voucherCode}</div>
                <div class="voucher-value">₹${voucherValue} OFF</div>
              </div>
              <p style="text-align: center;">⏰ <strong>Expires:</strong> ${expiresAt}</p>
              <p>Use this code at checkout to apply your discount!</p>
            </div>
            <div class="footer">
              <p>${COMPANY_NAME} | Your Beauty, Our Priority</p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),

  campaignNotification: (
    name: string,
    campaignName: string,
    discount: string,
    endDate: string,
  ) => ({
    subject: `🎊 Special Offer: ${campaignName} - ${discount}!`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: 'Inter', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #e91e63, #9c27b0); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #fff; padding: 30px; border: 1px solid #eee; }
            .footer { background: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 10px 10px; }
            .discount-badge { display: inline-block; background: linear-gradient(135deg, #e91e63, #9c27b0); color: white; padding: 15px 30px; border-radius: 25px; font-weight: bold; font-size: 28px; }
            .cta-button { display: inline-block; background: linear-gradient(135deg, #e91e63, #9c27b0); color: white; padding: 15px 30px; border-radius: 25px; text-decoration: none; font-weight: bold; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎊 ${campaignName}</h1>
            </div>
            <div class="content">
              <p>Hi ${name},</p>
              <p>Celebrate with us! We have a special offer just for you:</p>
              <p style="text-align: center;">
                <span class="discount-badge">${discount}</span>
              </p>
              <p style="text-align: center;">Valid until <strong>${endDate}</strong></p>
              <p style="text-align: center;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/customer/campaigns" class="cta-button">Book Now & Save</a>
              </p>
            </div>
            <div class="footer">
              <p>${COMPANY_NAME} | Your Beauty, Our Priority</p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),

  adminAlert: (
    alertType: string,
    customerName: string,
    severity: string,
    details: string,
  ) => ({
    subject: `🚨 Admin Alert: ${alertType} - ${severity} Severity`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: 'Inter', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #ef4444; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #fff; padding: 30px; border: 1px solid #eee; }
            .footer { background: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 10px 10px; }
            .alert-box { background: #fef2f2; border-left: 4px solid #ef4444; padding: 20px; margin: 20px 0; }
            .severity-badge { display: inline-block; padding: 5px 15px; border-radius: 15px; font-weight: bold; text-transform: uppercase; }
            .severity-high { background: #ef4444; color: white; }
            .severity-medium { background: #f59e0b; color: white; }
            .severity-low { background: #3b82f6; color: white; }
            .cta-button { display: inline-block; background: #ef4444; color: white; padding: 15px 30px; border-radius: 25px; text-decoration: none; font-weight: bold; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🚨 Admin Alert</h1>
            </div>
            <div class="content">
              <h2>${alertType}</h2>
              <p><strong>Customer:</strong> ${customerName}</p>
              <p><strong>Severity:</strong> <span class="severity-badge severity-${severity.toLowerCase()}">${severity}</span></p>
              <div class="alert-box">
                <strong>Details:</strong><br>
                ${details}
              </div>
              <p style="text-align: center;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/admin/reputation" class="cta-button">View in Dashboard</a>
              </p>
            </div>
            <div class="footer">
              <p>${COMPANY_NAME} Admin System</p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),

  otpVerification: (otp: string) => ({
    subject: `🔐 Your Verification Code: ${otp}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: 'Inter', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #333, #000); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #fff; padding: 30px; border: 1px solid #eee; }
            .footer { background: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 10px 10px; }
            .otp-box { background: #f3f4f6; letter-spacing: 5px; font-size: 36px; font-weight: bold; text-align: center; padding: 20px; border-radius: 8px; margin: 20px 0; border: 2px dashed #ccc; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Verification Code</h1>
            </div>
            <div class="content">
              <p>Hello,</p>
              <p>Use the code below to verify your email address. This code is valid for 10 minutes.</p>
              <div class="otp-box">${otp}</div>
              <p>If you didn't request this code, you can ignore this email.</p>
            </div>
            <div class="footer">
              <p>${COMPANY_NAME} | Secure Verification</p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),

  generalNotification: (
    name: string,
    title: string,
    message: string,
    link?: string,
  ) => ({
    subject: `📢 ${title}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: 'Inter', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #333; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #fff; padding: 30px; border: 1px solid #eee; }
            .footer { background: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 10px 10px; }
            .cta-button { display: inline-block; background: #333; color: white; padding: 15px 30px; border-radius: 25px; text-decoration: none; font-weight: bold; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>${title}</h1>
            </div>
            <div class="content">
              <p>Hi ${name},</p>
              <p>${message}</p>
              ${
                link
                  ? `
              <p style="text-align: center;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL}${link}" class="cta-button">View Details</a>
              </p>
              `
                  : ""
              }
            </div>
            <div class="footer">
              <p>${COMPANY_NAME} | Your Beauty, Our Priority</p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),

  artistWelcome: (name: string) => ({
    subject: `🎉 Welcome to the Makeup Xpert Team!`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: 'Inter', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #fff; padding: 30px; border: 1px solid #eee; }
            .footer { background: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 10px 10px; }
            .cta-button { display: inline-block; background: #10b981; color: white; padding: 15px 30px; border-radius: 25px; text-decoration: none; font-weight: bold; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>You're Approved! 🎉</h1>
            </div>
            <div class="content">
              <p>Hi ${name},</p>
              <p>Great news! Your artist profile has been approved by our team.</p>
              <p>You can now log in, manage your profile, and start accepting bookings from clients across Bangalore.</p>
              <div style="background: #f0fdf4; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <strong>Next Steps:</strong>
                <ul>
                  <li>Complete your portfolio with your best work</li>
                  <li>Set up your availability calendar</li>
                  <li>Share your profile link on social media</li>
                </ul>
              </div>
              <p style="text-align: center;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/artist/dashboard" class="cta-button">Go to Artist Dashboard</a>
              </p>
            </div>
            <div class="footer">
              <p>${COMPANY_NAME} | Artist Success Team</p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),

  artistRejection: (name: string, reason: string) => ({
    subject: `Update on your Makeup Xpert Application`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: 'Inter', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #666; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #fff; padding: 30px; border: 1px solid #eee; }
            .footer { background: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 10px 10px; }
            .feedback-box { background: #f3f4f6; padding: 15px; border-left: 4px solid #666; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Application Status</h1>
            </div>
            <div class="content">
              <p>Hi ${name},</p>
              <p>Thank you for your interest in joining Makeup Xpert.</p>
              <p>Our team has reviewed your profile. Unfortunately, we cannot approve your application at this time.</p>
              <div class="feedback-box">
                <strong>Reason / Feedback:</strong><br>
                ${reason || "Profile does not meet our current requirements."}
              </div>
              <p>You may update your profile and re-apply, or contact support if you believe this is an error.</p>
            </div>
            <div class="footer">
              <p>${COMPANY_NAME} | Artist Support</p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),

  adminNewArtistAlert: (name: string, email: string, phone: string, city: string) => ({
    subject: `🆕 New Artist Registration: ${name}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: 'Inter', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #3b82f6; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #fff; padding: 30px; border: 1px solid #eee; }
            .footer { background: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 10px 10px; }
            .info-box { background: #eff6ff; padding: 15px; border-radius: 8px; margin: 20px 0; }
            .cta-button { display: inline-block; background: #3b82f6; color: white; padding: 15px 30px; border-radius: 25px; text-decoration: none; font-weight: bold; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🆕 New Artist Signup</h1>
            </div>
            <div class="content">
              <p>A new artist has registered and is waiting for approval.</p>
              <div class="info-box">
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Phone:</strong> ${phone}</p>
                <p><strong>Location:</strong> ${city}</p>
              </div>
              <p>Please review their profile and documents in the admin panel.</p>
              <p style="text-align: center;">
                <a href="${process.env.NEXT_PUBLIC_APP_URL}/admin/artists" class="cta-button">Review Artist</a>
              </p>
            </div>
            <div class="footer">
              <p>${COMPANY_NAME} Admin System</p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),

  artistRegistrationReceived: (name: string) => ({
    subject: `🎨 We've Received Your Artist Application - ${COMPANY_NAME}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: 'Inter', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #daa520, #b8860b); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #fff; padding: 30px; border: 1px solid #eee; }
            .footer { background: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 10px 10px; }
            .status-badge { display: inline-block; background: #fef3c7; color: #92400e; padding: 8px 16px; border-radius: 20px; font-weight: 600; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Application Received!</h1>
            </div>
            <div class="content">
              <p>Hi ${name},</p>
              <p>Thank you for your interest in joining the **${COMPANY_NAME}** elite artist network!</p>
              <p>Your profile and documents have been successfully submitted for review.</p>
              
              <div style="text-align: center;">
                <div class="status-badge">Status: Verification in Progress</div>
              </div>

              <p><strong>What's next?</strong></p>
              <ul>
                <li>Our team will manually review your profile and verification documents.</li>
                <li>This process typically takes <strong>24-48 hours</strong>.</li>
                <li>You will receive another email once your account is approved.</li>
              </ul>

              <p>In the meantime, feel free to log in and explore your artist dashboard to get familiar with our platform tools.</p>
            </div>
            <div class="footer">
              <p>${COMPANY_NAME} | Empowering Beauty Professionals</p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),
};

// ============================================
// SEND EMAIL FUNCTIONS
// ============================================

export async function sendTierUpgradeEmail(
  email: string,
  name: string,
  oldTier: string,
  newTier: string,
  benefits: string[],
) {
  const template = TEMPLATES.tierUpgrade(name, oldTier, newTier, benefits);
  return sendWithBreaker(email, template.subject, template.html, "Tier Upgrade");
}

export async function sendAchievementEmail(
  email: string,
  name: string,
  achievementName: string,
  achievementIcon: string,
  pointsReward: number,
  discountReward?: number,
) {
  const template = TEMPLATES.achievementUnlocked(
      name,
      achievementName,
      achievementIcon,
      pointsReward,
      discountReward,
    );
  return sendWithBreaker(email, template.subject, template.html, "Achievement");
}

export async function sendFlashSaleEmail(
  email: string,
  name: string,
  saleName: string,
  discount: string,
  endsAt: string,
) {
  const template = TEMPLATES.flashSaleNotification(
      name,
      saleName,
      discount,
      endsAt,
    );
  return sendWithBreaker(email, template.subject, template.html, "Flash Sale");
}

export async function sendReputationWarningEmail(
  email: string,
  name: string,
  currentScore: number,
  reason: string,
) {
  const template = TEMPLATES.reputationWarning(name, currentScore, reason);
  return sendWithBreaker(email, template.subject, template.html, "Reputation Warning");
}

export async function sendVoucherEmail(
  email: string,
  name: string,
  itemName: string,
  voucherCode: string,
  voucherValue: number,
  expiresAt: string,
) {
  const template = TEMPLATES.voucherRedemption(
      name,
      itemName,
      voucherCode,
      voucherValue,
      expiresAt,
    );
  return sendWithBreaker(email, template.subject, template.html, "Voucher");
}

export async function sendCampaignEmail(
  email: string,
  name: string,
  campaignName: string,
  discount: string,
  endDate: string,
) {
  const template = TEMPLATES.campaignNotification(
      name,
      campaignName,
      discount,
      endDate,
    );
  return sendWithBreaker(email, template.subject, template.html, "Campaign");
}

export async function sendAdminAlertEmail(
  adminEmail: string,
  alertType: string,
  customerName: string,
  severity: string,
  details: string,
) {
  const template = TEMPLATES.adminAlert(
      alertType,
      customerName,
      severity,
      details,
    );
  return sendWithBreaker(adminEmail, template.subject, template.html, "Admin Alert");
}

export async function sendOtpEmail(email: string, otp: string) {
  const template = TEMPLATES.otpVerification(otp);
  return sendWithBreaker(email, template.subject, template.html, "OTP");
}

export async function sendArtistWelcomeEmail(email: string, name: string) {
  const template = TEMPLATES.artistWelcome(name);
  return sendWithBreaker(email, template.subject, template.html, "Artist Welcome");
}

export async function sendArtistRejectionEmail(email: string, name: string, reason: string) {
  const template = TEMPLATES.artistRejection(name, reason);
  return sendWithBreaker(email, template.subject, template.html, "Artist Rejection");
}

export async function sendArtistRegistrationEmail(email: string, name: string) {
  const template = TEMPLATES.artistRegistrationReceived(name);
  return sendWithBreaker(email, template.subject, template.html, "Artist Registration Received");
}

export async function sendAdminNewArtistNotification(name: string, email: string, phone: string, city: string) {
  const adminEmail = process.env.ADMIN_EMAIL || "makeupxpert.in@gmail.com";
  const template = TEMPLATES.adminNewArtistAlert(name, email, phone, city);
  return sendWithBreaker(adminEmail, template.subject, template.html, "Admin New Artist Alert");
}

// ============================================
// BATCH EMAIL FUNCTIONS
// ============================================

export async function sendGeneralNotificationEmail(
  email: string,
  name: string,
  title: string,
  message: string,
  link?: string,
) {
  const template = TEMPLATES.generalNotification(name, title, message, link);
  return sendWithBreaker(email, template.subject, template.html, "General Notification");
}

export async function sendBulkCampaignEmails(
  recipients: Array<{ email: string; name: string }>,
  campaignName: string,
  discount: string,
  endDate: string,
) {
  const results = await Promise.allSettled(
    recipients.map((r) =>
      sendCampaignEmail(r.email, r.name, campaignName, discount, endDate),
    ),
  );

  const successful = results.filter((r) => r.status === "fulfilled").length;
  const failed = results.filter((r) => r.status === "rejected").length;

  console.log(
    `[EMAIL] Bulk campaign emails: ${successful} sent, ${failed} failed`,
  );
  return { successful, failed, total: recipients.length };
}

export async function sendWelcomeEmail(email: string, name: string) {
  // Use shared transporter check
  const transporter = getTransporter();
  if (!(transporter as any).options.auth?.user) {
    console.log(
      "[EMAIL] SMTP not configured. Would send welcome email to:",
      email,
    );
    return { success: false, error: "Email service not configured" };
  }

  try {
    const template = {
      subject: `Welcome to ${COMPANY_NAME}!`,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: 'Inter', Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #e91e63, #9c27b0); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #fff; padding: 30px; border: 1px solid #eee; }
              .footer { background: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 10px 10px; }
              .cta-button { display: inline-block; background: linear-gradient(135deg, #e91e63, #9c27b0); color: white; padding: 15px 30px; border-radius: 25px; text-decoration: none; font-weight: bold; margin-top: 20px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>Welcome to ${COMPANY_NAME}!</h1>
              </div>
              <div class="content">
                <p>Hi ${name},</p>
                <p>We are thrilled to have you join our community!</p>
                <p>Explore our premium cleanup and makeup services, book your favorite artists, and start earning loyalty points with every booking.</p>
                <p style="text-align: center;">
                  <a href="${process.env.NEXT_PUBLIC_APP_URL}/customer/dashboard" class="cta-button">Explore Services</a>
                </p>
              </div>
              <div class="footer">
                <p>${COMPANY_NAME} | Your Beauty, Our Priority</p>
              </div>
            </div>
          </body>
        </html>
      `
    };

    const result = await emailBreaker.execute(async () => {
      return await (getTransporter() as any).sendMail({
        from: `"${COMPANY_NAME}" <${FROM_EMAIL}>`,
        to: email,
        subject: template.subject,
        html: template.html,
      });
    });

    console.log("[EMAIL] Welcome email sent:", result.messageId);
    return { success: true, result };
  } catch (error) {
    console.error("[EMAIL] Error sending welcome email:", error);
    return { success: false, error };
  }
}



export async function sendBulkFlashSaleEmails(
  recipients: Array<{ email: string; name: string }>,
  saleName: string,
  discount: string,
  endsAt: string,
) {
  const results = await Promise.allSettled(
    recipients.map((r) =>
      sendFlashSaleEmail(r.email, r.name, saleName, discount, endsAt),
    ),
  );

  const successful = results.filter((r) => r.status === "fulfilled").length;
  const failed = results.filter((r) => r.status === "rejected").length;

  console.log(
    `[EMAIL] Bulk flash sale emails: ${successful} sent, ${failed} failed`,
  );
  return { successful, failed, total: recipients.length };
}

// ============================================
// EMERGENCY PAYOUT EMAIL (FOR ADMIN)
// ============================================

type BankDetailsForEmail = {
  accountHolderName: string;
  accountNumber: string;
  bankName: string;
  ifscCode: string;
  upiId?: string | null;
};

export async function sendEmergencyPayoutEmail(
  adminEmails: string[],
  artistName: string,
  artistPhone: string,
  amount: number,
  reason: string,
  bankDetails: BankDetailsForEmail,
  approveLink: string,
  rejectLink: string,
  // ... other details
) {
  const transporter = getTransporter();
  if (!(transporter as any).options.auth?.user) {
    console.log(
      "[EMAIL] SMTP not configured. Would send emergency payout email to admins:",
      adminEmails,
    );
    return { success: false, error: "Email service not configured" };
  }

  const subject = `🚨 URGENT: Emergency Payout Request - ₹${amount.toLocaleString("en-IN")} - ${artistName}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: 'Inter', Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #ef4444, #dc2626); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #fff; padding: 30px; border: 1px solid #eee; }
          .footer { background: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #666; border-radius: 0 0 10px 10px; }
          .amount-box { background: #fef2f2; border: 2px solid #ef4444; padding: 20px; border-radius: 10px; text-align: center; margin: 20px 0; }
          .amount { font-size: 36px; font-weight: bold; color: #ef4444; }
          .bank-details { background: #f0fdf4; padding: 20px; border-radius: 10px; margin: 20px 0; }
          .bank-row { display: flex; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
          .bank-label { font-weight: 600; width: 140px; color: #666; }
          .bank-value { font-family: monospace; font-size: 14px; }
          .reason-box { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; }
          .buttons { display: flex; gap: 15px; justify-content: center; margin-top: 25px; }
          .btn { display: inline-block; padding: 15px 40px; border-radius: 25px; text-decoration: none; font-weight: bold; font-size: 16px; }
          .btn-approve { background: #22c55e; color: white; }
          .btn-reject { background: #ef4444; color: white; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🚨 Emergency Payout Request</h1>
          </div>
          <div class="content">
            <p>An artist has requested an <strong>emergency withdrawal</strong>. Please review and process manually.</p>
            
            <div class="amount-box">
              <div class="amount">₹${amount.toLocaleString("en-IN")}</div>
              <p style="margin: 5px 0 0;">Requested Amount</p>
            </div>
            
            <h3>👤 Artist Details</h3>
            <p><strong>Name:</strong> ${artistName}</p>
            <p><strong>Phone:</strong> ${artistPhone}</p>
            
            <div class="reason-box">
              <strong>Reason for Emergency:</strong><br>
              ${reason}
            </div>
            
            <h3>🏦 Bank Details (for manual transfer)</h3>
            <div class="bank-details">
              <div class="bank-row">
                <span class="bank-label">Account Name:</span>
                <span class="bank-value">${bankDetails.accountHolderName}</span>
              </div>
              <div class="bank-row">
                <span class="bank-label">Account No:</span>
                <span class="bank-value">${bankDetails.accountNumber}</span>
              </div>
              <div class="bank-row">
                <span class="bank-label">Bank Name:</span>
                <span class="bank-value">${bankDetails.bankName}</span>
              </div>
              <div class="bank-row">
                <span class="bank-label">IFSC Code:</span>
                <span class="bank-value">${bankDetails.ifscCode}</span>
              </div>
              ${bankDetails.upiId ? `
              <div class="bank-row">
                <span class="bank-label">UPI ID:</span>
                <span class="bank-value">${bankDetails.upiId}</span>
              </div>
              ` : ''}
            </div>
            
            <p style="text-align: center; margin-top: 30px;">
              <strong>After completing the manual transfer, click Approve:</strong>
            </p>
            
            <div class="buttons">
              <a href="${approveLink}" class="btn btn-approve">✓ Approve (Done)</a>
              <a href="${rejectLink}" class="btn btn-reject">✗ Reject</a>
            </div>
            
            <p style="text-align: center; color: #666; font-size: 12px; margin-top: 20px;">
              Clicking Approve will mark the payout as completed and deduct the wallet balance.
            </p>
          </div>
          <div class="footer">
            <p>${COMPANY_NAME} Admin System</p>
          </div>
        </div>
      </body>
    </html>
  `;

  try {
    const results = await Promise.allSettled(
      adminEmails.map((email) =>
        getTransporter().sendMail({
          from: `"${COMPANY_NAME}" <${FROM_EMAIL}>`,
          to: email,
          subject,
          html,
        })
      )
    );

    const successful = results.filter((r) => r.status === "fulfilled").length;
    console.log(`[EMAIL] Emergency payout emails: ${successful}/${adminEmails.length} sent`);
    return { success: true, sent: successful };
  } catch (error) {
    console.error("[EMAIL] Error sending emergency payout email:", error);
    return { success: false, error };
  }
}

