// Customer Reputation & Activity API
// GET /api/customer/dashboard/reputation

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getReputationStatus } from '@/lib/loyalty';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;

    // Get user reputation data
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        reputationScore: true,
        customerStatus: true,
        warningCount: true,
        lastWarningDate: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get reputation status
    const reputationStatus = getReputationStatus(user.reputationScore);

    // Get reputation history (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentBehaviors = await prisma.customerBehavior.findMany({
      where: {
        userId,
        createdAt: { gte: thirtyDaysAgo },
        eventType: {
          in: [
            'BOOKING_COMPLETED',
            'BOOKING_CANCELLED',
            'REVIEW_SUBMITTED',
          ],
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    // Get reputation alerts
    const alerts = await prisma.reputationAlert.findMany({
      where: {
        userId,
        isResolved: false,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Get activity timeline
    const recentActivity = await prisma.customerBehavior.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    // Tips to improve reputation
    const tips: string[] = [];
    if (user.reputationScore < 70) {
      tips.push('Complete your upcoming bookings without cancellations');
      tips.push('Provide fair and honest reviews (avoid consistently low ratings)');
      tips.push('Communicate professionally with artists');
      tips.push('Give at least 24 hours notice if you need to cancel');
    }
    if (user.reputationScore < 50) {
      tips.push('Contact support to discuss your account status');
      tips.push('Review our community guidelines');
    }

    return NextResponse.json({
      success: true,
      reputation: {
        score: user.reputationScore,
        status: reputationStatus,
        customerStatus: user.customerStatus,
        warningCount: user.warningCount,
        lastWarningDate: user.lastWarningDate,
      },
      history: recentBehaviors.map((b) => ({
        eventType: b.eventType,
        createdAt: b.createdAt,
        eventData: b.eventData ? JSON.parse(b.eventData) : null,
      })),
      alerts: alerts.map((a) => ({
        id: a.id,
        alertType: a.alertType,
        severity: a.severity,
        reason: a.reason,
        createdAt: a.createdAt,
      })),
      recentActivity: recentActivity.map((a) => ({
        eventType: a.eventType,
        createdAt: a.createdAt,
      })),
      tips,
    });
  } catch (error) {
    console.error('Error fetching reputation data:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
