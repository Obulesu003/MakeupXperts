/**
 * Comprehensive Professional Email Template System
 * Makeup Xpert - Bangalore's Premier Makeup Artist Platform
 *
 * All email templates are professionally designed with:
 * - Dark premium header with logo
 * - Gradient accents (pink/coral theme)
 * - Responsive design
 * - Proper email preheaders
 * - Social links
 * - Unsubscribe options
 */

import nodemailer from "nodemailer";

// ============================================
// CONFIGURATION
// ============================================

const GMAIL_USER = process.env.GMAIL_USER || "makeupxpert.in@gmail.com";
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD || "";
const COMPANY_NAME = "Makeup Xpert";
const COMPANY_TAGLINE = "Bangalore's Premier Makeup Artist Platform";
const getBaseUrl = () => {
  const url = process.env.NEXT_PUBLIC_APP_URL || 
              process.env.NEXTAUTH_URL || 
              (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "");
  
  if (!url || url === "") return "http://localhost:3000";
  return url;
};

const COMPANY_URL = getBaseUrl();
const LOGO_URL = `${COMPANY_URL}/logo.png`;
const SUPPORT_EMAIL = "support@makeupxpert.in";
const PHONE = "+91 98765 43210";

// Theme Colors
const COLORS = {
  primary: "#e94560",
  primaryDark: "#d13652",
  secondary: "#16213e",
  dark: "#1a1a2e",
  accent: "#ff6b6b",
  success: "#28a745",
  warning: "#ffc107",
  danger: "#dc3545",
  info: "#17a2b8",
  gold: "#ffd700",
  platinum: "#e5e4e2",
  bronze: "#cd7f32",
  silver: "#c0c0c0",
};

// ============================================
// TRANSPORTER (Global Singleton for performance)
// ============================================

let transporter: any = null;

const getTransporter = () => {
  if (transporter) return transporter;
  
  if (!GMAIL_APP_PASSWORD) {
    console.warn("[EMAIL] Gmail not configured - development mode");
    return null;
  }
  
  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
    pool: true, // Use connection pool for performance
    maxMessages: Infinity,
    maxConnections: 5,
  });
  
  return transporter;
};

// ============================================
// SEND EMAIL BASE FUNCTION
// ============================================

interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail(
  options: EmailOptions,
): Promise<{ success: boolean; error?: string; messageId?: string }> {
  const transporter = getTransporter();

  if (!transporter) {
    console.log(`[EMAIL DEV] To: ${options.to} | Subject: ${options.subject}`);
    return { success: true, messageId: "dev-mode" };
  }

  try {
    const info = await transporter.sendMail({
      from: `"${COMPANY_NAME}" <${GMAIL_USER}>`,
      to: Array.isArray(options.to) ? options.to.join(", ") : options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });
    console.log("[EMAIL] Sent:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error: any) {
    console.error("[EMAIL ERROR]", error.message);
    return { success: false, error: error.message };
  }
}

// ============================================
// PROFESSIONAL BASE TEMPLATE
// ============================================

const emailTemplate = (content: string, preheader: string = "") => `
<!DOCTYPE html>
<html lang="en" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="x-apple-disable-message-reformatting">
  <title>${COMPANY_NAME}</title>
  <style>
    /* RESET */
    * { box-sizing: border-box; }
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
    
    /* BASE */
    body { margin: 0 !important; padding: 0 !important; width: 100% !important; background: #f4f4f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; }
    
    /* CONTAINER */
    .wrapper { width: 100%; table-layout: fixed; background: #f4f4f5; padding: 40px 0; }
    .main { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
    
    /* HEADER */
    .header { 
      background: linear-gradient(135deg, ${COLORS.dark} 0%, ${COLORS.secondary} 100%);
      padding: 40px 32px;
      text-align: center;
    }
    .logo { max-height: 60px; margin-bottom: 16px; }
    .brand { color: #ffffff; font-size: 26px; font-weight: 800; margin: 0; letter-spacing: 0.5px; }
    .tagline { color: ${COLORS.primary}; font-size: 11px; text-transform: uppercase; letter-spacing: 3px; margin-top: 8px; font-weight: 600; }
    
    /* CONTENT */
    .content { padding: 40px 32px; }
    .content h1 { color: ${COLORS.dark}; font-size: 26px; font-weight: 700; margin: 0 0 16px; line-height: 1.3; }
    .content h2 { color: ${COLORS.secondary}; font-size: 18px; font-weight: 600; margin: 28px 0 12px; }
    .content p { color: #52525b; font-size: 15px; line-height: 1.7; margin: 0 0 16px; }
    .content a { color: ${COLORS.primary}; text-decoration: none; }
    
    /* HERO BOX */
    .hero-box {
      background: linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.accent} 100%);
      border-radius: 16px;
      padding: 32px;
      text-align: center;
      margin: 24px 0;
    }
    .hero-box.success { background: linear-gradient(135deg, ${COLORS.success} 0%, #20c997 100%); }
    .hero-box.warning { background: linear-gradient(135deg, ${COLORS.warning} 0%, #fd7e14 100%); }
    .hero-box.info { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
    .hero-box.dark { background: linear-gradient(135deg, ${COLORS.dark} 0%, ${COLORS.secondary} 100%); }
    .hero-icon { font-size: 48px; margin-bottom: 12px; }
    .hero-title { color: #ffffff; font-size: 32px; font-weight: 800; margin: 0; }
    .hero-subtitle { color: rgba(255,255,255,0.9); font-size: 14px; margin-top: 8px; }
    
    /* INFO BOX */
    .info-box {
      background: #f8f9fa;
      border-left: 4px solid ${COLORS.primary};
      border-radius: 0 12px 12px 0;
      padding: 20px 24px;
      margin: 24px 0;
    }
    .info-box.warning { border-left-color: ${COLORS.warning}; background: #fffbeb; }
    .info-box.success { border-left-color: ${COLORS.success}; background: #f0fdf4; }
    .info-box.danger { border-left-color: ${COLORS.danger}; background: #fef2f2; }
    .info-box p { margin: 6px 0; color: #3f3f46; font-size: 14px; }
    .info-box strong { color: ${COLORS.dark}; }
    
    /* FEATURE LIST */
    .feature-list { list-style: none; padding: 0; margin: 20px 0; }
    .feature-list li { padding: 14px 0; border-bottom: 1px solid #e4e4e7; display: flex; align-items: flex-start; color: #52525b; font-size: 14px; }
    .feature-list li:last-child { border-bottom: none; }
    .check { color: ${COLORS.success}; font-weight: bold; margin-right: 12px; font-size: 16px; flex-shrink: 0; }
    
    /* CTA BUTTON */
    .cta-wrapper { text-align: center; margin: 32px 0; }
    .cta-btn {
      display: inline-block;
      background: linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.accent} 100%);
      color: #ffffff !important;
      font-size: 15px;
      font-weight: 600;
      padding: 16px 48px;
      border-radius: 50px;
      text-decoration: none;
      box-shadow: 0 4px 16px rgba(233, 69, 96, 0.35);
    }
    .cta-btn.secondary {
      background: #ffffff;
      color: ${COLORS.primary} !important;
      border: 2px solid ${COLORS.primary};
      box-shadow: none;
    }
    .cta-btn.success { background: linear-gradient(135deg, ${COLORS.success} 0%, #20c997 100%); box-shadow: 0 4px 16px rgba(40, 167, 69, 0.35); }
    
    /* OTP CODE */
    .otp-wrapper { background: linear-gradient(135deg, ${COLORS.dark} 0%, ${COLORS.secondary} 100%); border-radius: 16px; padding: 32px; text-align: center; margin: 24px 0; }
    .otp-code { font-family: 'SF Mono', Monaco, 'Courier New', monospace; font-size: 40px; font-weight: 700; letter-spacing: 12px; color: ${COLORS.primary}; margin: 0; }
    .otp-label { color: #a1a1aa; font-size: 13px; margin-top: 12px; }
    
    /* TIER BADGES */
    .tier-badge { display: inline-block; padding: 10px 24px; border-radius: 50px; font-weight: 700; font-size: 14px; text-transform: uppercase; letter-spacing: 1.5px; }
    .tier-bronze { background: linear-gradient(135deg, ${COLORS.bronze}, #b8860b); color: #fff; }
    .tier-silver { background: linear-gradient(135deg, ${COLORS.silver}, #a8a8a8); color: #333; }
    .tier-gold { background: linear-gradient(135deg, ${COLORS.gold}, #ffb800); color: #333; }
    .tier-platinum { background: linear-gradient(135deg, ${COLORS.platinum}, #c4c4c4); color: #333; }
    .tier-vip { background: linear-gradient(135deg, ${COLORS.primary}, ${COLORS.accent}); color: #fff; }
    
    /* BOOKING CARD */
    .booking-card { background: #fafafa; border: 1px solid #e4e4e7; border-radius: 12px; padding: 24px; margin: 24px 0; }
    .booking-card .label { color: #71717a; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px; }
    .booking-card .value { color: ${COLORS.dark}; font-size: 16px; font-weight: 600; margin-bottom: 16px; }
    .booking-card .divider { border-top: 1px dashed #e4e4e7; margin: 16px 0; }
    
    /* FOOTER */
    .footer { background: ${COLORS.dark}; padding: 32px; text-align: center; }
    .footer-brand { color: #ffffff; font-size: 18px; font-weight: 700; margin: 0 0 8px; }
    .footer-tagline { color: ${COLORS.primary}; font-size: 11px; text-transform: uppercase; letter-spacing: 2px; margin: 0 0 20px; }
    .footer-links { margin: 16px 0; }
    .footer-links a { color: #a1a1aa; font-size: 13px; text-decoration: none; margin: 0 10px; }
    .footer-links a:hover { color: ${COLORS.primary}; }
    .social-icons { margin: 20px 0; }
    .social-icon { display: inline-block; width: 36px; height: 36px; background: rgba(255,255,255,0.1); border-radius: 50%; margin: 0 4px; line-height: 36px; color: #a1a1aa; text-decoration: none; font-size: 14px; }
    .copyright { color: #71717a; font-size: 12px; margin-top: 20px; }
    .unsubscribe { color: #71717a; font-size: 11px; margin-top: 12px; }
    .unsubscribe a { color: #71717a; text-decoration: underline; }
    
    /* RESPONSIVE */
    @media screen and (max-width: 600px) {
      .wrapper { padding: 16px 0 !important; }
      .header, .content, .footer { padding-left: 20px !important; padding-right: 20px !important; }
      .content h1 { font-size: 22px !important; }
      .hero-title { font-size: 26px !important; }
      .cta-btn { padding: 14px 32px !important; }
      .otp-code { font-size: 32px !important; letter-spacing: 8px !important; }
    }
  </style>
</head>
<body>
  <div style="display:none;font-size:1px;color:#f4f4f5;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">
    ${preheader}
  </div>
  
  <div class="wrapper">
    <table class="main" cellpadding="0" cellspacing="0" border="0" width="600" style="margin:auto;">
      <!-- HEADER -->
      <tr>
        <td class="header">
          <img src="${LOGO_URL}" alt="${COMPANY_NAME}" class="logo">
          <p class="brand">${COMPANY_NAME}</p>
          <p class="tagline">${COMPANY_TAGLINE}</p>
        </td>
      </tr>
      
      <!-- CONTENT -->
      <tr>
        <td class="content">
          ${content}
        </td>
      </tr>
      
      <!-- FOOTER -->
      <tr>
        <td class="footer">
          <p class="footer-brand">${COMPANY_NAME}</p>
          <p class="footer-tagline">Your Beauty, Our Priority</p>
          <div class="footer-links">
            <a href="${COMPANY_URL}">Website</a>
            <a href="${COMPANY_URL}/about">About</a>
            <a href="${COMPANY_URL}/artists">Artists</a>
            <a href="${COMPANY_URL}/contact">Contact</a>
          </div>
          <div class="social-icons">
            <a href="https://instagram.com/makeupxpert" class="social-icon">📸</a>
            <a href="https://facebook.com/makeupxpert" class="social-icon">👍</a>
            <a href="https://youtube.com/@makeupxpert" class="social-icon">▶️</a>
          </div>
          <p class="copyright">© ${new Date().getFullYear()} ${COMPANY_NAME}. All rights reserved.</p>
          <p class="unsubscribe">
            <a href="${COMPANY_URL}/unsubscribe">Unsubscribe</a> | 
            <a href="${COMPANY_URL}/preferences">Email Preferences</a>
          </p>
        </td>
      </tr>
    </table>
  </div>
</body>
</html>
`;

// ============================================
// 1. CUSTOMER EMAILS
// ============================================

/** Welcome Email - New Customer Registration */
export async function sendWelcomeEmail(email: string, name: string) {
  return sendEmail({
    to: email,
    subject: `Welcome to ${COMPANY_NAME}! Your Beauty Journey Begins ✨`,
    html: emailTemplate(
      `
      <h1>Welcome aboard, ${name}! 🎉</h1>
      <p>We're absolutely thrilled to have you join ${COMPANY_NAME}. You've just unlocked access to Bangalore's finest makeup artists!</p>
      
      <div class="hero-box success">
        <div class="hero-icon">✓</div>
        <p class="hero-title">You're In!</p>
        <p class="hero-subtitle">Account created successfully</p>
      </div>
      
      <h2>Here's what awaits you:</h2>
      <ul class="feature-list">
        <li><span class="check">✓</span> <strong>Book Top Artists</strong> – Hand-picked, verified professionals</li>
        <li><span class="check">✓</span> <strong>Earn Loyalty Points</strong> – Every booking gets you closer to rewards</li>
        <li><span class="check">✓</span> <strong>Unlock Achievements</strong> – Gamified experience with real benefits</li>
        <li><span class="check">✓</span> <strong>VIP Flash Sales</strong> – Exclusive discounts for loyal members</li>
        <li><span class="check">✓</span> <strong>Personalized Picks</strong> – AI-powered artist recommendations</li>
      </ul>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/artists" class="cta-btn">Find Your Perfect Artist</a>
      </div>
      
      <div class="info-box success">
        <p><strong>💡 Pro Tip:</strong> Complete your profile to get personalized artist recommendations!</p>
      </div>
    `,
      `Welcome to ${COMPANY_NAME}! Start booking top makeup artists today.`,
    ),
  });
}

/** Tier Upgrade Email */
export async function sendTierUpgradeEmail(
  email: string,
  name: string,
  oldTier: string,
  newTier: string,
  benefits: string[],
) {
  return sendEmail({
    to: email,
    subject: `🎉 Congratulations ${name}! You're Now ${newTier}!`,
    html: emailTemplate(
      `
      <h1>Major milestone, ${name}! 🏆</h1>
      <p>Your loyalty and trust in us have paid off big time. We're excited to welcome you to an elite tier!</p>
      
      <div class="hero-box info">
        <p style="color:rgba(255,255,255,0.8);font-size:13px;margin:0 0 8px;text-transform:uppercase;letter-spacing:2px;">Upgraded From ${oldTier}</p>
        <div class="hero-icon">👑</div>
        <div style="margin-top:16px;">
          <span class="tier-badge tier-${newTier.toLowerCase()}">${newTier}</span>
        </div>
      </div>
      
      <h2>Your New Exclusive Benefits:</h2>
      <ul class="feature-list">
        ${benefits.map((b) => `<li><span class="check">✓</span> ${b}</li>`).join("")}
      </ul>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/customer/dashboard" class="cta-btn">Explore Your Benefits</a>
      </div>
      
      <p style="text-align:center;color:#71717a;font-size:13px;">Thank you for being an amazing part of our community! 💖</p>
    `,
      `You've been upgraded to ${newTier}! Enjoy exclusive new benefits.`,
    ),
  });
}

/** Achievement Unlocked Email */
export async function sendAchievementEmail(
  email: string,
  name: string,
  achievementName: string,
  icon: string,
  points: number,
  discount?: number,
) {
  return sendEmail({
    to: email,
    subject: `🏆 Achievement Unlocked: ${achievementName}!`,
    html: emailTemplate(
      `
      <h1>You earned it, ${name}! 🎊</h1>
      <p>Your dedication has unlocked a brand new achievement. We love seeing you win!</p>
      
      <div class="hero-box info">
        <div class="hero-icon">${icon}</div>
        <p class="hero-title">${achievementName}</p>
        <p class="hero-subtitle">Achievement Unlocked!</p>
      </div>
      
      <div style="display:flex;gap:16px;justify-content:center;margin:24px 0;">
        <div style="background:#f0fdf4;border-radius:12px;padding:20px 32px;text-align:center;">
          <p style="font-size:28px;font-weight:700;color:${COLORS.success};margin:0;">+${points}</p>
          <p style="font-size:12px;color:#52525b;margin:4px 0 0;">Points Earned</p>
        </div>
        ${
          discount
            ? `
        <div style="background:#fef3c7;border-radius:12px;padding:20px 32px;text-align:center;">
          <p style="font-size:28px;font-weight:700;color:${COLORS.warning};margin:0;">${discount}%</p>
          <p style="font-size:12px;color:#52525b;margin:4px 0 0;">Discount Unlocked</p>
        </div>
        `
            : ""
        }
      </div>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/customer/achievements" class="cta-btn">View All Achievements</a>
      </div>
    `,
      `You unlocked ${achievementName} and earned ${points} points!`,
    ),
  });
}

/** OTP Verification Email */
export async function sendOTPEmail(email: string, otp: string) {
  return sendEmail({
    to: email,
    subject: `🔐 Your Verification Code: ${otp}`,
    html: emailTemplate(
      `
      <h1>Verification Code 🔐</h1>
      <p>Use this code to verify your email address. It's valid for <strong>5 minutes</strong> only.</p>
      
      <div class="otp-wrapper">
        <p class="otp-code">${otp}</p>
        <p class="otp-label">Enter this code to continue</p>
      </div>
      
      <div class="info-box warning">
        <p><strong>🔒 Security Notice:</strong></p>
        <p>Never share this code with anyone. ${COMPANY_NAME} will never ask for your verification codes.</p>
      </div>
      
      <p style="color:#71717a;font-size:13px;">If you didn't request this code, you can safely ignore this email.</p>
    `,
      `Your ${COMPANY_NAME} verification code is ${otp}. Valid for 5 minutes.`,
    ),
  });
}

/** Flash Sale Alert Email */
export async function sendFlashSaleEmail(
  email: string,
  name: string,
  saleName: string,
  discount: string,
  slotsLeft: number,
  endsAt: string,
) {
  return sendEmail({
    to: email,
    subject: `⚡ FLASH SALE: ${discount} OFF – Only ${slotsLeft} Slots Left!`,
    html: emailTemplate(
      `
      <h1>Flash Sale is LIVE! ⚡</h1>
      <p>Hey ${name}, drop everything! An exclusive flash sale just started and spots are filling up FAST.</p>
      
      <div class="hero-box" style="background:linear-gradient(135deg,#ff6b6b 0%,#ee5a5a 100%);">
        <p style="color:rgba(255,255,255,0.9);font-size:13px;margin:0;text-transform:uppercase;letter-spacing:2px;">${saleName}</p>
        <p class="hero-title">${discount}</p>
        <p class="hero-subtitle">Limited Time Only!</p>
      </div>
      
      <div class="info-box danger">
        <p style="margin:0;"><strong>⏰ HURRY!</strong> Only <strong>${slotsLeft} slots</strong> remaining</p>
        <p style="margin:4px 0 0;">Sale ends: <strong>${endsAt}</strong></p>
      </div>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/customer/flash-sales" class="cta-btn">Claim Your Slot NOW</a>
      </div>
      
      <p style="text-align:center;color:#71717a;font-size:12px;">This exclusive offer is only available to you. Don't miss out!</p>
    `,
      `⚡ Flash Sale Alert! Get ${discount} off – only ${slotsLeft} slots left!`,
    ),
  });
}

/** Voucher Redemption Email */
export async function sendVoucherEmail(
  email: string,
  name: string,
  itemName: string,
  code: string,
  value: number,
  expiresAt: string,
) {
  return sendEmail({
    to: email,
    subject: `🎟️ Your Voucher is Ready: ₹${value} OFF!`,
    html: emailTemplate(
      `
      <h1>Your Voucher is Here! 🎟️</h1>
      <p>Congratulations ${name}! Your points redemption was successful. Here's your exclusive voucher:</p>
      
      <div class="hero-box success">
        <p class="hero-subtitle">${itemName}</p>
        <p style="font-family:'SF Mono',Monaco,monospace;font-size:36px;font-weight:700;letter-spacing:4px;color:#fff;margin:12px 0;">${code}</p>
        <p class="hero-title">₹${value} OFF</p>
      </div>
      
      <div class="info-box">
        <p><strong>📅 Valid Until:</strong> ${expiresAt}</p>
        <p><strong>💡 How to use:</strong> Enter this code at checkout when making a booking</p>
      </div>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/artists" class="cta-btn success">Book Now & Apply Voucher</a>
      </div>
    `,
      `Your voucher code ${code} for ₹${value} off is ready to use!`,
    ),
  });
}

/** Campaign/Seasonal Offer Email */
export async function sendCampaignEmail(
  email: string,
  name: string,
  campaignName: string,
  discount: string,
  endDate: string,
  description?: string,
) {
  return sendEmail({
    to: email,
    subject: `🎊 ${campaignName} – ${discount} Exclusive Offer!`,
    html: emailTemplate(
      `
      <h1>${campaignName} 🎊</h1>
      <p>Hey ${name}, something special is happening! ${description || "Celebrate with us and save big on your next beauty appointment."}</p>
      
      <div class="hero-box">
        <p class="hero-subtitle">Special Seasonal Offer</p>
        <p class="hero-title">${discount}</p>
        <p class="hero-subtitle">On All Bookings</p>
      </div>
      
      <div class="info-box success">
        <p style="margin:0;"><strong>📅 Offer Valid Until:</strong> ${endDate}</p>
        <p style="margin:4px 0 0;">Discount applies automatically at checkout!</p>
      </div>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/artists" class="cta-btn">Book Now & Save</a>
      </div>
    `,
      `${campaignName} is here! Get ${discount} off your booking.`,
    ),
  });
}

/** Reputation Warning Email */
export async function sendReputationWarningEmail(
  email: string,
  name: string,
  score: number,
  reason: string,
  tips: string[],
) {
  return sendEmail({
    to: email,
    subject: `⚠️ Important: Your Account Reputation Update`,
    html: emailTemplate(
      `
      <h1>Account Reputation Alert ⚠️</h1>
      <p>Hi ${name}, we noticed some changes to your account reputation that we wanted to bring to your attention.</p>
      
      <div class="hero-box warning">
        <p class="hero-subtitle">Current Reputation Score</p>
        <p class="hero-title">${score}/100</p>
        <p class="hero-subtitle">${score >= 80 ? "Good Standing" : score >= 50 ? "Needs Improvement" : "At Risk"}</p>
      </div>
      
      <div class="info-box danger">
        <p><strong>Reason for Change:</strong></p>
        <p>${reason}</p>
      </div>
      
      <h2>How to Improve Your Score:</h2>
      <ul class="feature-list">
        ${tips.map((t) => `<li><span class="check">💡</span> ${t}</li>`).join("")}
      </ul>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/customer/dashboard" class="cta-btn secondary">View Your Profile</a>
      </div>
      
      <p style="color:#71717a;font-size:13px;">We value you as a member and want to help you succeed! If you have questions, reach out to our support team.</p>
    `,
      `Your ${COMPANY_NAME} reputation score has been updated.`,
    ),
  });
}

/** Referral Success Email */
export async function sendReferralSuccessEmail(
  email: string,
  name: string,
  referredName: string,
  pointsEarned: number,
  totalReferrals: number,
) {
  return sendEmail({
    to: email,
    subject: `🎉 Your Referral ${referredName} Just Joined!`,
    html: emailTemplate(
      `
      <h1>Referral Reward Earned! 🎉</h1>
      <p>Great news ${name}! Someone you referred just joined ${COMPANY_NAME}!</p>
      
      <div class="hero-box success">
        <div class="hero-icon">🤝</div>
        <p class="hero-subtitle">${referredName} joined using your code</p>
        <p class="hero-title">+${pointsEarned} Points</p>
      </div>
      
      <div class="info-box success">
        <p><strong>📊 Your Referral Stats:</strong></p>
        <p>Total Successful Referrals: <strong>${totalReferrals}</strong></p>
      </div>
      
      <h2>Keep the momentum going!</h2>
      <p>Share your referral code with more friends and earn rewards for every successful signup.</p>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/customer/referrals" class="cta-btn">Share More & Earn</a>
      </div>
    `,
      `${referredName} joined using your referral! You earned ${pointsEarned} points.`,
    ),
  });
}

/** Birthday/Anniversary Offer Email */
export async function sendSpecialOccasionEmail(
  email: string,
  name: string,
  occasion: "BIRTHDAY" | "ANNIVERSARY",
  discount: string,
  code: string,
  expiresAt: string,
) {
  const title =
    occasion === "BIRTHDAY" ? "🎂 Happy Birthday" : "💝 Happy Anniversary";
  const emoji = occasion === "BIRTHDAY" ? "🎂" : "💝";

  return sendEmail({
    to: email,
    subject: `${title}, ${name}! Here's a Special Gift for You 🎁`,
    html: emailTemplate(
      `
      <h1>${title}, ${name}! 🎁</h1>
      <p>On this special day, we wanted to celebrate with you! Here's an exclusive gift just for you.</p>
      
      <div class="hero-box info">
        <div class="hero-icon">${emoji}</div>
        <p class="hero-subtitle">Your Special Day Gift</p>
        <p class="hero-title">${discount}</p>
      </div>
      
      <div class="booking-card">
        <p class="label">Your Exclusive Code</p>
        <p class="value" style="font-family:monospace;font-size:24px;letter-spacing:3px;color:${COLORS.primary};">${code}</p>
        <div class="divider"></div>
        <p class="label">Valid Until</p>
        <p class="value">${expiresAt}</p>
      </div>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/artists" class="cta-btn">Treat Yourself Today</a>
      </div>
      
      <p style="text-align:center;color:#71717a;font-size:13px;">Wishing you the most wonderful day! 🎉</p>
    `,
      `Happy ${occasion.toLowerCase()}! Here's ${discount} off as our gift to you.`,
    ),
  });
}

// ============================================
// 2. BOOKING EMAILS
// ============================================

/** Booking Confirmation Email (Customer) */
export async function sendBookingConfirmationEmail(
  email: string,
  name: string,
  bookingId: string,
  artistName: string,
  service: string,
  date: string,
  time: string,
  location: string,
  amount: number,
  paymentMethod: string,
) {
  return sendEmail({
    to: email,
    subject: `✅ Booking Confirmed: ${service} with ${artistName}`,
    html: emailTemplate(
      `
      <h1>Booking Confirmed! ✅</h1>
      <p>Hi ${name}, great news! Your appointment has been confirmed.</p>
      
      <div class="hero-box success">
        <div class="hero-icon">📅</div>
        <p class="hero-title">You're All Set!</p>
        <p class="hero-subtitle">Booking ID: ${bookingId}</p>
      </div>
      
      <div class="booking-card">
        <p class="label">Service</p>
        <p class="value">${service}</p>
        
        <p class="label">Artist</p>
        <p class="value">${artistName}</p>
        
        <div class="divider"></div>
        
        <p class="label">Date & Time</p>
        <p class="value">${date} at ${time}</p>
        
        <p class="label">Location</p>
        <p class="value">${location}</p>
        
        <div class="divider"></div>
        
        <p class="label">Amount Paid</p>
        <p class="value" style="color:${COLORS.success};">₹${amount.toLocaleString()} via ${paymentMethod}</p>
      </div>
      
      <h2>What's Next?</h2>
      <ul class="feature-list">
        <li><span class="check">1</span> The artist will contact you to confirm exact timing</li>
        <li><span class="check">2</span> Share any reference images via the chat feature</li>
        <li><span class="check">3</span> Ensure good lighting at your location</li>
        <li><span class="check">4</span> Have a clean, well-lit mirror area ready</li>
      </ul>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/customer/dashboard" class="cta-btn">View Booking Details</a>
      </div>
      
      <div class="info-box">
        <p><strong>Need to make changes?</strong></p>
        <p>Contact us at ${SUPPORT_EMAIL} or ${PHONE}</p>
      </div>
    `,
      `Your booking with ${artistName} is confirmed for ${date} at ${time}.`,
    ),
  });
}

/** Booking Reminder Email (1 day before) */
export async function sendBookingReminderEmail(
  email: string,
  name: string,
  artistName: string,
  service: string,
  date: string,
  time: string,
  location: string,
) {
  return sendEmail({
    to: email,
    subject: `📅 Reminder: Your Appointment is Tomorrow!`,
    html: emailTemplate(
      `
      <h1>See You Tomorrow! 📅</h1>
      <p>Hi ${name}, just a friendly reminder about your upcoming appointment!</p>
      
      <div class="hero-box info">
        <div class="hero-icon">⏰</div>
        <p class="hero-subtitle">Tomorrow</p>
        <p class="hero-title">${time}</p>
      </div>
      
      <div class="booking-card">
        <p class="label">Service</p>
        <p class="value">${service}</p>
        
        <p class="label">Artist</p>
        <p class="value">${artistName}</p>
        
        <p class="label">Date & Time</p>
        <p class="value">${date} at ${time}</p>
        
        <p class="label">Location</p>
        <p class="value">${location}</p>
      </div>
      
      <h2>Quick Checklist:</h2>
      <ul class="feature-list">
        <li><span class="check">☐</span> Clean, moisturized skin (no heavy products)</li>
        <li><span class="check">☐</span> Reference photos ready to share</li>
        <li><span class="check">☐</span> Well-lit area with mirror</li>
        <li><span class="check">☐</span> Outfit ready for getting ready pictures</li>
      </ul>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/customer/dashboard" class="cta-btn">View Booking</a>
      </div>
    `,
      `Reminder: Your ${service} appointment with ${artistName} is tomorrow at ${time}!`,
    ),
  });
}

/** Booking Completed - Review Request Email */
export async function sendReviewRequestEmail(
  email: string,
  name: string,
  artistName: string,
  service: string,
  bookingId: string,
) {
  return sendEmail({
    to: email,
    subject: `💬 How was your experience with ${artistName}?`,
    html: emailTemplate(
      `
      <h1>How Did It Go? ⭐</h1>
      <p>Hi ${name}, we hope you had an amazing experience with ${artistName}!</p>
      
      <div class="hero-box" style="background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);">
        <div class="hero-icon">💬</div>
        <p class="hero-subtitle">Your feedback matters</p>
        <p class="hero-title">Leave a Review</p>
      </div>
      
      <div class="info-box success">
        <p><strong>Your Completed Service:</strong></p>
        <p>${service} with ${artistName}</p>
      </div>
      
      <p>Your honest review helps other customers and supports your artist. Plus, you'll earn <strong>bonus loyalty points</strong> for every review!</p>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/review/${bookingId}" class="cta-btn">Write a Review</a>
      </div>
      
      <p style="color:#71717a;font-size:13px;text-align:center;">Reviews help us maintain quality and help artists grow their business. Thank you! 🙏</p>
    `,
      `Share your experience! Rate ${artistName} for your recent ${service} appointment.`,
    ),
  });
}

/** Booking Cancellation Email */
export async function sendBookingCancellationEmail(
  email: string,
  name: string,
  artistName: string,
  service: string,
  date: string,
  reason: string,
  refundAmount?: number,
) {
  return sendEmail({
    to: email,
    subject: `❌ Booking Cancelled: ${service} on ${date}`,
    html: emailTemplate(
      `
      <h1>Booking Cancelled ❌</h1>
      <p>Hi ${name}, your booking has been cancelled.</p>
      
      <div class="booking-card">
        <p class="label">Cancelled Service</p>
        <p class="value">${service}</p>
        
        <p class="label">Artist</p>
        <p class="value">${artistName}</p>
        
        <p class="label">Original Date</p>
        <p class="value">${date}</p>
        
        <div class="divider"></div>
        
        <p class="label">Cancellation Reason</p>
        <p class="value">${reason}</p>
      </div>
      
      ${
        refundAmount
          ? `
      <div class="info-box success">
        <p><strong>💰 Refund Initiated:</strong> ₹${refundAmount.toLocaleString()}</p>
        <p>Amount will be credited within 5-7 business days.</p>
      </div>
      `
          : ""
      }
      
      <p>We're sorry things didn't work out this time. Ready to try again?</p>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/artists" class="cta-btn secondary">Find Another Artist</a>
      </div>
      
      <div class="info-box">
        <p><strong>Questions about your cancellation or refund?</strong></p>
        <p>Contact us at ${SUPPORT_EMAIL}</p>
      </div>
    `,
      `Your booking for ${service} on ${date} has been cancelled.`,
    ),
  });
}

// ============================================
// 3. ARTIST EMAILS
// ============================================

/** Artist Registration Welcome Email */
export async function sendArtistWelcomeEmail(email: string, name: string) {
  return sendEmail({
    to: email,
    subject: `🎨 Welcome to ${COMPANY_NAME} Artist Network!`,
    html: emailTemplate(
      `
      <h1>Welcome, ${name}! 🎨</h1>
      <p>Congratulations! You're now part of Bangalore's most trusted makeup artist network.</p>
      
      <div class="hero-box info">
        <div class="hero-icon">💼</div>
        <p class="hero-title">You're Officially In!</p>
        <p class="hero-subtitle">Artist Account Activated</p>
      </div>
      
      <h2>Get Started in 3 Steps:</h2>
      <ul class="feature-list">
        <li><span class="check">1</span> <strong>Complete Your Profile</strong> – Add photos, bio, and services</li>
        <li><span class="check">2</span> <strong>Set Your Prices</strong> – Define competitive rates for each service</li>
        <li><span class="check">3</span> <strong>Add Availability</strong> – Let customers know when you're free</li>
      </ul>
      
      <div class="info-box success">
        <p><strong>🎁 Welcome Bonus!</strong></p>
        <p>Complete your profile within 48 hours and get featured on our homepage!</p>
      </div>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/dashboard" class="cta-btn">Complete Your Profile</a>
      </div>
      
      <p style="color:#71717a;font-size:13px;">Need help? Our artist success team is here for you at ${SUPPORT_EMAIL}</p>
    `,
      `Welcome to ${COMPANY_NAME}! Complete your profile to start receiving bookings.`,
    ),
  });
}

/** New Booking Request Email (Artist) */
export async function sendArtistBookingRequestEmail(
  email: string,
  artistName: string,
  customerName: string,
  service: string,
  date: string,
  time: string,
  location: string,
  customerTier: string,
  bookingId: string,
) {
  return sendEmail({
    to: email,
    subject: `📩 New Booking Request: ${service} on ${date}`,
    html: emailTemplate(
      `
      <h1>New Booking Request! 📩</h1>
      <p>Hi ${artistName}, you have a new booking request waiting for your confirmation!</p>
      
      <div class="hero-box">
        <div class="hero-icon">💄</div>
        <p class="hero-subtitle">New Request From</p>
        <p class="hero-title">${customerName}</p>
        <span class="tier-badge tier-${customerTier.toLowerCase()}">${customerTier}</span>
      </div>
      
      <div class="booking-card">
        <p class="label">Requested Service</p>
        <p class="value">${service}</p>
        
        <p class="label">Preferred Date & Time</p>
        <p class="value">${date} at ${time}</p>
        
        <p class="label">Location</p>
        <p class="value">${location}</p>
      </div>
      
      <div class="info-box warning">
        <p><strong>⏰ Please respond within 24 hours</strong></p>
        <p>Prompt responses improve your booking rate and profile ranking!</p>
      </div>
      
      <div class="cta-wrapper" style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
        <a href="${COMPANY_URL}/dashboard" class="cta-btn success">Accept Booking</a>
        <a href="${COMPANY_URL}/dashboard" class="cta-btn secondary">View Details</a>
      </div>
    `,
      `New booking request from ${customerName} for ${service} on ${date}!`,
    ),
  });
}

/** Payout Processed Email (Artist) */
export async function sendPayoutProcessedEmail(
  email: string,
  name: string,
  amount: number,
  utrNumber: string,
  periodStart: string,
  periodEnd: string,
  bankLast4: string,
) {
  return sendEmail({
    to: email,
    subject: `💰 Payout Processed: ₹${amount.toLocaleString()}`,
    html: emailTemplate(
      `
      <h1>Payout on the Way! 💰</h1>
      <p>Hi ${name}, your payout has been processed and is on its way to your bank account!</p>
      
      <div class="hero-box success">
        <div class="hero-icon">🏦</div>
        <p class="hero-subtitle">Amount Transferred</p>
        <p class="hero-title">₹${amount.toLocaleString()}</p>
      </div>
      
      <div class="booking-card">
        <p class="label">Transaction Reference (UTR)</p>
        <p class="value" style="font-family:monospace;">${utrNumber}</p>
        
        <p class="label">Earnings Period</p>
        <p class="value">${periodStart} - ${periodEnd}</p>
        
        <p class="label">Bank Account</p>
        <p class="value">****${bankLast4}</p>
        
        <div class="divider"></div>
        
        <p class="label">Expected Credit</p>
        <p class="value">Within 1-2 business days</p>
      </div>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/artist/earnings" class="cta-btn">View Earnings Dashboard</a>
      </div>
      
      <p style="color:#71717a;font-size:13px;text-align:center;">Thank you for being an amazing artist on our platform! 🙏</p>
    `,
      `Your payout of ₹${amount.toLocaleString()} has been processed. UTR: ${utrNumber}`,
    ),
  });
}

/** Low Customer Rating Alert (Artist) */
export async function sendArtistRatingAlertEmail(
  email: string,
  name: string,
  currentRating: number,
  recentReviews: Array<{ rating: number; comment: string }>,
) {
  return sendEmail({
    to: email,
    subject: `⚠️ Your Rating Needs Attention`,
    html: emailTemplate(
      `
      <h1>Rating Alert ⚠️</h1>
      <p>Hi ${name}, we noticed your average rating has dropped recently. We're here to help you improve!</p>
      
      <div class="hero-box warning">
        <p class="hero-subtitle">Current Average Rating</p>
        <p class="hero-title">${currentRating.toFixed(1)} ⭐</p>
      </div>
      
      <h2>Recent Feedback:</h2>
      ${recentReviews
        .map(
          (r) => `
        <div class="info-box ${r.rating >= 4 ? "success" : r.rating >= 3 ? "warning" : "danger"}">
          <p><strong>${"⭐".repeat(r.rating)}</strong></p>
          <p>"${r.comment}"</p>
        </div>
      `,
        )
        .join("")}
      
      <h2>Tips to Improve:</h2>
      <ul class="feature-list">
        <li><span class="check">💡</span> Respond to booking requests within 2 hours</li>
        <li><span class="check">💡</span> Confirm exact timing 24 hours before appointment</li>
        <li><span class="check">💡</span> Arrive 10 minutes early to set up</li>
        <li><span class="check">💡</span> Ask for feedback before finishing the session</li>
      </ul>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/dashboard" class="cta-btn secondary">View Your Dashboard</a>
      </div>
    `,
      `Your ${COMPANY_NAME} rating needs attention. Current: ${currentRating.toFixed(1)} stars.`,
    ),
  });
}

// ============================================
// 4. ADMIN EMAILS
// ============================================

/** Admin Alert Email */
export async function sendAdminAlertEmail(
  alertType: string,
  customerName: string,
  severity: "HIGH" | "MEDIUM" | "LOW",
  details: string,
) {
  const adminEmail = process.env.ADMIN_EMAIL || GMAIL_USER;
  const colors = {
    HIGH: COLORS.danger,
    MEDIUM: COLORS.warning,
    LOW: COLORS.info,
  };

  return sendEmail({
    to: adminEmail,
    subject: `🚨 [${severity}] ${alertType} – Action Required`,
    html: emailTemplate(
      `
      <h1>Admin Alert 🚨</h1>
      <p>A new alert requires your immediate attention.</p>
      
      <div class="hero-box" style="background:${colors[severity]};">
        <p class="hero-subtitle">${severity} SEVERITY</p>
        <p class="hero-title">${alertType}</p>
      </div>
      
      <div class="booking-card">
        <p class="label">Customer</p>
        <p class="value">${customerName}</p>
        
        <div class="divider"></div>
        
        <p class="label">Details</p>
        <p style="color:#3f3f46;">${details}</p>
      </div>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/admin/alerts" class="cta-btn" style="background:${colors[severity]};">Take Action</a>
      </div>
    `,
      `Admin Alert: ${alertType} for ${customerName} – ${severity} severity.`,
    ),
  });
}

/** New Artist Registration for Review */
export async function sendAdminNewArtistEmail(
  artistName: string,
  email: string,
  phone: string,
  expertise: string,
  location: string,
) {
  const adminEmail = process.env.ADMIN_EMAIL || GMAIL_USER;

  return sendEmail({
    to: adminEmail,
    subject: `👩‍🎨 New Artist Registration: ${artistName}`,
    html: emailTemplate(
      `
      <h1>New Artist Application 👩‍🎨</h1>
      <p>A new artist has registered and is awaiting verification.</p>
      
      <div class="booking-card">
        <p class="label">Artist Name</p>
        <p class="value">${artistName}</p>
        
        <p class="label">Email</p>
        <p class="value">${email}</p>
        
        <p class="label">Phone</p>
        <p class="value">${phone}</p>
        
        <div class="divider"></div>
        
        <p class="label">Expertise</p>
        <p class="value">${expertise}</p>
        
        <p class="label">Location</p>
        <p class="value">${location}</p>
      </div>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/admin/artists/pending" class="cta-btn">Review Application</a>
      </div>
    `,
      `New artist registration: ${artistName} needs verification.`,
    ),
  });
}

// ============================================
// 5. GENERAL & SYSTEM EMAILS
// ============================================

/** General Notification Email */
export async function sendGeneralNotificationEmail(
  email: string,
  name: string,
  title: string,
  message: string,
  ctaText?: string,
  ctaLink?: string,
) {
  return sendEmail({
    to: email,
    subject: `📢 ${title}`,
    html: emailTemplate(
      `
      <h1>${title}</h1>
      <p>Hi ${name},</p>
      <p>${message}</p>
      
      ${
        ctaText && ctaLink
          ? `
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}${ctaLink}" class="cta-btn">${ctaText}</a>
      </div>
      `
          : ""
      }
    `,
      message.substring(0, 100),
    ),
  });
}

