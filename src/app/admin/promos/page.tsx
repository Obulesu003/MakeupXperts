'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '../artists/page.module.css'; // Reusing styles
import Toast from '@/components/Toast';

type PromoCode = {
  id: string;
  code: string;
  description: string | null;
  discountType: string;
  discountValue: number;
  minOrder: number | null;
  maxUses: number | null;
  usedCount: number;
  isActive: boolean;
  validUntil: string | null;
};

export default function AdminPromosPage() {
  const [promos, setPromos] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discountType: 'PERCENTAGE',
    discountValue: 10,
    minOrder: 0,
    maxUses: 0,
    validUntil: ''
  });

  useEffect(() => {
    fetchPromos();
  }, []);

  const fetchPromos = async () => {
    try {
      const res = await fetch('/api/admin/promos');
      if (res.ok) setPromos(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      const res = await fetch('/api/admin/promos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        setShowModal(false);
        setToastMsg('Promo code created!');
        setShowToast(true);
        fetchPromos();
        setFormData({ code: '', description: '', discountType: 'PERCENTAGE', discountValue: 10, minOrder: 0, maxUses: 0, validUntil: '' });
      } else {
        const err = await res.json();
        alert(err.error);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    await fetch('/api/admin/promos', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, isActive: !isActive })
    });
    fetchPromos();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this promo code?')) return;
    await fetch(`/api/admin/promos?id=${id}`, { method: 'DELETE' });
    fetchPromos();
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1>Promo Codes</h1>
          <p>Create and manage discount codes</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={() => setShowModal(true)} style={{ padding: '0.75rem 1.5rem', background: '#7c3aed', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
            + Create Promo
          </button>
          <Link href="/admin" className={styles.backBtn}>← Back to Admin</Link>
        </div>
      </div>

      {loading ? (
        <div className={styles.loading}>Loading...</div>
      ) : promos.length === 0 ? (
        <div className={styles.empty}>No promo codes yet. Create your first one!</div>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Code</th>
              <th>Discount</th>
              <th>Uses</th>
              <th>Valid Until</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {promos.map(promo => (
              <tr key={promo.id}>
                <td>
                  <strong style={{ fontFamily: 'monospace', fontSize: '1.125rem' }}>{promo.code}</strong>
                  {promo.description && <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{promo.description}</div>}
                </td>
                <td>
                  {promo.discountType === 'PERCENTAGE' ? `${promo.discountValue}%` : `₹${promo.discountValue}`}
                  {promo.minOrder ? <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}> (Min: ₹{promo.minOrder})</span> : ''}
                </td>
                <td>{promo.usedCount} / {promo.maxUses || '∞'}</td>
                <td>{promo.validUntil ? new Date(promo.validUntil).toLocaleDateString() : 'No expiry'}</td>
                <td>
                  <span className={styles.badge} style={{ background: promo.isActive ? '#22c55e' : '#9ca3af' }}>
                    {promo.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <div className={styles.actions}>
                    <button 
                      className={styles.outlineBtn} 
                      onClick={() => toggleActive(promo.id, promo.isActive)}
                    >
                      {promo.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <button className={styles.deleteBtn} onClick={() => handleDelete(promo.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Create Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', borderRadius: '12px', padding: '2rem', width: '400px', maxWidth: '90%' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>Create Promo Code</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input 
                type="text" 
                placeholder="Code (e.g., NEWYEAR50)" 
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                style={{ padding: '0.75rem', border: '1px solid #e5e7eb', borderRadius: '6px' }}
              />
              <input 
                type="text" 
                placeholder="Description (optional)" 
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                style={{ padding: '0.75rem', border: '1px solid #e5e7eb', borderRadius: '6px' }}
              />
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <select 
                  value={formData.discountType}
                  onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                  style={{ flex: 1, padding: '0.75rem', border: '1px solid #e5e7eb', borderRadius: '6px' }}
                >
                  <option value="PERCENTAGE">Percentage (%)</option>
                  <option value="FIXED">Fixed Amount (₹)</option>
                </select>
                <input 
                  type="number" 
                  placeholder="Value" 
                  value={formData.discountValue}
                  onChange={(e) => setFormData({ ...formData, discountValue: Number(e.target.value) })}
                  style={{ width: '100px', padding: '0.75rem', border: '1px solid #e5e7eb', borderRadius: '6px' }}
                />
              </div>
              <input 
                type="number" 
                placeholder="Max Uses (0 for unlimited)" 
                value={formData.maxUses}
                onChange={(e) => setFormData({ ...formData, maxUses: Number(e.target.value) })}
                style={{ padding: '0.75rem', border: '1px solid #e5e7eb', borderRadius: '6px' }}
              />
              <input 
                type="date" 
                value={formData.validUntil}
                onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                style={{ padding: '0.75rem', border: '1px solid #e5e7eb', borderRadius: '6px' }}
              />
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button onClick={() => setShowModal(false)} style={{ flex: 1, padding: '0.75rem', background: '#f3f4f6', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Cancel</button>
                <button onClick={handleCreate} style={{ flex: 1, padding: '0.75rem', background: '#7c3aed', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Create</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showToast && <Toast message={toastMsg} onClose={() => setShowToast(false)} />}
    </div>
  );
}
