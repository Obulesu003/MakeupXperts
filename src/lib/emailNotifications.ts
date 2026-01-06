// Email Notification System

import { Resend } from "resend";

// Initialize Resend client
const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const FROM_EMAIL = process.env.FROM_EMAIL || "makeupxpert.in@gmail.com";
const COMPANY_NAME = "Makeup Xpert";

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
  if (!resend) {
    console.log(
      "[EMAIL] Resend not configured. Would send tier upgrade email to:",
      email,
    );
    return { success: false, error: "Email service not configured" };
  }

  try {
    const template = TEMPLATES.tierUpgrade(name, oldTier, newTier, benefits);
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: template.subject,
      html: template.html,
    });

    console.log("[EMAIL] Tier upgrade email sent:", result);
    return { success: true, result };
  } catch (error) {
    console.error("[EMAIL] Error sending tier upgrade email:", error);
    return { success: false, error };
  }
}

export async function sendAchievementEmail(
  email: string,
  name: string,
  achievementName: string,
  achievementIcon: string,
  pointsReward: number,
  discountReward?: number,
) {
  if (!resend) {
    console.log(
      "[EMAIL] Resend not configured. Would send achievement email to:",
      email,
    );
    return { success: false, error: "Email service not configured" };
  }

  try {
    const template = TEMPLATES.achievementUnlocked(
      name,
      achievementName,
      achievementIcon,
      pointsReward,
      discountReward,
    );
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: template.subject,
      html: template.html,
    });

    console.log("[EMAIL] Achievement email sent:", result);
    return { success: true, result };
  } catch (error) {
    console.error("[EMAIL] Error sending achievement email:", error);
    return { success: false, error };
  }
}

export async function sendFlashSaleEmail(
  email: string,
  name: string,
  saleName: string,
  discount: string,
  endsAt: string,
) {
  if (!resend) {
    console.log(
      "[EMAIL] Resend not configured. Would send flash sale email to:",
      email,
    );
    return { success: false, error: "Email service not configured" };
  }

  try {
    const template = TEMPLATES.flashSaleNotification(
      name,
      saleName,
      discount,
      endsAt,
    );
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: template.subject,
      html: template.html,
    });

    console.log("[EMAIL] Flash sale email sent:", result);
    return { success: true, result };
  } catch (error) {
    console.error("[EMAIL] Error sending flash sale email:", error);
    return { success: false, error };
  }
}

export async function sendReputationWarningEmail(
  email: string,
  name: string,
  currentScore: number,
  reason: string,
) {
  if (!resend) {
    console.log(
      "[EMAIL] Resend not configured. Would send reputation warning to:",
      email,
    );
    return { success: false, error: "Email service not configured" };
  }

  try {
    const template = TEMPLATES.reputationWarning(name, currentScore, reason);
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: template.subject,
      html: template.html,
    });

    console.log("[EMAIL] Reputation warning email sent:", result);
    return { success: true, result };
  } catch (error) {
    console.error("[EMAIL] Error sending reputation warning email:", error);
    return { success: false, error };
  }
}

export async function sendVoucherEmail(
  email: string,
  name: string,
  itemName: string,
  voucherCode: string,
  voucherValue: number,
  expiresAt: string,
) {
  if (!resend) {
    console.log(
      "[EMAIL] Resend not configured. Would send voucher email to:",
      email,
    );
    return { success: false, error: "Email service not configured" };
  }

  try {
    const template = TEMPLATES.voucherRedemption(
      name,
      itemName,
      voucherCode,
      voucherValue,
      expiresAt,
    );
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: template.subject,
      html: template.html,
    });

    console.log("[EMAIL] Voucher email sent:", result);
    return { success: true, result };
  } catch (error) {
    console.error("[EMAIL] Error sending voucher email:", error);
    return { success: false, error };
  }
}

export async function sendCampaignEmail(
  email: string,
  name: string,
  campaignName: string,
  discount: string,
  endDate: string,
) {
  if (!resend) {
    console.log(
      "[EMAIL] Resend not configured. Would send campaign email to:",
      email,
    );
    return { success: false, error: "Email service not configured" };
  }

  try {
    const template = TEMPLATES.campaignNotification(
      name,
      campaignName,
      discount,
      endDate,
    );
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: template.subject,
      html: template.html,
    });

    console.log("[EMAIL] Campaign email sent:", result);
    return { success: true, result };
  } catch (error) {
    console.error("[EMAIL] Error sending campaign email:", error);
    return { success: false, error };
  }
}

export async function sendAdminAlertEmail(
  adminEmail: string,
  alertType: string,
  customerName: string,
  severity: string,
  details: string,
) {
  if (!resend) {
    console.log(
      "[EMAIL] Resend not configured. Would send admin alert to:",
      adminEmail,
    );
    return { success: false, error: "Email service not configured" };
  }

  try {
    const template = TEMPLATES.adminAlert(
      alertType,
      customerName,
      severity,
      details,
    );
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: adminEmail,
      subject: template.subject,
      html: template.html,
    });

    console.log("[EMAIL] Admin alert email sent:", result);
    return { success: true, result };
  } catch (error) {
    console.error("[EMAIL] Error sending admin alert email:", error);
    return { success: false, error };
  }
}

export async function sendOtpEmail(email: string, otp: string) {
  if (!resend) {
    console.log(
      "[EMAIL] Resend not configured. Would send OTP to:",
      email,
      "Code:",
      otp,
    );
    return { success: false, error: "Email service not configured" };
  }

  try {
    const template = TEMPLATES.otpVerification(otp);
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: template.subject,
      html: template.html,
    });

    console.log("[EMAIL] OTP email sent:", result);
    return { success: true, result };
  } catch (error) {
    console.error("[EMAIL] Error sending OTP email:", error);
    return { success: false, error };
  }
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
  if (!resend) {
    console.log(
      "[EMAIL] Resend not configured. Would send notification to:",
      email,
    );
    return { success: false, error: "Email service not configured" };
  }

  try {
    const template = TEMPLATES.generalNotification(name, title, message, link);
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: template.subject,
      html: template.html,
    });

    console.log("[EMAIL] General notification email sent:", result);
    return { success: true, result };
  } catch (error) {
    console.error("[EMAIL] Error sending general notification email:", error);
    return { success: false, error };
  }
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
) {
  if (!resend) {
    console.log(
      "[EMAIL] Resend not configured. Would send emergency payout email to admins:",
      adminEmails,
    );
    console.log(`[EMAIL] Artist: ${artistName}, Amount: ₹${amount}, Reason: ${reason}`);
    console.log(`[EMAIL] Bank Details: ${JSON.stringify(bankDetails)}`);
    console.log(`[EMAIL] Approve: ${approveLink}`);
    console.log(`[EMAIL] Reject: ${rejectLink}`);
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
        resend.emails.send({
          from: FROM_EMAIL,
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

