
import prisma from '@/lib/prisma';

export type NotificationType = 'ARTIST_UPDATE' | 'BOOKING_UPDATE' | 'SYSTEM';

/**
 * Creates a notification for a single user
 */
export async function createNotification(
  userId: string,
  type: NotificationType,
  title: string,
  message: string,
  link?: string
) {
  try {
    return await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        message,
        link,
      },
    });
  } catch (error) {
    console.error('Error creating notification:', error);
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
  link?: string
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
      type: 'ARTIST_UPDATE',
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
    console.error('Error notifying followers:', error);
    return 0;
  }
}
