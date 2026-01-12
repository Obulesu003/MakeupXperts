// Email Notification System

import nodemailer from "nodemailer";
import { logger } from "@/lib/logger";
import { CircuitBreaker } from "@/lib/circuit-breaker";

// Initialize Nodemailer Transporter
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
const APP_URL = "https://maketupxpert.in";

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

// ============================================
// EMAIL LAYOUT: "MIDNIGHT GLOW" CREATIVE DIRECTION
// ============================================

const STYLES = {
  // Global
  body: "margin: 0; padding: 0; background-color: #050505; color: #ffffff;",
  
  // The 'Aura' Background container
  wrapper: "background-color: #050505; background-image: radial-gradient(circle at 50% 0%, #2a1b3d 0%, #050505 60%); padding: 40px 10px;",

  // Glass Card
  container: "max-width: 600px; margin: 0 auto; background-color: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 16px; overflow: hidden; backdrop-filter: blur(10px); box-shadow: 0 20px 40px rgba(0,0,0,0.4);",
  
  // Header
  header: "padding: 50px 40px 30px; text-align: center; border-bottom: 1px solid rgba(255, 255, 255, 0.05);",
  logo: "font-family: 'Playfair Display', serif; font-size: 32px; letter-spacing: 2px; color: #ffffff; text-transform: uppercase; text-shadow: 0 0 20px rgba(255, 255, 255, 0.3);",
  logoTagline: "font-family: 'Inter', sans-serif; font-size: 9px; letter-spacing: 4px; color: #C6A87C; text-transform: uppercase; margin-top: 10px;",

  // Content
  content: "padding: 50px 40px;",
  
  // Typography
  preheader: "color: #C6A87C; font-size: 11px; letter-spacing: 3px; text-transform: uppercase; font-weight: 700; text-align: center; margin-bottom: 20px;",
  heading: "font-family: 'Playfair Display', serif; font-size: 38px; line-height: 1.1; color: #ffffff; text-align: center; margin-bottom: 30px; font-weight: 400;",
  paragraph: "font-family: 'Inter', sans-serif; font-size: 15px; line-height: 1.8; color: #b3b3b3; margin-bottom: 25px; text-align: left;",
  
  // Components
  btnPrimary: "display: block; width: 100%; max-width: 280px; margin: 40px auto 0; background: linear-gradient(135deg, #dfc294 0%, #c4a068 100%); color: #000000; padding: 18px 0; text-align: center; text-decoration: none; font-weight: 700; font-size: 13px; letter-spacing: 2px; text-transform: uppercase; border-radius: 50px; box-shadow: 0 10px 20px rgba(198, 168, 124, 0.2);",
  
  // Data Visuals
  statBox: "background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.08); padding: 25px; border-radius: 12px; margin: 30px 0; text-align: center;",
  statValue: "font-size: 42px; font-family: 'Playfair Display', serif; color: #ffffff; margin-bottom: 5px;",
  statLabel: "font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #888888;",

  // Footer
  footer: "padding: 40px; text-align: center; border-top: 1px solid rgba(255, 255, 255, 0.05); background-color: rgba(0,0,0,0.2);",
  footerText: "color: #555555; font-size: 11px; line-height: 1.6; font-family: 'Inter', sans-serif;",
  footerLink: "color: #777777; text-decoration: none; border-bottom: 1px solid rgba(119, 119, 119, 0.3);",
};