/** Password Reset Email */
export async function sendPasswordResetEmail(
  email: string,
  name: string,
  resetLink: string,
) {
  return sendEmail({
    to: email,
    subject: `🔑 Reset Your Password`,
    html: emailTemplate(
      `
      <h1>Password Reset Request 🔑</h1>
      <p>Hi ${name}, we received a request to reset your password.</p>
      
      <div class="info-box warning">
        <p><strong>⏰ This link expires in 1 hour</strong></p>
        <p>If you didn't request this, you can safely ignore this email.</p>
      </div>
      
      <div class="cta-wrapper">
        <a href="${resetLink}" class="cta-btn">Reset My Password</a>
      </div>
      
      <p style="color:#71717a;font-size:13px;">Or copy this link: ${resetLink}</p>
      
      <div class="info-box danger">
        <p><strong>🔒 Security Note:</strong> Never share this link with anyone.</p>
      </div>
    `,
      `Reset your ${COMPANY_NAME} password. This link expires in 1 hour.`,
    ),
  });
}

/** Account Verification Email */
export async function sendAccountVerificationEmail(
  email: string,
  name: string,
  verificationLink: string,
) {
  return sendEmail({
    to: email,
    subject: `✅ Verify Your Email Address`,
    html: emailTemplate(
      `
      <h1>Almost There! ✅</h1>
      <p>Hi ${name}, please verify your email address to complete your registration.</p>
      
      <div class="cta-wrapper">
        <a href="${verificationLink}" class="cta-btn success">Verify Email Address</a>
      </div>
      
      <p style="color:#71717a;font-size:13px;text-align:center;">Or copy this link: ${verificationLink}</p>
      
      <div class="info-box">
        <p>This link will expire in 24 hours. If you didn't create an account, please ignore this email.</p>
      </div>
    `,
      `Verify your email to complete your ${COMPANY_NAME} registration.`,
    ),
  });
}

