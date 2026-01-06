// SMS Notification System using Twilio

import twilio from "twilio";

// Initialize Twilio client
const twilioClient =
  process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN
    ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
    : null;

const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER || "";
const ADMIN_PHONE_NUMBER = process.env.ADMIN_PHONE_NUMBER || "";
const COMPANY_NAME = "Makeup Xpert";

// ============================================
// SMS TEMPLATES
// ============================================

const SMS_TEMPLATES = {
  tierUpgrade: (name: string, newTier: string) =>
    `🎉 Congratulations ${name}! You've been upgraded to ${newTier} tier at ${COMPANY_NAME}. Enjoy your new benefits! Visit your dashboard to learn more.`,

  achievementUnlocked: (
    name: string,
    achievementName: string,
    points: number,
  ) =>
    `🏆 ${name}, you've unlocked "${achievementName}" and earned ${points} points! Check your achievements at ${COMPANY_NAME}.`,

  flashSaleStarting: (
    name: string,
    saleName: string,
    discount: string,
    hoursLeft: number,
  ) =>
    `⚡ Flash Sale Alert! ${saleName} - ${discount} starting in ${hoursLeft}h. Limited slots! Claim yours at ${COMPANY_NAME}.`,

  flashSaleEnding: (name: string, saleName: string, minsLeft: number) =>
    `⏰ Hurry ${name}! ${saleName} ends in ${minsLeft} minutes. Don't miss out - ${COMPANY_NAME}`,

  reputationWarning: (name: string, score: number) =>
    `⚠️ ${name}, your reputation score has dropped to ${score}/100 at ${COMPANY_NAME}. Please check your email for details.`,

  accountSuspended: (name: string) =>
    `🚫 ${name}, your ${COMPANY_NAME} account has been suspended due to policy violations. Please contact support.`,

  voucherExpiring: (name: string, voucherCode: string, daysLeft: number) =>
    `🎟️ ${name}, your voucher ${voucherCode} expires in ${daysLeft} days! Use it before it's too late - ${COMPANY_NAME}`,

  campaignStarted: (name: string, campaignName: string, discount: string) =>
    `🎊 ${campaignName} is here! Get ${discount} on your next booking at ${COMPANY_NAME}. Book now!`,

  bookingReminder: (
    name: string,
    artistName: string,
    date: string,
    time: string,
  ) =>
    `📅 Reminder: You have a booking with ${artistName} on ${date} at ${time}. See you soon! - ${COMPANY_NAME}`,

  adminCriticalAlert: (alertType: string, customerName: string) =>
    `🚨 CRITICAL ALERT: ${alertType} for customer ${customerName}. Immediate action required. - ${COMPANY_NAME} Admin`,
};

// ============================================
// SEND SMS FUNCTIONS
// ============================================

async function sendSMS(
  to: string,
  message: string,
): Promise<{ success: boolean; error?: any; messageId?: string }> {
  if (!twilioClient || !TWILIO_PHONE_NUMBER) {
    console.log(
      "[SMS] Twilio not configured. Would send to:",
      to,
      "Message:",
      message,
    );
    return { success: false, error: "SMS service not configured" };
  }

  // Validate phone number format
  if (!to || !to.startsWith("+")) {
    console.log("[SMS] Invalid phone number format:", to);
    return { success: false, error: "Invalid phone number format" };
  }

  try {
    const result = await twilioClient.messages.create({
      body: message,
      from: TWILIO_PHONE_NUMBER,
      to: to,
    });

    console.log("[SMS] Message sent:", result.sid);
    return { success: true, messageId: result.sid };
  } catch (error: any) {
    console.error("[SMS] Error sending message:", error.message);
    return { success: false, error: error.message };
  }
}

// ============================================
// USER NOTIFICATION FUNCTIONS
// ============================================

export async function sendTierUpgradeSMS(
  phone: string,
  name: string,
  newTier: string,
) {
  const message = SMS_TEMPLATES.tierUpgrade(name, newTier);
  return sendSMS(phone, message);
}

export async function sendAchievementSMS(
  phone: string,
  name: string,
  achievementName: string,
  points: number,
) {
  const message = SMS_TEMPLATES.achievementUnlocked(
    name,
    achievementName,
    points,
  );
  return sendSMS(phone, message);
}

export async function sendFlashSaleStartingSMS(
  phone: string,
  name: string,
  saleName: string,
  discount: string,
  hoursLeft: number,
) {
  const message = SMS_TEMPLATES.flashSaleStarting(
    name,
    saleName,
    discount,
    hoursLeft,
  );
  return sendSMS(phone, message);
}