const EmailLayout = (marketingTitle: string, mainHeading: string, content: string, cta?: { text: string; url: string }) => `
  <!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600&family=Playfair+Display:ital,wght@0,400;0,600;1,400&display=swap');
        
        /* Client-specific resets */
        body { margin: 0 !important; padding: 0 !important; width: 100% !important; -webkit-text-size-adjust: 100% !important; -ms-text-size-adjust: 100% !important; background-color: #050505; }
        
        /* Mobile Responsive */
        @media only screen and (max-width: 600px) {
          .container { width: 100% !important; border-radius: 0 !important; border: none !important; }
          .header { padding: 30px 20px !important; }
          .content { padding: 30px 20px !important; }
          .heading { font-size: 32px !important; }
        }
        
        /* Dark Mode Fixes */
        @media (prefers-color-scheme: dark) {
          .body { background-color: #050505 !important; }
        }
      </style>
    </head>
    <body style="${STYLES.body}">
      <div style="${STYLES.wrapper}">
        <div class="container" style="${STYLES.container}">
          
          <!-- Abstract Header Glow -->
          <div style="height: 4px; width: 100%; background: linear-gradient(90deg, #000, #C6A87C, #000);"></div>
          
          <div class="header" style="${STYLES.header}">
            <div style="${STYLES.logo}">Makeup Xpert</div>
            <div style="${STYLES.logoTagline}">EST. 2024</div>
          </div>

          <div class="content" style="${STYLES.content}">
            ${marketingTitle ? `<div style="${STYLES.preheader}">● &nbsp; ${marketingTitle} &nbsp; ●</div>` : ''}
            
            <h1 class="heading" style="${STYLES.heading}">${mainHeading}</h1>
            
            <div style="color: #b3b3b3;">
              ${content}
            </div>

            ${
              cta
                ? `<a href="${cta.url}" style="${STYLES.btnPrimary}">${cta.text}</a>`
                : ""
            }
          </div>

          <div class="footer" style="${STYLES.footer}">
            <p style="${STYLES.footerText}">
              <strong>MAKEUP XPERT</strong><br>
              <span style="opacity: 0.7">Defining Excellence in Beauty Services</span>
            </p>
            <p style="${STYLES.footerText}">
              <a href="${APP_URL}" style="${STYLES.footerLink}">Website</a> &nbsp;•&nbsp; 
              <a href="${APP_URL}/privacy" style="${STYLES.footerLink}">Privacy</a> &nbsp;•&nbsp; 
              <a href="${APP_URL}/support" style="${STYLES.footerLink}">Concierge</a>
            </p>
            <p style="${STYLES.footerText}; margin-top: 20px; font-size: 10px; opacity: 0.4;">
              You are receiving this because you are a valued member of our private network.<br>
              © ${new Date().getFullYear()} Makeup Xpert. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </body>
  </html>
`;

