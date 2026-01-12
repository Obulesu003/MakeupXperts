"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import styles from "./page.module.css"; // Use dedicated premium styles
import { Icons } from "@/components/Icons";
import Toast from "@/components/Toast";

type Customer = {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  createdAt: string;
  customerTier: string;
  totalSpent: number;
  customerStatus: string;
  _count: { bookings: number; reviews: number };
};

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const url = "/api/admin/customers";
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      // Backend API needs to support status filter, currently it might not.
      // Assuming it does or we update it later.
      const res = await fetch(`${url}?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        // API returns { data: [...], pagination: {...} }
        setCustomers(json.data || json);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers, statusFilter]);

  const statusColors: any = {
    ACTIVE: "#22c55e",
    SUSPENDED: "#f59e0b",
    BANNED: "#ef4444",
  };

  const tierColors: any = {
    VIP: "linear-gradient(135deg, #FFD700, #FDB931)",
    PLATINUM: "#e5e7eb",
    GOLD: "#fbbf24",
    SILVER: "#9ca3af",
    BRONZE: "#78350f",
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Customer Management</h1>
          <p className={styles.subtitle}>
            Track loyalty, spending, and manage user accounts
          </p>
        </div>
        <Link href="/admin" className={styles.backBtn}>
          Back to Dashboard
        </Link>
      </header>

      <div className={styles.filters}>
        <div className={styles.searchBox}>
          <Icons.Search size={18} />
          <input
            type="text"
            placeholder="Search customers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchCustomers()}
          />
        </div>
        <select
          className={styles.filterSelect}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="BANNED">Banned</option>
        </select>
        <button className={styles.filterBtn} onClick={fetchCustomers}>
          <Icons.Filter size={18} /> Filter
        </button>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Total Customers</div>
          <div className={styles.statValue}>{customers.length}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Total Revenue</div>
          <div className={styles.statValue}>
            ₹
            {customers
              .reduce((sum, c) => sum + Number(c.totalSpent || 0), 0)
              .toLocaleString()}
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>VIP Members</div>
          <div className={styles.statValue}>
            {customers.filter((c) => c.customerTier === "VIP").length}
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Avg Spend</div>
          <div className={styles.statValue}>
            ₹
            {customers.length > 0
              ? Math.round(
                  customers.reduce((sum, c) => sum + Number(c.totalSpent || 0), 0) /
                    customers.length,
                ).toLocaleString()
              : 0}
          </div>
        </div>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Tier</th>
              <th>Status</th>
              <th>Spent</th>
              <th>Bookings</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={6}
                  style={{ textAlign: "center", padding: "2rem" }}
                >
                  Loading...
                </td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  style={{ textAlign: "center", padding: "2rem" }}
                >
                  No customers found
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                      }}
                    >
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: "50%",
                          background: "#333",
                          color: "white",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: "bold",
                        }}
                      >
                        {c.name ? c.name.charAt(0) : "U"}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: "white" }}>
                          {c.name || "Unnamed"}
                        </div>
                        <div style={{ fontSize: "0.75rem", color: "#888" }}>
                          {c.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span
                      style={{
                        padding: "4px 8px",
                        borderRadius: "4px",
                        fontSize: "0.75rem",
                        fontWeight: "bold",
                        background:
                          tierColors[c.customerTier] || tierColors["BRONZE"],
                        color:
                          c.customerTier === "VIP" || c.customerTier === "GOLD"
                            ? "black"
                            : "white",
                      }}
                    >
                      {c.customerTier}
                    </span>
                  </td>
                  <td>
                    <span
                      style={{
                        color: statusColors[c.customerStatus] || "white",
                        fontWeight: 600,
                        fontSize: "0.875rem",
                      }}
                    >
                      {c.customerStatus}
                    </span>
                  </td>
                  <td style={{ color: "var(--color-gold)" }}>
                    ₹{c.totalSpent?.toLocaleString() || 0}
                  </td>
                  <td>{c._count.bookings}</td>
                  <td>
                    <Link
                      href={`/admin/customers/${c.id}`}
                      className={styles.viewBtn}
                      style={{ textDecoration: "none" }}
                    >
                      <Icons.Eye size={14} /> View 360
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showToast && (
        <Toast message={toastMsg} onClose={() => setShowToast(false)} />
      )}
    </div>
  );
}
