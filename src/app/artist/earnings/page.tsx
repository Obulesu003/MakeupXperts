'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import styles from './page.module.css';
import Toast from '@/components/Toast';

export default function EarningsDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login');
    if (session?.user.role === 'ARTIST') fetchEarnings();
  }, [status, session]);

  const fetchEarnings = async () => {
    try {
      const res = await fetch('/api/earnings');
      if (res.ok) {
        const jsonData = await res.json();
        setData(jsonData);
      }
    } catch (error) {
      console.error('Failed to fetch earnings');
    } finally {
      setLoading(false);
    }
  };

  const handlePayout = async () => {
    try {
      const res = await fetch('/api/earnings', { method: 'POST' });
      if (res.ok) {
        setToastMessage('Payout requested successfully!');
        setShowToast(true);
      }
    } catch (error) {
      setToastMessage('Failed to request payout');
      setShowToast(true);
    }
  };

  if (loading) return <div className={styles.loading}>Loading earnings...</div>;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Earnings Dashboard</h1>
        <button onClick={() => router.back()} className={styles.backButton}>Back</button>
      </header>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <h3>Total Earnings</h3>
          <p className={styles.amount}>₹{data?.summary.totalEarnings.toLocaleString()}</p>
        </div>
        <div className={styles.statCard}>
          <h3>Pending Payout</h3>
          <p className={styles.amount}>₹{data?.summary.pendingPayout.toLocaleString()}</p>
          <button className={styles.payoutBtn} onClick={handlePayout}>Request Payout</button>
        </div>
        <div className={styles.statCard}>
          <h3>Completed Bookings</h3>
          <p className={styles.number}>{data?.summary.completedBookings}</p>
        </div>
      </div>

      <div className={styles.transactionsSection}>
        <h2>Transaction History</h2>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Service</th>
                <th>Booking Amount</th>
                <th>Your Earnings (80%)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data?.transactions.map((t: any) => (
                <tr key={t.id}>
                  <td>{new Date(t.date).toLocaleDateString()}</td>
                  <td>{t.service}</td>
                  <td>₹{t.amount}</td>
                  <td className={styles.earning}>₹{t.earnings}</td>
                  <td><span className={styles.statusBadge}>{t.status}</span></td>
                </tr>
              ))}
              {data?.transactions.length === 0 && (
                <tr>
                  <td colSpan={5} className={styles.empty}>No transactions yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {showToast && <Toast message={toastMessage} type="success" onClose={() => setShowToast(false)} />}
    </div>
  );
}