// ============================================
// 6. ADDITIONAL EMAIL TEMPLATES
// ============================================

/** Booking Reschedule Email */
export async function sendBookingRescheduleEmail(
  email: string,
  name: string,
  artistName: string,
  service: string,
  oldDate: string,
  newDate: string,
  newTime: string,
) {
  return sendEmail({
    to: email,
    subject: `📅 Booking Rescheduled: ${service} with ${artistName}`,
    html: emailTemplate(
      `
      <h1>Booking Rescheduled 📅</h1>
      <p>Hi ${name}, your appointment has been successfully rescheduled.</p>
      
      <div class="booking-card">
        <p class="label">Service</p>
        <p class="value">${service}</p>
        
        <p class="label">Artist</p>
        <p class="value">${artistName}</p>
        
        <div class="divider"></div>
        
        <p class="label">Previous Date</p>
        <p class="value" style="text-decoration:line-through;color:#71717a;">${oldDate}</p>
        
        <p class="label">New Date & Time</p>
        <p class="value" style="color:${COLORS.success};">✓ ${newDate} at ${newTime}</p>
      </div>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/customer/bookings" class="cta-btn">View Updated Booking</a>
      </div>
    `,
      `Your booking has been rescheduled to ${newDate} at ${newTime}.`,
    ),
  });
}

