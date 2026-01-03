import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET - Fetch revenue reports
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const period = searchParams.get('period') || 'month'; // day, week, month, year
    const format = searchParams.get('format'); // csv for export

    // Calculate date range
    const now = new Date();
    let startDate = new Date();
    
    switch (period) {
      case 'day':
        startDate.setDate(now.getDate() - 1);
        break;
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      case 'all':
        startDate = new Date(2020, 0, 1); // Very old date
        break;
    }

    // Fetch all paid bookings in date range
    const bookings = await prisma.booking.findMany({
      where: {
        paymentStatus: 'PAID',
        createdAt: { gte: startDate }
      },
      include: {
        artist: { select: { id: true, fullName: true, city: true } },
        customer: { select: { name: true, email: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Calculate summary
    const totalRevenue = bookings.reduce((sum, b) => sum + b.amount, 0);
    const totalCommission = bookings.reduce((sum, b) => sum + b.commission, 0);
    const totalArtistPayout = bookings.reduce((sum, b) => sum + b.artistEarning, 0);

    // Group by artist
    const artistBreakdown: Record<string, any> = {};
    bookings.forEach(b => {
      if (!artistBreakdown[b.artistId]) {
        artistBreakdown[b.artistId] = {
          name: b.artist.fullName,
          city: b.artist.city,
          bookings: 0,
          revenue: 0,
          payout: 0
        };
      }
      artistBreakdown[b.artistId].bookings++;
      artistBreakdown[b.artistId].revenue += b.amount;
      artistBreakdown[b.artistId].payout += b.artistEarning;
    });

    const topArtists = Object.values(artistBreakdown)
      .sort((a: any, b: any) => b.revenue - a.revenue)
      .slice(0, 10);

    // If CSV export requested
    if (format === 'csv') {
      const csvHeader = 'Date,Customer,Artist,Service,Amount,Commission,Artist Payout,Status\n';
      const csvRows = bookings.map(b => 
        `${new Date(b.createdAt).toLocaleDateString()},${b.customer.name || b.customer.email},${b.artist.fullName},${b.serviceType},${b.amount},${b.commission},${b.artistEarning},${b.status}`
      ).join('\n');
      
      const csv = csvHeader + csvRows;
      
      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="revenue-report-${period}.csv"`
        }
      });
    }

    return NextResponse.json({
      period,
      startDate,
      endDate: now,
      summary: {
        totalBookings: bookings.length,
        totalRevenue,
        totalCommission,
        totalArtistPayout,
        averageBookingValue: bookings.length > 0 ? totalRevenue / bookings.length : 0
      },
      topArtists,
      recentBookings: bookings.slice(0, 20).map(b => ({
        date: b.createdAt,
        customer: b.customer.name || b.customer.email,
        artist: b.artist.fullName,
        service: b.serviceType,
        amount: b.amount,
        commission: b.commission,
        status: b.status
      }))
    });
  } catch (error) {
    console.error('Error fetching revenue report:', error);
    return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 });
  }
}
