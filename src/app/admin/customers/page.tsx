'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '../artists/page.module.css'; // Reusing same styles
import Toast from '@/components/Toast';

type Customer = {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  createdAt: string;
  _count: { bookings: number; reviews: number };
};

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      let url = '/api/admin/customers';
      if (search) url += `?search=${encodeURIComponent(search)}`;
      const res = await fetch(url);
      if (res.ok) setCustomers(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Permanently delete this customer and all their data?')) return;
    try {
      const res = await fetch(`/api/admin/customers?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setToastMsg('Customer deleted');
        setShowToast(true);
        fetchCustomers();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1>Customer Management</h1>
          <p>View and manage all registered customers</p>
        </div>
        <Link href="/admin" className={styles.backBtn}>← Back to Admin</Link>
      </div>

      <div className={styles.filters}>
        <div className={styles.searchBox}>
          <input
            type="text"
            placeholder="Search by name, email, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchCustomers()}
          />
          <button onClick={fetchCustomers}>Search</button>
        </div>
        <div className={styles.tabs}>
          <span style={{ color: '#6b7280' }}>Total: {customers.length} customers</span>
        </div>
      </div>

      {loading ? (
        <div className={styles.loading}>Loading customers...</div>
      ) : customers.length === 0 ? (
        <div className={styles.empty}>No customers found.</div>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Contact</th>
              <th>Joined</th>
              <th>Bookings</th>
              <th>Reviews</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map(customer => (
              <tr key={customer.id}>
                <td>
                  <strong>{customer.name || 'No Name'}</strong>
                </td>
                <td>
                  <div className={styles.contact}>
                    <span>{customer.email}</span>
                    <span>{customer.phone || '-'}</span>
                  </div>
                </td>
                <td>{new Date(customer.createdAt).toLocaleDateString()}</td>
                <td>{customer._count.bookings}</td>
                <td>{customer._count.reviews}</td>
                <td>
                  <div className={styles.actions}>
                    <button className={styles.deleteBtn} onClick={() => handleDelete(customer.id)}>
                      Delete
                    </button>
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