export async function sendFlashSaleEndingSMS(
  phone: string,
  name: string,
  saleName: string,
  minsLeft: number,
) {
  const message = SMS_TEMPLATES.flashSaleEnding(name, saleName, minsLeft);
  return sendSMS(phone, message);
}

export async function sendReputationWarningSMS(
  phone: string,
  name: string,
  score: number,
) {
  const message = SMS_TEMPLATES.reputationWarning(name, score);
  return sendSMS(phone, message);
}

export async function sendAccountSuspendedSMS(phone: string, name: string) {
  const message = SMS_TEMPLATES.accountSuspended(name);
  return sendSMS(phone, message);
}

export async function sendVoucherExpiringSMS(
  phone: string,
  name: string,
  voucherCode: string,
  daysLeft: number,
) {
  const message = SMS_TEMPLATES.voucherExpiring(name, voucherCode, daysLeft);
  return sendSMS(phone, message);
}

export async function sendCampaignSMS(
  phone: string,
  name: string,
  campaignName: string,
  discount: string,
) {
  const message = SMS_TEMPLATES.campaignStarted(name, campaignName, discount);
  return sendSMS(phone, message);
}

export async function sendBookingReminderSMS(
  phone: string,
  name: string,
  artistName: string,
  date: string,
  time: string,
) {
  const message = SMS_TEMPLATES.bookingReminder(name, artistName, date, time);
  return sendSMS(phone, message);
}

// ============================================
// ADMIN NOTIFICATION FUNCTIONS
// ============================================

export async function sendAdminCriticalAlertSMS(
  alertType: string,
  customerName: string,
) {
  if (!ADMIN_PHONE_NUMBER) {
    console.log("[SMS] Admin phone not configured");
    return { success: false, error: "Admin phone not configured" };
  }

  const message = SMS_TEMPLATES.adminCriticalAlert(alertType, customerName);
  return sendSMS(ADMIN_PHONE_NUMBER, message);
}

// ============================================
// BULK SMS FUNCTIONS
// ============================================

export async function sendBulkCampaignSMS(
  recipients: Array<{ phone: string; name: string }>,
  campaignName: string,
  discount: string,
) {
  const results = await Promise.allSettled(
    recipients
      .filter((r) => r.phone && r.phone.startsWith("+"))
      .map((r) => sendCampaignSMS(r.phone, r.name, campaignName, discount)),
  );

  const successful = results.filter(
    (r) => r.status === "fulfilled" && (r as any).value?.success,
  ).length;
  const failed = results.length - successful;

  console.log(`[SMS] Bulk campaign SMS: ${successful} sent, ${failed} failed`);
  return { successful, failed, total: recipients.length };
}

export async function sendBulkFlashSaleSMS(
  recipients: Array<{ phone: string; name: string }>,
  saleName: string,
  discount: string,
  hoursLeft: number,
) {
  const results = await Promise.allSettled(
    recipients
      .filter((r) => r.phone && r.phone.startsWith("+"))
      .map((r) =>
        sendFlashSaleStartingSMS(
          r.phone,
          r.name,
          saleName,
          discount,
          hoursLeft,
        ),
      ),
  );

  const successful = results.filter(
    (r) => r.status === "fulfilled" && (r as any).value?.success,
  ).length;
  const failed = results.length - successful;

  console.log(
    `[SMS] Bulk flash sale SMS: ${successful} sent, ${failed} failed`,
  );
  return { successful, failed, total: recipients.length };
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

export function formatPhoneForIndia(phone: string): string {
  // Remove all non-digit characters
  let cleaned = phone.replace(/\D/g, "");

  // If starts with 0, remove it
  if (cleaned.startsWith("0")) {
    cleaned = cleaned.substring(1);
  }

  // If 10 digits (Indian mobile), add +91
  if (cleaned.length === 10) {
    return `+91${cleaned}`;
  }

  // If 12 digits starting with 91, add +
  if (cleaned.length === 12 && cleaned.startsWith("91")) {
    return `+${cleaned}`;
  }

  // If already has country code
  if (cleaned.length > 10) {
    return `+${cleaned}`;
  }

  // Return as is with +
  return phone.startsWith("+") ? phone : `+${phone}`;
}

export function isValidIndianMobile(phone: string): boolean {
  const formatted = formatPhoneForIndia(phone);
  // Indian mobile: +91 followed by 10 digits starting with 6, 7, 8, or 9
  const regex = /^\+91[6-9]\d{9}$/;
  return regex.test(formatted);
}
