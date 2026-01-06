"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

interface FlashSale {
  id: string;
  name: string;
  description?: string;
  discountType: string;
  discountValue: number;
  maxDiscount?: number;
  minTier: string;
  allowedTiers: string[];
  totalSlots: number;
  usedSlots: number;
  slotsRemaining: number;
  startTime: string;
  endTime: string;
  isActive: boolean;
  eligible?: boolean;
  reason?: string;
}

export default function FlashSalesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeSales, setActiveSales] = useState<FlashSale[]>([]);
  const [upcomingSales, setUpcomingSales] = useState<FlashSale[]>([]);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"active" | "upcoming">("active");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    fetchFlashSales();
  }, []);

  const fetchFlashSales = async () => {
    try {
      const [activeRes, upcomingRes] = await Promise.all([
        fetch("/api/customer/flash-sales"),
        fetch("/api/customer/flash-sales?type=upcoming"),
      ]);

      const activeData = await activeRes.json();
      const upcomingData = await upcomingRes.json();

      if (activeData.success) {
        setActiveSales(activeData.flashSales || []);
      }
      if (upcomingData.success) {
        setUpcomingSales(upcomingData.flashSales || []);
      }
    } catch (error) {
      console.error("Error fetching flash sales:", error);
    } finally {
      setLoading(false);
    }
  };

  const claimSlot = async (flashSaleId: string) => {
    setClaiming(flashSaleId);
    try {
      const res = await fetch("/api/customer/flash-sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ flashSaleId }),
      });

      const result = await res.json();

      if (result.success) {
        alert("🎉 " + result.message);
        fetchFlashSales();
      } else {
        alert("❌ " + (result.error || "Failed to claim slot"));
      }
    } catch (error) {
      console.error("Error claiming slot:", error);
      alert("Error claiming slot. Please try again.");
    } finally {
      setClaiming(null);
    }
  };

  const formatDiscount = (sale: FlashSale) => {
    if (sale.discountType === "PERCENTAGE") {
      return `${sale.discountValue}% OFF`;
    }
    return `₹${sale.discountValue} OFF`;
  };

  const getTimeRemaining = (endTime: string) => {
    const end = new Date(endTime).getTime();
    const now = new Date().getTime();
    const diff = end - now;

    if (diff <= 0) return "Ended";

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days}d ${hours % 24}h`;
    }

    return `${hours}h ${minutes}m ${seconds}s`;
  };

  const getTimeUntilStart = (startTime: string) => {
    const start = new Date(startTime).getTime();
    const now = new Date().getTime();
    const diff = start - now;

    if (diff <= 0) return "Starting now!";

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `Starts in ${days}d ${hours % 24}h`;
    }

    return `Starts in ${hours}h ${minutes}m`;
  };

  // Update countdown every second
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSales((prev) => [...prev]);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (status === "loading" || loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading flash sales...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <h1 className={styles.title}>⚡ Flash Sales</h1>
        <p className={styles.subtitle}>
          Limited-time exclusive deals for our loyal customers
        </p>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === "active" ? styles.active : ""}`}
          onClick={() => setActiveTab("active")}
        >
          🔥 Active ({activeSales.length})
        </button>
        <button
          className={`${styles.tab} ${activeTab === "upcoming" ? styles.active : ""}`}
          onClick={() => setActiveTab("upcoming")}
        >
          ⏰ Upcoming ({upcomingSales.length})
        </button>
      </div>

      {/* Flash Sales Grid */}
      <div className={styles.salesGrid}>
        {activeTab === "active" ? (
          activeSales.length > 0 ? (
            activeSales.map((sale) => (
              <div
                key={sale.id}
                className={`${styles.saleCard} ${styles.active}`}
              >
                <div className={styles.saleBadge}>LIVE</div>
                <div className={styles.saleHeader}>
                  <h3 className={styles.saleName}>{sale.name}</h3>
                  <div className={styles.saleDiscount}>
                    {formatDiscount(sale)}
                  </div>
                </div>

                {sale.description && (
                  <p className={styles.saleDescription}>{sale.description}</p>
                )}

                <div className={styles.saleDetails}>
                  <div className={styles.saleTimer}>
                    <span className={styles.timerIcon}>⏰</span>
                    <span className={styles.timerValue}>
                      {getTimeRemaining(sale.endTime)}
                    </span>
                  </div>

                  <div className={styles.saleSlots}>
                    <div className={styles.slotsBar}>
                      <div
                        className={styles.slotsFill}
                        style={{
                          width: `${(sale.usedSlots / sale.totalSlots) * 100}%`,
                        }}
                      ></div>
                    </div>
                    <span className={styles.slotsText}>
                      {sale.slotsRemaining} of {sale.totalSlots} slots left
                    </span>
                  </div>

                  <div className={styles.saleTiers}>
                    {(typeof sale.allowedTiers === "string"
                      ? JSON.parse(sale.allowedTiers || "[]")
                      : sale.allowedTiers || []
                    ).map((tier: string) => (
                      <span key={tier} className={styles.tierBadge}>
                        {tier}
                      </span>
                    ))}
                  </div>
                </div>

                <div className={styles.saleActions}>
                  {sale.eligible ? (
                    <button
                      className={styles.claimButton}
                      onClick={() => claimSlot(sale.id)}
                      disabled={
                        claiming === sale.id || sale.slotsRemaining === 0
                      }
                    >
                      {claiming === sale.id
                        ? "Claiming..."
                        : sale.slotsRemaining === 0
                          ? "Sold Out"
                          : "Claim Slot"}
                    </button>
                  ) : (
                    <div className={styles.ineligible}>
                      <span className={styles.ineligibleIcon}>🔒</span>
                      <span>{sale.reason || "Not eligible"}</span>
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className={styles.emptyState}>
              <span className={styles.emptyIcon}>⚡</span>
              <p>No active flash sales right now.</p>
              <p>Check back soon for exclusive deals!</p>
            </div>
          )
        ) : upcomingSales.length > 0 ? (
          upcomingSales.map((sale) => (
            <div
              key={sale.id}
              className={`${styles.saleCard} ${styles.upcoming}`}
            >
              <div className={styles.saleBadge}>UPCOMING</div>
              <div className={styles.saleHeader}>
                <h3 className={styles.saleName}>{sale.name}</h3>
                <div className={styles.saleDiscount}>
                  {formatDiscount(sale)}
                </div>
              </div>

              {sale.description && (
                <p className={styles.saleDescription}>{sale.description}</p>
              )}

              <div className={styles.saleDetails}>
                <div className={styles.saleTimer}>
                  <span className={styles.timerIcon}>🗓️</span>
                  <span className={styles.timerValue}>
                    {getTimeUntilStart(sale.startTime)}
                  </span>
                </div>

                <div className={styles.saleSlots}>
                  <span className={styles.slotsText}>
                    {sale.totalSlots} slots available
                  </span>
                </div>

                <div className={styles.saleTiers}>
                  {(typeof sale.allowedTiers === "string"
                    ? JSON.parse(sale.allowedTiers || "[]")
                    : sale.allowedTiers || []
                  ).map((tier: string) => (
                    <span key={tier} className={styles.tierBadge}>
                      {tier}
                    </span>
                  ))}
                </div>
              </div>

              <div className={styles.saleActions}>
                <button className={styles.notifyButton}>🔔 Notify Me</button>
              </div>
            </div>
          ))
        ) : (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}>📅</span>
            <p>No upcoming flash sales scheduled.</p>
            <p>Stay tuned for exciting offers!</p>
          </div>
        )}
      </div>
    </div>
  );
}
