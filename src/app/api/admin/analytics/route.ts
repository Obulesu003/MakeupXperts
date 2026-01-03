import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// GET /api/admin/analytics
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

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
    const periodDays = parseInt(searchParams.get('period') || '30');
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - periodDays);

    // Fetch all analytics data in parallel
    const [
      totalCustomers,
      activeCustomers,
      revenueData,
      totalBookings,
      avgReputation,
      tierCounts,
      statusCounts,
      topCustomers,
      recentAlerts,
    ] = await Promise.all([
      // Total customers
      prisma.user.count({
        where: { role: 'CUSTOMER' },
      }),

      // Active customers (with bookings in period)
      prisma.user.count({
        where: {
          role: 'CUSTOMER',
          bookings: {
            some: {
              createdAt: { gte: startDate },
            },
          },
        },
      }),

      // Total revenue
      prisma.user.aggregate({
        where: { role: 'CUSTOMER' },
        _sum: { totalSpent: true },
      }),

      // Total bookings
      prisma.booking.count({
        where: {
          createdAt: { gte: startDate },
        },
      }),

      // Average reputation score
      prisma.user.aggregate({
        where: { role: 'CUSTOMER' },
        _avg: { reputationScore: true },
      }),

      // Tier distribution
      prisma.user.groupBy({
        by: ['customerTier'],
        where: { role: 'CUSTOMER' },
        _count: true,
      }),

      // Status distribution
      prisma.user.groupBy({
        by: ['customerStatus'],
        where: { role: 'CUSTOMER' },
        _count: true,
      }),

      // Top customers
      prisma.user.findMany({
        where: { role: 'CUSTOMER' },
        orderBy: { totalSpent: 'desc' },
        take: 10,
        select: {
          id: true,
          name: true,
          email: true,
          customerTier: true,
          totalSpent: true,
          totalBookings: true,
          reputationScore: true,
        },
      }),

      // Recent alerts
      prisma.reputationAlert.findMany({
        where: { isResolved: false },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          user: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      }),
    ]);

    // Calculate tier distribution percentages
    const tierDistribution = ['BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'VIP'].map((tier) => {
      const found = tierCounts.find((t) => t.customerTier === tier);
      const count = found?._count || 0;
      return {
        tier,
        count,
        percentage: totalCustomers > 0 ? (count / totalCustomers) * 100 : 0,
      };
    });

    // Format status distribution
    const statusDistribution = ['ACTIVE', 'WARNING', 'RESTRICTED', 'SUSPENDED', 'BANNED'].map((status) => {
      const found = statusCounts.find((s) => s.customerStatus === status);
      return {
        status,
        count: found?._count || 0,
      };
    });

    // Calculate average customer value
    const totalRevenue = revenueData._sum.totalSpent || 0;
    const avgCustomerValue = totalCustomers > 0 ? totalRevenue / totalCustomers : 0;

    const data = {
      overview: {
        totalCustomers,
        activeCustomers,
        totalRevenue,
        totalBookings,
        avgReputationScore: avgReputation._avg.reputationScore || 0,
        avgCustomerValue,
      },
      tierDistribution,
      statusDistribution,
      topCustomers: topCustomers.map((c) => ({
        ...c,
        tier: c.customerTier,
      })),
      recentAlerts,
      monthlyStats: [], // Would need more complex query for monthly breakdown
    };

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