/** Invoice/Receipt Email */
export async function sendInvoiceEmail(
  email: string,
  name: string,
  invoiceId: string,
  service: string,
  artistName: string,
  date: string,
  subtotal: number,
  discount: number,
  tax: number,
  total: number,
  paymentMethod: string,
  bookingUUID?: string,
) {
  const downloadLink = bookingUUID 
    ? `${COMPANY_URL}/customer/bookings/${bookingUUID}/invoice`
    : `${COMPANY_URL}/customer/bookings/${invoiceId.split("/").pop()}/invoice`; // Fallback (may fail if invoiceId is not UUID)

  return sendEmail({
    to: email,
    subject: `🧾 Invoice #${invoiceId} – ${COMPANY_NAME}`,
    html: emailTemplate(
      `
      <h1>Payment Receipt 🧾</h1>
      <p>Hi ${name}, here's your invoice for your recent booking.</p>
      
      <div class="booking-card">
        <table width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td style="padding-bottom: 16px;">
              <p class="label">Invoice Number</p>
              <p class="value">#${invoiceId}</p>
            </td>
            <td style="padding-bottom: 16px; text-align: right;">
              <p class="label">Date</p>
              <p class="value">${date}</p>
            </td>
          </tr>
        </table>
        
        <div class="divider"></div>
        
        <p class="label">Service</p>
        <p class="value">${service}</p>
        
        <p class="label">Artist</p>
        <p class="value">${artistName}</p>
        
        <div class="divider"></div>
        
        <table width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td style="padding: 8px 0; color: #71717a;">Subtotal</td>
            <td style="padding: 8px 0; text-align: right;">₹${subtotal.toLocaleString("en-IN")}</td>
          </tr>
          ${
            discount > 0
              ? `
          <tr>
            <td style="padding: 8px 0; color: ${COLORS.success};">Discount</td>
            <td style="padding: 8px 0; text-align: right; color: ${COLORS.success};">-₹${discount.toLocaleString("en-IN")}</td>
          </tr>
          `
              : ""
          }
          <tr>
            <td style="padding: 8px 0; color: #71717a;">Tax (GST 18%)</td>
            <td style="padding: 8px 0; text-align: right;">₹${tax.toLocaleString("en-IN")}</td>
          </tr>
          <tr>
            <td colspan="2"><div class="divider" style="margin: 8px 0;"></div></td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: 700;">Total Paid</td>
            <td style="padding: 8px 0; text-align: right; font-weight: 700; color: ${COLORS.success}; font-size: 20px;">₹${total.toLocaleString("en-IN")}</td>
          </tr>
        </table>
        
        <div class="divider"></div>
        
        <p class="label">Payment Method</p>
        <p class="value">${paymentMethod}</p>
      </div>
      
      <div class="cta-wrapper">
        <a href="${downloadLink}" class="cta-btn secondary">Download Invoice PDF</a>
      </div>
      
      <p style="color:#71717a;font-size:12px;text-align:center;">This is an official receipt from ${COMPANY_NAME}. Please keep it for your records.</p>
    `,
      `Your invoice #${invoiceId} for ₹${total.toLocaleString("en-IN")} from ${COMPANY_NAME}.`,
    ),
  });
}

