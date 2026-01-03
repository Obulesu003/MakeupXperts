'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '../artists/page.module.css';

type RevenueData = {
  period: string;
  summary: {
    totalBookings: number;
    totalRevenue: number;
    totalCommission: number;
    totalArtistPayout: number;
    averageBookingValue: number;
  };
  topArtists: Array<{
    name: string;
    city: string;
    bookings: number;
    revenue: number;
    payout: number;
  }>;
  recentBookings: Array<{
    date: string;
    customer: string;
    artist: string;
    service: string;
    amount: number;
    commission: number;
    status: string;
  }>;
};

export default function RevenueReportPage() {
  const [data, setData] = useState<RevenueData | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('month');

  useEffect(() => {
    fetchData();
  }, [period]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/revenue?period=${period}`);
      if (res.ok) setData(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    window.open(`/api/admin/revenue?period=${period}&format=csv`, '_blank');
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1>Revenue Reports</h1>
          <p>Track platform earnings and artist payouts</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={handleExport} style={{ padding: '0.75rem 1.5rem', background: '#22c55e', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>
            📥 Export CSV
          </button>
          <Link href="/admin" className={styles.backBtn}>← Back to Admin</Link>
        </div>
      </div>

      <div className={styles.filters}>
        <div className={styles.tabs}>
          {['day', 'week', 'month', 'year', 'all'].map(p => (
            <button 
              key={p} 
              className={period === p ? styles.active : ''} 
              onClick={() => setPeriod(p)}
              style={{ textTransform: 'capitalize' }}
            >
              {p === 'all' ? 'All Time' : `Last ${p}`}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className={styles.loading}>Loading revenue data...</div>
      ) : !data ? (
        <div className={styles.empty}>Failed to load data</div>
      ) : (
        <>
          {/* Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
            <div style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)', color: 'white', padding: '1.5rem', borderRadius: '12px' }}>
              <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>Total Revenue</div>
              <div style={{ fontSize: '2rem', fontWeight: 700 }}>₹{data.summary.totalRevenue.toLocaleString()}</div>
              <div style={{ fontSize: '0.75rem', marginTop: '0.5rem' }}>{data.summary.totalBookings} bookings</div>
            </div>
            <div style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)', color: 'white', padding: '1.5rem', borderRadius: '12px' }}>
              <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>Platform Commission (20%)</div>
              <div style={{ fontSize: '2rem', fontWeight: 700 }}>₹{data.summary.totalCommission.toLocaleString()}</div>
            </div>
            <div style={{ background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)', color: 'white', padding: '1.5rem', borderRadius: '12px' }}>
              <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>Artist Payouts</div>
              <div style={{ fontSize: '2rem', fontWeight: 700 }}>₹{data.summary.totalArtistPayout.toLocaleString()}</div>
            </div>
            <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', padding: '1.5rem', borderRadius: '12px' }}>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Avg Booking Value</div>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: '#111827' }}>₹{data.summary.averageBookingValue.toLocaleString()}</div>
            </div>
          </div>

          {/* Top Performers */}
          <div style={{ marginBottom: '2rem' }}>
            <h2 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>Top Performing Artists</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
              {data.topArtists.map((artist, i) => (
                <div key={i} style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ width: '40px', height: '40px', background: '#f3f4f6', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: '#6b7280' }}>
                    #{i + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{artist.name}</div>
                    <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{artist.city} • {artist.bookings} bookings</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700, color: '#22c55e' }}>₹{artist.revenue.toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Transactions */}
          <h2 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>Recent Transactions</h2>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Customer</th>
                <th>Artist</th>
                <th>Service</th>
                <th>Amount</th>
                <th>Commission</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.recentBookings.map((b, i) => (
                <tr key={i}>
                  <td>{new Date(b.date).toLocaleDateString()}</td>
                  <td>{b.customer}</td>
                  <td>{b.artist}</td>
                  <td>{b.service}</td>
                  <td>₹{b.amount.toLocaleString()}</td>
                  <td style={{ color: '#22c55e' }}>₹{b.commission.toLocaleString()}</td>
                  <td>
                    <span className={styles.badge} style={{ background: b.status === 'COMPLETED' ? '#22c55e' : '#3b82f6' }}>
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