const TEMPLATES = {
  tierUpgrade: (name: string, oldTier: string, newTier: string, benefits: string[]) => ({
    subject: `Ascension: You are now ${newTier}`,
    html: EmailLayout(
      `MEMBERSHIP ELEVATION`,
      `Welcome to the <br/>High Table`,
      `
      <p style="${STYLES.paragraph}">Dear ${name},</p>
      <p style="${STYLES.paragraph}">Some journeys elevate you. Today, yours has taken a vertical leap.</p>
      
      <div style="${STYLES.statBox}">
        <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #666; margin-bottom: 10px;">New Status</div>
        <div style="font-family: 'Playfair Display', serif; font-size: 48px; color: #C6A87C; text-shadow: 0 0 20px rgba(198, 168, 124, 0.4);">${newTier.toUpperCase()}</div>
      </div>
      
      <p style="${STYLES.paragraph}">Your new privileges include:</p>
      <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); padding: 20px; border-radius: 8px;">
        ${benefits.map(b => `<div style="padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.05); color: #ddd; font-size: 14px;">✦ &nbsp; ${b}</div>`).join('')}
      </div>
      `,
      { text: "Enter Your Dashboard", url: `${APP_URL}/customer/dashboard` }
    ),
  }),

  achievementUnlocked: (name: string, achievementName: string, achievementIcon: string, pointsReward: number, discountReward?: number) => ({
    subject: `You've Unlocked: ${achievementName}`,
    html: EmailLayout(
      `MILESTONE ACHIEVED`,
      `Excellence Recognized`,
      `
      <p style="${STYLES.paragraph}">Dear ${name},</p>
      <p style="${STYLES.paragraph}">We notice when boundaries are pushed.</p>
      
      <div style="${STYLES.statBox}; background: linear-gradient(180deg, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0.05) 100%);">
        <div style="font-size: 56px; margin-bottom: 15px;">${achievementIcon}</div>
        <div style="font-family: 'Playfair Display', serif; font-size: 24px; color: #fff;">${achievementName}</div>
        <div style="height: 1px; width: 40px; background: #C6A87C; margin: 20px auto;"></div>
        <div style="font-size: 14px; color: #C6A87C; letter-spacing: 2px; text-transform: uppercase;">Reward Unlocked</div>
        <div style="font-size: 28px; font-weight: 600; color: #fff; margin-top: 10px;">${pointsReward} PTS</div>
      </div>
      `,
      { text: "View Achievements", url: `${APP_URL}/customer/achievements` }
    ),
  }),

  flashSaleNotification: (name: string, saleName: string, discount: string, endsAt: string) => ({
    subject: `The Vault is Open: ${discount}`,
    html: EmailLayout(
      `PRIVATE ACCESS`,
      `Don't Let This <br/>Moment Fade`,
      `
      <p style="${STYLES.paragraph}">Dear ${name},</p>
      <p style="${STYLES.paragraph}">We've unlocked a selection of our finest experiences for a limited window. This is your invitation.</p>
      
      <div style="text-align: center; margin: 40px 0; position: relative;">
        <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 200px; height: 200px; background: radial-gradient(circle, rgba(198,168,124,0.2) 0%, rgba(0,0,0,0) 70%); border-radius: 50%; z-index: 0;"></div>
        <div style="position: relative; z-index: 1;">
          <div style="font-family: 'Playfair Display', serif; font-size: 64px; color: #fff; line-height: 1;">${discount}</div>
          <div style="font-size: 12px; letter-spacing: 4px; text-transform: uppercase; color: #C6A87C; margin-top: 10px;">${saleName}</div>
        </div>
      </div>
      
      <p style="text-align: center; font-size: 12px; color: #666; letter-spacing: 1px;">THE VAULT CLOSES AT ${endsAt}</p>
      `,
      { text: "Acquire Now", url: `${APP_URL}/customer/flash-sales` }
    ),
  }),

  reputationWarning: (name: string, currentScore: number, reason: string) => ({
    subject: `Status Alert: Your Standing`,
    html: EmailLayout(
      `COMMUNITY NOTICE`,
      `Use It Or Lose It`,
      `
      <p style="${STYLES.paragraph}">Dear ${name},</p>
      <p style="${STYLES.paragraph}">Our network thrives on reliability. A recent event has cast a shadow on your standing.</p>
      
      <div style="${STYLES.statBox}; border-color: rgba(211, 47, 47, 0.3);">
        <div style="${STYLES.statLabel}; color: #d32f2f;">Current Reputation</div>
        <div style="${STYLES.statValue}; color: #d32f2f;">${currentScore}<span style="font-size: 20px; opacity: 0.5;">/100</span></div>
        <p style="font-size: 12px; color: #999; margin-top: 15px; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 15px;">Reason: ${reason}</p>
      </div>
      `,
      { text: "Review Guidelines", url: `${APP_URL}/customer` }
    ),
  }),

  voucherRedemption: (name: string, itemName: string, voucherCode: string, voucherValue: number, expiresAt: string) => ({
    subject: `Your Gift: ${itemName}`,
    html: EmailLayout(
      `A TOKEN OF APPRECIATION`,
      `Indulge Yourself`,
      `
      <p style="${STYLES.paragraph}">Dear ${name},</p>
      <p style="${STYLES.paragraph}">Your request has been granted. Here is your key to a premium experience.</p>
      
      <div style="background: #fff; color: #000; padding: 30px; text-align: center; border-radius: 4px; margin: 30px 0;">
        <div style="font-family: 'Playfair Display', serif; font-size: 24px; margin-bottom: 20px;">${itemName}</div>
        <div style="font-family: monospace; font-size: 24px; letter-spacing: 4px; border: 1px dashed #000; padding: 15px; display: inline-block;">${voucherCode}</div>
        <div style="font-size: 10px; text-transform: uppercase; letter-spacing: 1px; margin-top: 15px;">Value: ₹${voucherValue} • Valid until ${expiresAt}</div>
      </div>
      `,
      { text: "Redeem Now", url: `${APP_URL}` }
    ),
  }),

  campaignNotification: (name: string, campaignName: string, discount: string, endDate: string) => ({
    subject: `Trending: ${campaignName}`,
    html: EmailLayout(
      `CURATED COLLECTION`,
      campaignName,
      `
      <p style="${STYLES.paragraph}">Dear ${name},</p>
      <p style="${STYLES.paragraph}">We've designed a moment just for you. A fusion of artistry and elegance.</p>
      
      <div style="font-size: 80px; font-family: 'Playfair Display', serif; color: #C6A87C; text-align: center; opacity: 0.9; margin: 30px 0;">
        ${discount}
      </div>
      
      <p style="text-align: center; color: #888;">Valid through <strong>${endDate}</strong></p>
      `,
      { text: "Explore The Collection", url: `${APP_URL}/customer/campaigns` }
    ),
  }),

  adminAlert: (alertType: string, customerName: string, severity: string, details: string) => ({
    subject: `[SYSTEM] ${alertType}`,
    html: EmailLayout(
      `OPERATIONAL MONITOR`,
      `System Alert`,
      `
      <div style="background: #111; border: 1px solid #333; padding: 20px; font-family: monospace; color: #ccc;">
        <div>TYPE: <span style="color: #fff;">${alertType}</span></div>
        <div>USER: <span style="color: #fff;">${customerName}</span></div>
        <div>SEVERITY: <span style="color: ${severity === 'HIGH' ? '#ff4444' : '#ffbb33'};">${severity}</span></div>
        <div style="margin-top: 15px; border-top: 1px solid #333; padding-top: 15px;">${details}</div>
      </div>
      `,
      { text: "Open Console", url: `${APP_URL}/admin` }
    ),
  }),

  otpVerification: (otp: string) => ({
    subject: `Your Secure Code: ${otp}`,
    html: EmailLayout(
      `IDENTITY VERIFICATION`,
      `Secure Access`,
      `
      <p style="${STYLES.paragraph}">Please authenticate your request.</p>
      
      <div style="text-align: center; margin: 40px 0;">
        <div style="font-family: 'Inter', sans-serif; font-size: 42px; font-weight: 300; letter-spacing: 12px; color: #fff;">${otp}</div>
      </div>
      
      <p style="text-align: center; font-size: 11px; color: #555;">Valid for 10 minutes.</p>
      `
    ),
  }),

  generalNotification: (name: string, title: string, message: string, link?: string) => ({
    subject: title,
    html: EmailLayout(
      `NOTIFICATION`,
      title,
      `
      <p style="${STYLES.paragraph}">Dear ${name},</p>
      <p style="${STYLES.paragraph}">${message}</p>
      `,
      link ? { text: "View Details", url: `${APP_URL}${link}` } : undefined
    ),
  }),

  artistWelcome: (name: string) => ({
    subject: `Welcome to the Pro Network`,
    html: EmailLayout(
      `APPLICATION APPROVED`,
      `Welcome to the <br/>Inner Sanctum`,
      `
      <p style="${STYLES.paragraph}">Dear ${name},</p>
      <p style="${STYLES.paragraph}">Talent like yours is rare. We are honored to welcome you to the <strong>Makeup Xpert Pro Network</strong>.</p>
      
      <div style="border-left: 2px solid #C6A87C; padding-left: 20px; margin: 30px 0; font-style: italic; color: #aaa;">
        "True art is characterized by an irresistible urge in the creative artist."
      </div>
      `,
      { text: "Setup Your Profile", url: `${APP_URL}/artist/dashboard` }
    ),
  }),

  artistRejection: (name: string, reason: string) => ({
    subject: `Application Update`,
    html: EmailLayout(
      `STATUS UPDATE`,
      `Application Review`,
      `
      <p style="${STYLES.paragraph}">Dear ${name},</p>
      <p style="${STYLES.paragraph}">Our curation team has reviewed your portfolio. While your passion is evident, we are unable to proceed at this time.</p>
      
      <div style="background: rgba(255,255,255,0.05); padding: 20px; margin: 20px 0;">
        <div style="font-size: 10px; text-transform: uppercase;">Feedback</div>
        <div style="color: #fff;">${reason || "Portfolio alignment."}</div>
      </div>
      `
    ),
  }),

  artistRegistrationReceived: (name: string) => ({
    subject: `We've Received Your Application`,
    html: EmailLayout(
      `SUBMISSION CONFIRMED`,
      `Under Review`,
      `
      <p style="${STYLES.paragraph}">Dear ${name},</p>
      <p style="${STYLES.paragraph}">This confirms receipt of your application. Our curation team is currently assessing your portfolio for technical precision and artistic flair.</p>
      `
    ),
  }),

  adminNewArtistAlert: (name: string, email: string, phone: string, city: string) => ({
    subject: `New Talent: ${name}`,
    html: EmailLayout(
      `RECRUITMENT`,
      `New Application`,
      `
      <div style="${STYLES.statBox}">
        <div style="font-size: 24px; color: #fff; margin-bottom: 20px;">${name}</div>
        <div style="font-size: 14px; color: #aaa;">${city}</div>
        <div style="margin-top: 20px; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 20px;">
          <div><a href="mailto:${email}" style="color: #C6A87C;">${email}</a></div>
          <div style="margin-top: 5px;">${phone}</div>
        </div>
      </div>
      `,
      { text: "Review Profile", url: `${APP_URL}/admin/artists` }
    ),
  }),

  bookingCancellation: (name: string, serviceType: string, date: string, refundNote: string) => ({
    subject: `Booking Update`,
    html: EmailLayout(
      `ITINERARY CHANGE`,
      `Booking Cancelled`,
      `
      <p style="${STYLES.paragraph}">Dear ${name},</p>
      <p style="${STYLES.paragraph}">We have processed the cancellation of your appointment for <strong>${serviceType}</strong> on ${date}.</p>
      
      <div style="text-align: center; padding: 20px; border: 1px solid rgba(255,255,255,0.2); margin: 30px 0;">
        <span style="display: block; font-size: 10px; text-transform: uppercase; color: #888;">Refund Status</span>
        <span style="color: #fff;">${refundNote}</span>
      </div>
      `,
      { text: "Book Again", url: `${APP_URL}/customer/bookings` }
    ),
  }),

  bookingCompletion: (name: string, serviceType: string, artistName: string) => ({
    subject: `Your Session Is Complete`,
    html: EmailLayout(
      `SERVICE COMPLETED`,
      `How Did You Glow?`,
      `
      <p style="${STYLES.paragraph}">Dear ${name},</p>
      <p style="${STYLES.paragraph}">You've just completed your <strong>${serviceType}</strong> session with ${artistName}.</p>
      <p style="${STYLES.paragraph}">We'd love to hear how we can make your next experience even more flawless.</p>
      `,
      { text: "Rate Experience", url: `${APP_URL}/customer/bookings` }
    ),
  }),

  payoutApproved: (name: string, amount: number, transactionId?: string) => ({
    subject: `Funds Dispatched: ₹${amount}`,
    html: EmailLayout(
      `FINANCE UPDATE`,
      `Funds On The Way`,
      `
      <p style="${STYLES.paragraph}">Dear ${name},</p>
      <p style="${STYLES.paragraph}">Your payout has been processed successfully.</p>
      
      <div style="text-align: center; margin: 40px 0;">
        <div style="font-family: 'Playfair Display', serif; font-size: 56px; color: #fff; line-height: 1;">₹${amount}</div>
        <div style="font-size: 10px; color: #666; text-transform: uppercase; margin-top: 10px;">Transfer Initiated</div>
      </div>
      
      ${transactionId ? `<p style="text-align: center; font-size: 11px; color: #555;">REF: ${transactionId}</p>` : ''}
      `
    ),
  }),

  payoutRejected: (name: string, amount: number, notes?: string) => ({
    subject: `Action Required: Payout`,
    html: EmailLayout(
      `FINANCE ALERT`,
      `Payout Declined`,
      `
      <p style="${STYLES.paragraph}">Dear ${name},</p>
      <p style="${STYLES.paragraph}">We could not process your request for <strong>₹${amount}</strong>.</p>
      
      <div style="border-left: 2px solid #d32f2f; padding-left: 20px; color: #ffaaaa;">
        Reason: ${notes || "Verification pending."}
      </div>
      `
    ),
  }),

};