/** Payment Received & Full Booking Details (Artist) */
export async function sendPaymentReceivedEmail(
  email: string,
  artistName: string,
  customerName: string,
  customerPhone: string,
  customerAddress: string,
  service: string,
  date: string,
  time: string,
  amount: number,
  bookingId: string,
) {
  return sendEmail({
    to: email,
    subject: `💰 Payment Received: ${service} with ${customerName}`,
    html: emailTemplate(
      `
      <h1>Payment Received! 💰</h1>
      <p>Hi ${artistName}, payment has been confirmed for your upcoming booking.</p>
      
      <div class="hero-box success">
        <div class="hero-icon">✓</div>
        <p class="hero-subtitle">Booking Confirmed</p>
        <p class="hero-title">${customerName}</p>
      </div>
      
      <h2>Booking Details:</h2>
      <div class="booking-card">
        <p class="label">Service</p>
        <p class="value">${service}</p>
        
        <p class="label">Date & Time</p>
        <p class="value">${date} at ${time}</p>
        
        <div class="divider"></div>
        
        <p class="label">Customer Name</p>
        <p class="value">${customerName}</p>
        
        <p class="label">Customer Phone</p>
        <p class="value"><a href="tel:${customerPhone}" style="color:${COLORS.primary};text-decoration:none;">${customerPhone}</a></p>
        
        <p class="label">Event Address</p>
        <p class="value">${customerAddress}</p>
        
        <div class="divider"></div>
        
        <p class="label">Earnings for this request</p>
        <p class="value" style="color:${COLORS.success};">₹${amount.toLocaleString("en-IN")}</p>
      </div>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/dashboard" class="cta-btn">View Full Booking</a>
      </div>
      
      <div class="info-box warning">
        <p><strong>Next Steps:</strong></p>
        <p>Please call the client to introduce yourself and confirm any specific requirements.</p>
      </div>
    `,
      `Payment received for booking with ${customerName}. View details now.`,
    ),
  });
}

