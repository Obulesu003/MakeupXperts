import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";

export type NotificationType = "ARTIST_UPDATE" | "BOOKING_UPDATE" | "SYSTEM";

/**
 * Creates a notification for a single user
 * Supports Multi-Channel Delivery (In-App, Email, SMS)
 */
export async function createNotification(
  userId: string,
  type: NotificationType,
  title: string,
  message: string,
  link?: string,
  channels: { email?: boolean; sms?: boolean } = { email: false, sms: false }
) {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        message,
        link,
      },
    });

    if (channels.email || channels.sms) {
      // Fetch user details once
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { email: true, name: true, phone: true },
      });

      if (!user) {
        logger.warn(`User ${userId} not found for notification delivery`);
        return notification;
    }

      // Email Delivery
      if (channels.email && user.email) {
        const { sendGeneralNotificationEmail } = await import("@/lib/emailNotifications");
        // Fire and forget (or await if critical - kept async for performance)
        sendGeneralNotificationEmail(
          user.email,
          user.name || "User",
          title,
          message,
          link,
        ).catch(err => logger.error("Async Email Error", err));
      }

      // SMS Delivery (NEW)
      if (channels.sms && user.phone) {
         const { sendSMS } = await import("@/lib/smsNotifications");
         // Basic SMS content - might need shortening or template matching in future
         const smsBody = `${title}: ${message} - Makeup Xpert`;
         sendSMS(user.phone, smsBody).catch(err => logger.error("Async SMS Error", err));
      }
    }

    return notification;
  } catch (error) {
    logger.error("Error creating notification:", error);
    return null;
  }
}

/**
 * Notifies all followers of an artist updates
 */
export async function notifyFollowers(
  artistId: string,
  title: string,
  message: string,
  link?: string,
) {
  try {
    // 1. Get all followers
    const followers = await prisma.follow.findMany({
      where: { followingId: artistId },
      select: { followerId: true },
    });

    if (followers.length === 0) return 0;

    // 2. Create notifications for all followers
    // Process in batches if necessary, but for now promise.all is fine for MVP
    const notifications = followers.map((f) => ({
      userId: f.followerId,
      type: "ARTIST_UPDATE",
      title,
      message,
      link,
    }));

    // Use createMany for efficiency
    const result = await prisma.notification.createMany({
      data: notifications,
    });

    return result.count;
  } catch (error) {
    console.error("Error notifying followers:", error);
    return 0;
  }
}
