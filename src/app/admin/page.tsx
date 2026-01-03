'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './page.module.css';
import Toast from '@/components/Toast';
import { Icons } from '@/components/Icons';
import SkeletonCard from '@/components/SkeletonCard';

// ... (keep mock data if needed for fallback, but main logic uses API)

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'artists' | 'bookings'>('overview');
  const [analytics, setAnalytics] = useState<any>(null);
  const [pendingArtists, setPendingArtists] = useState<any[]>([]);
  const [allBookings, setAllBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [analyticsRes, artistsRes, bookingsRes] = await Promise.all([
        fetch('/api/admin/analytics'),
        fetch('/api/artists?status=PENDING'),
        fetch('/api/bookings?all=true')
      ]);

      if (analyticsRes.ok) setAnalytics(await analyticsRes.json());
      if (artistsRes.ok) {
        const allArtists = await artistsRes.json();
        setPendingArtists(allArtists.filter((a: any) => a.status === 'PENDING'));
      }
      if (bookingsRes.ok) setAllBookings(await bookingsRes.json());

    } catch (error) {
      console.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      const res = await fetch(`/api/artists/manage/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'APPROVED' })
      });

      if (res.ok) {
        setPendingArtists(prev => prev.filter(a => a.id !== id));
        setToastMessage('Artist approved successfully!');
        setToastType('success');
        setShowToast(true);
        fetchDashboardData(); 
      } else {
        throw new Error('Failed');
      }
    } catch (error) {
      setToastMessage('Failed to approve artist');
      setToastType('error');
      setShowToast(true);
    }
  };

  const handleReject = async (id: string) => {
    if(!confirm('Are you sure you want to reject this artist?')) return;
    try {
      const res = await fetch(`/api/artists/manage/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setPendingArtists(prev => prev.filter(a => a.id !== id));
        setToastMessage('Artist rejected.');
        setToastType('success');
        setShowToast(true);
      }
    } catch (error) {
      setToastMessage('Failed to reject');
      setToastType('error');
      setShowToast(true);
    }
  };

  // Skeleton Loading State
  if (loading) {
    return (
      <div className={styles.admin}>
        <aside className={styles.sidebar}>
          <div className={styles.sidebarHeader}><h2>Admin Panel</h2></div>
          <div className={styles.sidebarNav}>
            {[1, 2, 3].map(i => (
              <div key={i} style={{ height: 40, margin: '10px 0', background: '#f3f4f6', borderRadius: 8 }} />
            ))}
          </div>
        </aside>
        <main className={styles.main}>
          <div className={styles.statsGrid}>
            {[1, 2, 3, 4].map(i => <SkeletonCard key={i} />)}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className={styles.admin}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <h2>Admin Panel</h2>
        </div>
        <nav className={styles.sidebarNav}>
          <button
            className={`${styles.navItem} ${activeTab === 'overview' ? styles.active : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <Icons.Dashboard />
            Overview
          </button>
          <button
            className={`${styles.navItem} ${activeTab === 'artists' ? styles.active : ''}`}
            onClick={() => setActiveTab('artists')}
          >
            <Icons.People />
            Artist Approvals
            {pendingArtists.length > 0 && (
              <span className={styles.badge}>{pendingArtists.length}</span>
            )}
          </button>
          <button
            className={`${styles.navItem} ${activeTab === 'bookings' ? styles.active : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            <Icons.Calendar />
            All Bookings
          </button>
          <Link href="/admin/artists" className={styles.navItem}>
            <Icons.Settings />
            Manage All Artists
          </Link>
          <Link href="/admin/customers" className={styles.navItem}>
            <Icons.People />
            Manage Customers
          </Link>
          <Link href="/admin/promos" className={styles.navItem}>
            <Icons.Revenue />
            Promo Codes
          </Link>
          <Link href="/admin/revenue" className={styles.navItem}>
            <Icons.Dashboard />
            Revenue Reports
          </Link>
        </nav>
        <div className={styles.sidebarFooter}>
          <Link href="/" className={styles.backLink}>← Back to Home</Link>
        </div>
      </aside>

      <main className={styles.main}>
        {activeTab === 'overview' && analytics && (
          <div className={styles.tabContent}>
            <div className={styles.pageHeader}>
              <h1>Platform Overview</h1>
              <p>Monitor your platform performance</p>
            </div>

            <div className={styles.statsGrid}>
              <div className={`${styles.statCard} ${styles.revenue}`}>
                <div className={styles.statIcon}>
                  <Icons.Revenue size={40} />
                </div>
                <div className={styles.statContent}>
                  <span className={styles.statValue}>₹{analytics.financials.totalGrossVolume.toLocaleString()}</span>
                  <span className={styles.statLabel}>Total Revenue</span>
                </div>
              </div>

               <div className={`${styles.statCard} ${styles.commission}`}>
                <div className={styles.statIcon}>
                  <Icons.Revenue size={40} />
                </div>
                <div className={styles.statContent}>
                  <span className={styles.statValue}>₹{analytics.financials.platformRevenue.toLocaleString()}</span>
                   <span className={styles.statLabel}>Commission (20%)</span>
                </div>
              </div>

              <div className={styles.statCard}>
                 <div className={styles.statIcon}>
                   <Icons.People size={40} />
                 </div>
                <div className={styles.statContent}>
                  <span className={styles.statValue}>{analytics.users.artists}</span>
                  <span className={styles.statLabel}>Active Artists</span>
                </div>
              </div>

               <div className={styles.statCard}>
                 <div className={styles.statIcon}>
                   <Icons.Calendar size={40} />
                 </div>
                <div className={styles.statContent}>
                  <span className={styles.statValue}>{analytics.bookings.total}</span>
                  <span className={styles.statLabel}>Total Bookings</span>
                </div>
              </div>
            </div>

            <div className={styles.alertCard}>
              <Icons.Alert size={24} />
              <div>
                <strong>{analytics.users.pendingApprovals} artists</strong> awaiting approval
                <button onClick={() => setActiveTab('artists')}>Review Now →</button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'artists' && (
          <div className={styles.tabContent}>
            <div className={styles.pageHeader}>
              <h1>Artist Approvals</h1>
              <p>Review and approve new artist applications</p>
            </div>
             {pendingArtists.length === 0 ? (
              <div className={styles.emptyState}>
                 <Icons.CheckCircle size={48} />
                 <h3>All caught up!</h3>
                <p>No pending artist applications.</p>
              </div>
            ) : (
               <div className={styles.artistCards}>
                 {pendingArtists.map(artist => (
                  <div key={artist.id} className={styles.artistCard}>
                     <div className={styles.artistInfo}>
                       <div className={styles.avatar}>{artist.fullName?.charAt(0) || 'A'}</div>
                       <div>
                         <h3>{artist.fullName}</h3>
                         <p>{artist.city}</p>
                       </div>
                     </div>
                     <div className={styles.artistMeta}>
                       <span><strong>Exp:</strong> {artist.experience} years</span>
                       <span><strong>Type:</strong> {artist.serviceType || 'N/A'}</span>
                     </div>
                     <div className={styles.artistActions}>
                       <button 
                         className={styles.approveBtn}
                         onClick={() => handleApprove(artist.id)}
                       >
                         Approve
                       </button>
                        <button 
                         className={styles.rejectBtn}
                         onClick={() => handleReject(artist.id)}
                       >
                         Reject
                       </button>
                     </div>
                   </div>
                 ))}
               </div>
            )}
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className={styles.tabContent}>
            <div className={styles.pageHeader}>
              <h1>All Bookings</h1>
              <p>Monitor all platform bookings</p>
            </div>

            <div className={styles.bookingsTable}>
              <div className={styles.tableHeader}>
                <span>Customer</span>
                <span>Artist</span>
                <span>Service</span>
                <span>Date</span>
                <span>Amount</span>
                <span>Status</span>
              </div>
              {allBookings.map(booking => (
                <div key={booking.id} className={styles.tableRow}>
                  <span className={styles.customerName}>{booking.customer}</span>
                  <span>{booking.artist}</span>
                  <span>{booking.service}</span>
                  <span>{booking.date}</span>
                  <span className={styles.amount}>₹{booking.amount.toLocaleString()}</span>
                  <span className={`${styles.statusBadge} ${styles[booking.status.toLowerCase()]}`}>
                    {booking.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
      
      {showToast && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={() => setShowToast(false)}
        />
      )}
    </div>
  );
}