/** Chat Message Notification */
export async function sendChatNotificationEmail(
  email: string,
  name: string,
  senderName: string,
  messagePreview: string,
  bookingId: string,
) {
  return sendEmail({
    to: email,
    subject: `💬 New message from ${senderName}`,
    html: emailTemplate(
      `
      <h1>New Message 💬</h1>
      <p>Hi ${name}, you have a new message!</p>
      
      <div class="info-box">
        <p><strong>From:</strong> ${senderName}</p>
        <p style="font-style:italic;margin-top:8px;">"${messagePreview}..."</p>
      </div>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/customer/bookings/${bookingId}/chat" class="cta-btn">Reply Now</a>
      </div>
      
      <p style="color:#71717a;font-size:12px;text-align:center;">Quick responses help build better relationships!</p>
    `,
      `${senderName} sent you a message: "${messagePreview}..."`,
    ),
  });
}

/** Points Expiry Warning */
export async function sendPointsExpiryEmail(
  email: string,
  name: string,
  pointsExpiring: number,
  expiryDate: string,
) {
  return sendEmail({
    to: email,
    subject: `⚠️ ${pointsExpiring.toLocaleString()} Points Expiring Soon!`,
    html: emailTemplate(
      `
      <h1>Points Expiring Soon! ⚠️</h1>
      <p>Hi ${name}, some of your loyalty points are about to expire. Use them before it's too late!</p>
      
      <div class="hero-box warning">
        <div class="hero-icon">⏰</div>
        <p class="hero-title">${pointsExpiring.toLocaleString()}</p>
        <p class="hero-subtitle">Points expire on ${expiryDate}</p>
      </div>
      
      <h2>What You Can Redeem:</h2>
      <ul class="feature-list">
        <li><span class="check">🎟️</span> Discount vouchers for future bookings</li>
        <li><span class="check">🎁</span> Exclusive marketplace items</li>
        <li><span class="check">⚡</span> Priority access to flash sales</li>
      </ul>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/customer/marketplace" class="cta-btn">Redeem Points Now</a>
      </div>
    `,
      `${pointsExpiring.toLocaleString()} points will expire on ${expiryDate}. Redeem them now!`,
    ),
  });
}

/** Inactivity Re-engagement Email */
export async function sendReEngagementEmail(
  email: string,
  name: string,
  lastBookingDays: number,
  discount: string,
  code: string,
) {
  return sendEmail({
    to: email,
    subject: `We Miss You, ${name}! 💝 Here's ${discount} OFF`,
    html: emailTemplate(
      `
      <h1>We Miss You! 💝</h1>
      <p>Hi ${name}, it's been ${lastBookingDays} days since your last visit. We'd love to see you again!</p>
      
      <div class="hero-box">
        <div class="hero-icon">🎁</div>
        <p class="hero-subtitle">Welcome Back Gift</p>
        <p class="hero-title">${discount}</p>
        <p style="font-family:monospace;color:rgba(255,255,255,0.9);font-size:20px;letter-spacing:2px;margin-top:12px;">${code}</p>
      </div>
      
      <h2>What's New?</h2>
      <ul class="feature-list">
        <li><span class="check">✨</span> New artists have joined our platform</li>
        <li><span class="check">🎉</span> Improved loyalty rewards program</li>
        <li><span class="check">⚡</span> Exclusive flash sales for VIP members</li>
      </ul>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/artists" class="cta-btn">Book Now & Save</a>
      </div>
      
      <p style="color:#71717a;font-size:12px;text-align:center;">Code valid for 7 days. We can't wait to make you look stunning again!</p>
    `,
      `We miss you! Here's ${discount} off your next booking at ${COMPANY_NAME}.`,
    ),
  });
}

/** Artist Approval Email */
export async function sendArtistApprovalEmail(email: string, name: string) {
  return sendEmail({
    to: email,
    subject: `🎉 Congratulations! Your Artist Profile is Approved!`,
    html: emailTemplate(
      `
      <h1>You're Approved! 🎉</h1>
      <p>Congratulations ${name}! Your ${COMPANY_NAME} artist profile has been verified and approved.</p>
      
      <div class="hero-box success">
        <div class="hero-icon">✓</div>
        <p class="hero-title">Profile Verified</p>
        <p class="hero-subtitle">You're now visible to thousands of customers!</p>
      </div>
      
      <h2>What's Next?</h2>
      <ul class="feature-list">
        <li><span class="check">1</span> Complete your portfolio with your best work</li>
        <li><span class="check">2</span> Set competitive pricing for your services</li>
        <li><span class="check">3</span> Update your availability calendar</li>
        <li><span class="check">4</span> Start accepting booking requests!</li>
      </ul>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/dashboard" class="cta-btn">Go to Dashboard</a>
      </div>
      
      <div class="info-box success">
        <p><strong>🌟 Tip:</strong> Artists with complete profiles get 3x more bookings!</p>
      </div>
    `,
      `Your ${COMPANY_NAME} artist profile has been approved! Start accepting bookings now.`,
    ),
  });
}

/** Artist Rejection Email */
export async function sendArtistRejectionEmail(
  email: string,
  name: string,
  reason: string,
  suggestions: string[],
) {
  return sendEmail({
    to: email,
    subject: `⚠️ Your Artist Application Needs Attention`,
    html: emailTemplate(
      `
      <h1>Application Update ⚠️</h1>
      <p>Hi ${name}, thank you for applying to join ${COMPANY_NAME}. Unfortunately, we couldn't approve your profile at this time.</p>
      
      <div class="info-box danger">
        <p><strong>Reason:</strong></p>
        <p>${reason}</p>
      </div>
      
      <h2>How to Resubmit:</h2>
      <ul class="feature-list">
        ${suggestions.map((s) => `<li><span class="check">→</span> ${s}</li>`).join("")}
      </ul>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/dashboard/profile/edit" class="cta-btn secondary">Update Your Profile</a>
      </div>
      
      <p style="color:#71717a;font-size:13px;">Need help? Contact us at ${SUPPORT_EMAIL} – we're here to help you succeed!</p>
    `,
      `Your artist application needs some updates. See details inside.`,
    ),
  });
}