// ============================================
// SEND EMAIL FUNCTIONS (Pass-throughs)
// ============================================

export async function sendTierUpgradeEmail(email: string, name: string, oldTier: string, newTier: string, benefits: string[]) {
  const template = TEMPLATES.tierUpgrade(name, oldTier, newTier, benefits);
  return sendWithBreaker(email, template.subject, template.html, "Tier Upgrade");
}

export async function sendAchievementEmail(email: string, name: string, achievementName: string, achievementIcon: string, pointsReward: number, discountReward?: number) {
  const template = TEMPLATES.achievementUnlocked(name, achievementName, achievementIcon, pointsReward, discountReward);
  return sendWithBreaker(email, template.subject, template.html, "Achievement");
}

export async function sendFlashSaleEmail(email: string, name: string, saleName: string, discount: string, endsAt: string) {
  const template = TEMPLATES.flashSaleNotification(name, saleName, discount, endsAt);
  return sendWithBreaker(email, template.subject, template.html, "Flash Sale");
}

export async function sendReputationWarningEmail(email: string, name: string, currentScore: number, reason: string) {
  const template = TEMPLATES.reputationWarning(name, currentScore, reason);
  return sendWithBreaker(email, template.subject, template.html, "Reputation Warning");
}

export async function sendVoucherEmail(email: string, name: string, itemName: string, voucherCode: string, voucherValue: number, expiresAt: string) {
  const template = TEMPLATES.voucherRedemption(name, itemName, voucherCode, voucherValue, expiresAt);
  return sendWithBreaker(email, template.subject, template.html, "Voucher");
}

