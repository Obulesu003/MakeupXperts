import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// GET /api/admin/reputation
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });

    if (user?.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Forbidden - Admin access required' },
        { status: 403 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const filter = searchParams.get('filter') || 'unresolved';

    // Build query based on filter
    const whereClause: any = {};
    if (filter === 'unresolved') {
      whereClause.isResolved = false;
    } else if (filter === 'critical') {
      whereClause.severity = 'CRITICAL';
    }

    // Fetch alerts with user info
    const alerts = await prisma.reputationAlert.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            customerTier: true,
            customerStatus: true,
            reputationScore: true,
            totalBookings: true,
            totalSpent: true,
          },
        },
      },
      orderBy: [
        { severity: 'desc' },
        { createdAt: 'desc' },
      ],
      take: 100,
    });

    // Calculate stats
    const stats = await calculateDashboardStats();

    return NextResponse.json({
      success: true,
      alerts,
      stats,
    });
  } catch (error) {
    console.error('Error fetching reputation data:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

async function calculateDashboardStats() {
  const [
    totalAlerts,
    unresolvedAlerts,
    criticalAlerts,
    highAlerts,
    suspendedCustomers,
    warningCustomers,
    avgScore,
  ] = await Promise.all([
    prisma.reputationAlert.count(),
    prisma.reputationAlert.count({ where: { isResolved: false } }),
    prisma.reputationAlert.count({ where: { severity: 'CRITICAL', isResolved: false } }),
    prisma.reputationAlert.count({ where: { severity: 'HIGH', isResolved: false } }),
    prisma.user.count({ where: { customerStatus: 'SUSPENDED', role: 'CUSTOMER' } }),
    prisma.user.count({ where: { customerStatus: 'WARNING', role: 'CUSTOMER' } }),
    prisma.user.aggregate({
      where: { role: 'CUSTOMER' },
      _avg: { reputationScore: true },
    }),
  ]);

  return {
    totalAlerts,
    unresolvedAlerts,
    criticalAlerts,
    highAlerts,
    suspendedCustomers,
    warningCustomers,
    avgReputationScore: avgScore._avg.reputationScore || 0,
  };
}