/** Dispute Opened Email */
export async function sendDisputeOpenedEmail(
  email: string,
  name: string,
  disputeId: string,
  bookingId: string,
  reason: string,
  isArtist: boolean,
) {
  return sendEmail({
    to: email,
    subject: `⚖️ Dispute Opened: Case #${disputeId}`,
    html: emailTemplate(
      `
      <h1>Dispute Notification ⚖️</h1>
      <p>Hi ${name}, a dispute has been ${isArtist ? "opened regarding" : "submitted for"} booking #${bookingId}.</p>
      
      <div class="booking-card">
        <p class="label">Dispute ID</p>
        <p class="value">#${disputeId}</p>
        
        <p class="label">Booking ID</p>
        <p class="value">#${bookingId}</p>
        
        <div class="divider"></div>
        
        <p class="label">Reason</p>
        <p class="value">${reason}</p>
      </div>
      
      <div class="info-box warning">
        <p><strong>What happens next?</strong></p>
        <p>Our support team will review the case within 24-48 hours. You may be contacted for additional information.</p>
      </div>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/${isArtist ? "dashboard" : "customer"}/disputes/${disputeId}" class="cta-btn secondary">View Dispute Details</a>
      </div>
    `,
      `A dispute has been opened for booking #${bookingId}. Case ID: #${disputeId}`,
    ),
  });
}

/** Dispute Resolved Email */
export async function sendDisputeResolvedEmail(
  email: string,
  name: string,
  disputeId: string,
  resolution: string,
  refundAmount?: number,
) {
  return sendEmail({
    to: email,
    subject: `✅ Dispute Resolved: Case #${disputeId}`,
    html: emailTemplate(
      `
      <h1>Dispute Resolved ✅</h1>
      <p>Hi ${name}, we have resolved your dispute case.</p>
      
      <div class="hero-box success">
        <div class="hero-icon">⚖️</div>
        <p class="hero-title">Case Closed</p>
        <p class="hero-subtitle">Dispute #${disputeId}</p>
      </div>
      
      <div class="info-box success">
        <p><strong>Resolution:</strong></p>
        <p>${resolution}</p>
      </div>
      
      ${
        refundAmount
          ? `
      <div class="info-box">
        <p><strong>💰 Refund Amount:</strong> ₹${refundAmount.toLocaleString()}</p>
        <p>Amount will be credited within 5-7 business days.</p>
      </div>
      `
          : ""
      }
      
      <p>If you have any questions about this resolution, please contact our support team.</p>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/contact" class="cta-btn secondary">Contact Support</a>
      </div>
    `,
      `Your dispute #${disputeId} has been resolved.`,
    ),
  });
}

/** Refund Processed Email */
export async function sendRefundProcessedEmail(
  email: string,
  name: string,
  bookingId: string,
  refundAmount: number,
  refundMethod: string,
  expectedDate: string,
) {
  return sendEmail({
    to: email,
    subject: `💰 Refund Processed: ₹${refundAmount.toLocaleString()}`,
    html: emailTemplate(
      `
      <h1>Refund Processed 💰</h1>
      <p>Hi ${name}, good news! Your refund has been successfully processed.</p>
      
      <div class="hero-box success">
        <div class="hero-icon">✓</div>
        <p class="hero-subtitle">Refund Amount</p>
        <p class="hero-title">₹${refundAmount.toLocaleString()}</p>
      </div>
      
      <div class="booking-card">
        <p class="label">Booking ID</p>
        <p class="value">#${bookingId}</p>
        
        <p class="label">Refund Method</p>
        <p class="value">${refundMethod}</p>
        
        <p class="label">Expected Credit Date</p>
        <p class="value">${expectedDate}</p>
      </div>
      
      <div class="info-box">
        <p>Refund processing times may vary depending on your bank. If you don't see the refund by ${expectedDate}, please contact your bank.</p>
      </div>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/customer/bookings/${bookingId}" class="cta-btn secondary">View Booking</a>
      </div>
    `,
      `Your refund of ₹${refundAmount.toLocaleString()} has been processed.`,
    ),
  });
}

/** Newsletter/Updates Email */
export async function sendNewsletterEmail(
  email: string,
  name: string,
  headline: string,
  content: string,
  ctaText: string,
  ctaLink: string,
  featuredImage?: string,
) {
  return sendEmail({
    to: email,
    subject: `📰 ${headline} | ${COMPANY_NAME}`,
    html: emailTemplate(
      `
      <h1>${headline}</h1>
      ${featuredImage ? `<img src="${featuredImage}" alt="Featured" style="width:100%;border-radius:12px;margin:20px 0;">` : ""}
      <p>Hi ${name},</p>
      ${content}
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}${ctaLink}" class="cta-btn">${ctaText}</a>
      </div>
      
      <p style="color:#71717a;font-size:12px;text-align:center;margin-top:32px;">
        You're receiving this because you subscribed to ${COMPANY_NAME} updates.
        <a href="${COMPANY_URL}/unsubscribe" style="color:#71717a;">Unsubscribe</a>
      </p>
    `,
      headline,
    ),
  });
}

/** Support Ticket Created/Updated Email */
export async function sendSupportTicketEmail(
  email: string,
  name: string,
  ticketId: string,
  status: "CREATED" | "UPDATED" | "RESOLVED",
  subject: string,
  message?: string,
) {
  const statusConfig = {
    CREATED: { icon: "🎫", title: "Ticket Created", color: COLORS.info },
    UPDATED: { icon: "💬", title: "Ticket Updated", color: COLORS.warning },
    RESOLVED: { icon: "✅", title: "Ticket Resolved", color: COLORS.success },
  };

  const config = statusConfig[status];

  return sendEmail({
    to: email,
    subject: `${config.icon} Support Ticket #${ticketId} – ${config.title}`,
    html: emailTemplate(
      `
      <h1>Support Ticket ${config.title} ${config.icon}</h1>
      <p>Hi ${name}, here's an update on your support request.</p>
      
      <div class="booking-card">
        <p class="label">Ticket ID</p>
        <p class="value">#${ticketId}</p>
        
        <p class="label">Subject</p>
        <p class="value">${subject}</p>
        
        <p class="label">Status</p>
        <p class="value" style="color:${config.color};">${config.title}</p>
        
        ${
          message
            ? `
        <div class="divider"></div>
        <p class="label">Response</p>
        <p style="color:#3f3f46;">${message}</p>
        `
            : ""
        }
      </div>
      
      ${
        status === "RESOLVED"
          ? `
      <div class="info-box success">
        <p>Your issue has been resolved! If you need further assistance, feel free to open a new ticket.</p>
      </div>
      `
          : `
      <div class="info-box">
        <p>Our support team typically responds within 24 hours. You can reply directly to this email or visit your ticket page.</p>
      </div>
      `
      }
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/support/tickets/${ticketId}" class="cta-btn secondary">View Ticket</a>
      </div>
    `,
      `Support ticket #${ticketId} – ${config.title.toLowerCase()}.`,
    ),
  });
}

/** Leaderboard Achievement Email */
export async function sendLeaderboardEmail(
  email: string,
  name: string,
  rank: number,
  period: string,
  reward: string,
) {
  return sendEmail({
    to: email,
    subject: `🏅 You Ranked #${rank} on the Leaderboard!`,
    html: emailTemplate(
      `
      <h1>Leaderboard Results 🏅</h1>
      <p>Hi ${name}, the ${period} leaderboard results are in, and you made it!</p>
      
      <div class="hero-box" style="background:linear-gradient(135deg,${COLORS.gold} 0%,#ffb800 100%);">
        <div class="hero-icon">${rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : "🏅"}</div>
        <p class="hero-title" style="color:#333;">Rank #${rank}</p>
        <p class="hero-subtitle" style="color:#333;">${period} Leaderboard</p>
      </div>
      
      <div class="info-box success">
        <p><strong>🎁 Your Reward:</strong></p>
        <p>${reward}</p>
      </div>
      
      <div class="cta-wrapper">
        <a href="${COMPANY_URL}/customer/achievements" class="cta-btn">View Achievements</a>
      </div>
      
      <p style="color:#71717a;font-size:13px;text-align:center;">Keep booking and referring to climb even higher!</p>
    `,
      `Congratulations! You ranked #${rank} on the ${period} leaderboard and earned: ${reward}`,
    ),
  });
}

// ============================================
// BULK EMAIL FUNCTIONS
// ============================================

export async function sendBulkEmails(
  recipients: Array<{ email: string; name: string }>,
  emailFn: (email: string, name: string) => Promise<any>,
) {
  const results = await Promise.allSettled(
    recipients.map((r) => emailFn(r.email, r.name)),
  );
  const successful = results.filter((r) => r.status === "fulfilled").length;
  console.log(`[EMAIL BULK] Sent: ${successful}/${recipients.length}`);
  return {
    successful,
    failed: recipients.length - successful,
    total: recipients.length,
  };
}