export async function sendCampaignEmail(email: string, name: string, campaignName: string, discount: string, endDate: string) {
  const template = TEMPLATES.campaignNotification(name, campaignName, discount, endDate);
  return sendWithBreaker(email, template.subject, template.html, "Campaign");
}

export async function sendAdminAlertEmail(adminEmail: string, alertType: string, customerName: string, severity: string, details: string) {
  const template = TEMPLATES.adminAlert(alertType, customerName, severity, details);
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

export async function sendBookingCancellationEmail(email: string, name: string, serviceType: string, date: string, refundNote: string) {
  const template = TEMPLATES.bookingCancellation(name, serviceType, date, refundNote);
  return sendWithBreaker(email, template.subject, template.html, "Booking Cancellation");
}

export async function sendBookingCompletionEmail(email: string, name: string, serviceType: string, artistName: string) {
  const template = TEMPLATES.bookingCompletion(name, serviceType, artistName);
  return sendWithBreaker(email, template.subject, template.html, "Booking Completion");
}

export async function sendPayoutApprovedEmail(email: string, name: string, amount: number, transactionId?: string) {
  const template = TEMPLATES.payoutApproved(name, amount, transactionId);
  return sendWithBreaker(email, template.subject, template.html, "Payout Approved");
}

export async function sendPayoutRejectedEmail(email: string, name: string, amount: number, notes?: string) {
  const template = TEMPLATES.payoutRejected(name, amount, notes);
  return sendWithBreaker(email, template.subject, template.html, "Payout Rejected");
}

export async function sendGeneralNotificationEmail(email: string, name: string, title: string, message: string, link?: string) {
  const template = TEMPLATES.generalNotification(name, title, message, link);
  return sendWithBreaker(email, template.subject, template.html, "General Notification");
}

export async function sendBulkCampaignEmails(recipients: Array<{ email: string; name: string }>, campaignName: string, discount: string, endDate: string) {
  const results = await Promise.allSettled(recipients.map((r) => sendCampaignEmail(r.email, r.name, campaignName, discount, endDate)));
  const successful = results.filter((r) => r.status === "fulfilled").length;
  const failed = results.filter((r) => r.status === "rejected").length;
  console.log(`[EMAIL] Bulk campaign emails: ${successful} sent, ${failed} failed`);
  return { successful, failed, total: recipients.length };
}

export async function sendBulkFlashSaleEmails(recipients: Array<{ email: string; name: string }>, saleName: string, discount: string, endsAt: string) {
  const results = await Promise.allSettled(recipients.map((r) => sendFlashSaleEmail(r.email, r.name, saleName, discount, endsAt)));
  const successful = results.filter((r) => r.status === "fulfilled").length;
  const failed = results.filter((r) => r.status === "rejected").length;
  console.log(`[EMAIL] Bulk flash sale emails: ${successful} sent, ${failed} failed`);
  return { successful, failed, total: recipients.length };
}

export async function sendWelcomeEmail(email: string, name: string) {
  const transporter = getTransporter();
  if (!(transporter as any).options.auth?.user) {
    console.log("[EMAIL] SMTP not configured. Would send welcome email to:", email);
    return { success: false, error: "Email service not configured" };
  }

  try {
    const template = {
      subject: `Welcome to the Inner Circle`,
      html: EmailLayout(
        `INITIATION`,
        `Welcome to ${COMPANY_NAME}`,
        `
        <p style="${STYLES.paragraph}">Dear ${name},</p>
        <p style="${STYLES.paragraph}">You have successfully joined a community that values perfection above all else.</p>
        <p style="${STYLES.paragraph}">From exclusive artist bookings to premium beauty cleanup services, your journey to flawless aesthetics begins here.</p>
        `,
        { text: "Explore The Menu", url: `${APP_URL}/customer/dashboard` }
      )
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

type BankDetailsForEmail = {
  accountHolderName: string;
  accountNumber: string;
  bankName: string;
  ifscCode: string;
  upiId?: string | null;
};

export async function sendEmergencyPayoutEmail(adminEmails: string[], artistName: string, artistPhone: string, amount: number, reason: string, bankDetails: BankDetailsForEmail, approveLink: string, rejectLink: string) {
  const transporter = getTransporter();
  if (!(transporter as any).options.auth?.user) {
    console.log("[EMAIL] SMTP not configured. Would send emergency payout email to admins:", adminEmails);
    return { success: false, error: "Email service not configured" };
  }

  const subject = `🚨 URGENT: Emergency W/D Request`;
  
  const content = `
    <div style="${STYLES.statBox}; border: 1px solid #d32f2f;">
      <div style="font-size: 36px; font-weight: 300; color: #d32f2f; text-align: center;">₹${amount.toLocaleString("en-IN")}</div>
      <p style="margin: 5px 0 0; text-align: center; font-size: 11px; text-transform: uppercase; color: #888;">Artist: ${artistName}</p>
    </div>
    
    <p style="${STYLES.paragraph}"><strong>Reason:</strong> ${reason}</p>
    <p style="${STYLES.paragraph}"><strong>Phone:</strong> ${artistPhone}</p>
    
    <div style="background-color: rgba(255,255,255,0.05); padding: 20px; border: 1px solid rgba(255,255,255,0.1); margin: 20px 0;">
      <p style="margin: 5px 0;"><strong>Bank:</strong> ${bankDetails.bankName}</p>
      <p style="margin: 5px 0;"><strong>Acc:</strong> ${bankDetails.accountNumber}</p>
      <p style="margin: 5px 0;"><strong>IFSC:</strong> ${bankDetails.ifscCode}</p>
    </div>
    
    <div style="text-align: center; margin-top: 30px;">
      <a href="${approveLink}" style="color: #22c55e; font-weight: bold; margin-right: 20px; text-decoration: none;">[ APPROVE ]</a>
      <a href="${rejectLink}" style="color: #d32f2f; font-weight: bold; text-decoration: none;">[ REJECT ]</a>
    </div>
  `;

  const html = EmailLayout(`EMERGENCY`, `Payout Request`, content);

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
