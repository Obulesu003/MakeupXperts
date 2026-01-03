'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './page.module.css';
import { Icons } from '@/components/Icons';
import Toast from '@/components/Toast';

type Artist = {
  id: string;
  fullName: string;
  city: string;
  phone: string;
  status: string;
  featured: boolean;
  experience: number;
  createdAt: string;
  user: { email: string };
  _count: { bookings: number; reviews: number };
};

export default function AdminArtistsPage() {
  const [artists, setArtists] = useState<Artist[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    fetchArtists();
  }, [filter]);

  const fetchArtists = async () => {
    setLoading(true);
    try {
      let url = '/api/admin/artists';
      const params = new URLSearchParams();
      if (filter) params.append('status', filter);
      if (search) params.append('search', search);
      if (params.toString()) url += `?${params}`;

      const res = await fetch(url);
      if (res.ok) setArtists(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id: string, action: 'approve' | 'suspend' | 'feature' | 'unfeature' | 'delete') => {
    try {
      const body: any = { id };
      let method = 'PATCH';
      let url = '/api/admin/artists';

      switch (action) {
        case 'approve':
          body.status = 'APPROVED';
          break;
        case 'suspend':
          body.status = 'SUSPENDED';
          break;
        case 'feature':
          body.featured = true;
          break;
        case 'unfeature':
          body.featured = false;
          break;
        case 'delete':
          if (!confirm('Permanently delete this artist?')) return;
          method = 'DELETE';
          url = `/api/admin/artists?id=${id}`;
          break;
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: method === 'DELETE' ? undefined : JSON.stringify(body)
      });

      if (res.ok) {
        setToastMsg(`Artist ${action}d successfully`);
        setShowToast(true);
        fetchArtists();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const statusColors: Record<string, string> = {
    PENDING: '#f59e0b',
    APPROVED: '#22c55e',
    SUSPENDED: '#ef4444'
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1>Artist Management</h1>
          <p>View, approve, suspend, and manage all artists</p>
        </div>
        <Link href="/admin" className={styles.backBtn}>← Back to Admin</Link>
      </div>

      <div className={styles.filters}>
        <div className={styles.searchBox}>
          <input
            type="text"
            placeholder="Search by name, city, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchArtists()}
          />
          <button onClick={fetchArtists}>Search</button>
        </div>
        <div className={styles.tabs}>
          <button className={filter === '' ? styles.active : ''} onClick={() => setFilter('')}>All</button>
          <button className={filter === 'PENDING' ? styles.active : ''} onClick={() => setFilter('PENDING')}>Pending</button>
          <button className={filter === 'APPROVED' ? styles.active : ''} onClick={() => setFilter('APPROVED')}>Approved</button>
          <button className={filter === 'SUSPENDED' ? styles.active : ''} onClick={() => setFilter('SUSPENDED')}>Suspended</button>
        </div>
      </div>

      {loading ? (
        <div className={styles.loading}>Loading artists...</div>
      ) : artists.length === 0 ? (
        <div className={styles.empty}>No artists found.</div>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Artist</th>
              <th>Contact</th>
              <th>Status</th>
              <th>Featured</th>
              <th>Stats</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {artists.map(artist => (
              <tr key={artist.id}>
                <td>
                  <div className={styles.artistInfo}>
                    <strong>{artist.fullName}</strong>
                    <span>{artist.city} • {artist.experience} yrs exp</span>
                  </div>
                </td>
                <td>
                  <div className={styles.contact}>
                    <span>{artist.user.email}</span>
                    <span>{artist.phone}</span>
                  </div>
                </td>
                <td>
                  <span className={styles.badge} style={{ background: statusColors[artist.status] }}>
                    {artist.status}
                  </span>
                </td>
                <td>
                  {artist.featured ? <span className={styles.featuredBadge}>⭐ Featured</span> : '-'}
                </td>
                <td>
                  <span>{artist._count.bookings} bookings</span>
                  <span>{artist._count.reviews} reviews</span>
                </td>
                <td>
                  <div className={styles.actions}>
                    {artist.status === 'PENDING' && (
                      <button className={styles.approveBtn} onClick={() => handleAction(artist.id, 'approve')}>Approve</button>
                    )}
                    {artist.status === 'APPROVED' && (
                      <button className={styles.suspendBtn} onClick={() => handleAction(artist.id, 'suspend')}>Suspend</button>
                    )}
                    {artist.status === 'SUSPENDED' && (
                      <button className={styles.approveBtn} onClick={() => handleAction(artist.id, 'approve')}>Reactivate</button>
                    )}
                    {artist.featured ? (
                      <button className={styles.outlineBtn} onClick={() => handleAction(artist.id, 'unfeature')}>Unfeature</button>
                    ) : (
                      <button className={styles.featureBtn} onClick={() => handleAction(artist.id, 'feature')}>Feature</button>
                    )}
                    <button className={styles.deleteBtn} onClick={() => handleAction(artist.id, 'delete')}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {showToast && <Toast message={toastMsg} onClose={() => setShowToast(false)} />}
    </div>
  );
}
