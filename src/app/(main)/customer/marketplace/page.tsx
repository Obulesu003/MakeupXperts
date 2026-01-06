"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

interface MarketplaceItem {
  id: string;
  name: string;
  description: string;
  image?: string;
  pointsCost: number;
  cashValue: number;
  itemType: string;
  minTier: string;
  expiryDays: number;
  availableStock?: number;
  canAfford: boolean;
  tierEligible: boolean;
  eligible: boolean;
}

interface Redemption {
  id: string;
  pointsSpent: number;
  voucherCode?: string;
  voucherValue?: number;
  expiresAt?: string;
  isUsed: boolean;
  createdAt: string;
  item: {
    name: string;
    itemType: string;
  };
}

interface RedemptionsData {
  redemptions: {
    active: Redemption[];
    expired: Redemption[];
    used: Redemption[];
  };
  stats: {
    totalRedeemed: number;
    totalPointsSpent: number;
    activeVouchers: number;
  };
}

export default function MarketplacePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [items, setItems] = useState<MarketplaceItem[]>([]);
  const [redemptions, setRedemptions] = useState<RedemptionsData | null>(null);
  const [pointsBalance, setPointsBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [redeeming, setRedeeming] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"shop" | "vouchers">("shop");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [itemsRes, redemptionsRes, overviewRes] = await Promise.all([
        fetch("/api/customer/marketplace"),
        fetch("/api/customer/marketplace/redemptions"),
        fetch("/api/customer/dashboard/overview"),
      ]);

      const itemsData = await itemsRes.json();
      const redemptionsData = await redemptionsRes.json();
      const overviewData = await overviewRes.json();

      if (itemsData.success) {
        setItems(itemsData.items || []);
      }
      if (redemptionsData.success) {
        setRedemptions(redemptionsData);
      }
      if (overviewData.overviewCards) {
        setPointsBalance(overviewData.overviewCards.loyaltyPoints || 0);
      }
    } catch (error) {
      console.error("Error fetching marketplace data:", error);
    } finally {
      setLoading(false);
    }
  };

  const redeemItem = async (itemId: string, itemName: string) => {
    if (!confirm(`Are you sure you want to redeem "${itemName}"?`)) {
      return;
    }

    setRedeeming(itemId);
    try {
      const res = await fetch("/api/customer/marketplace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId }),
      });

      const result = await res.json();

      if (result.success) {
        alert("🎉 " + result.message);
        fetchData();
      } else {
        alert("❌ " + (result.error || "Failed to redeem"));
      }
    } catch (error) {
      console.error("Error redeeming item:", error);
      alert("Error redeeming item. Please try again.");
    } finally {
      setRedeeming(null);
    }
  };

  const copyVoucherCode = (code: string) => {
    navigator.clipboard.writeText(code);
    alert("Voucher code copied to clipboard!");
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getItemIcon = (type: string) => {
    switch (type) {
      case "DISCOUNT_VOUCHER":
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="19" y1="5" x2="5" y2="19"></line>
            <circle cx="6.5" cy="6.5" r="2.5"></circle>
            <circle cx="17.5" cy="17.5" r="2.5"></circle>
          </svg>
        );
      case "FREE_SERVICE":
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        );
      case "PRODUCT":
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <path d="M16 10a4 4 0 0 1-8 0"></path>
          </svg>
        );
      default:
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
        );
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading marketplace...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.headerTitleRow}>
            <div className={styles.headerTitleIcon}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
            </div>
            <div>
              <h1 className={styles.title}>Points Marketplace</h1>
              <p className={styles.subtitle}>
                Redeem your loyalty points for exclusive rewards
              </p>
            </div>
          </div>
        </div>
        <div className={styles.balanceCard}>
          <div className={styles.cardGlow}></div>
          <div className={styles.balanceIcon}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
              <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
              <path d="M4 22h16" />
              <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
              <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
            </svg>
          </div>
          <div className={styles.pointsInfo}>
            <span className={styles.pointsLabel}>Your Balance</span>
            <span className={styles.pointsValue}>
              {pointsBalance.toLocaleString()} pts
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabsContainer}>
        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${activeTab === "shop" ? styles.active : ""}`}
            onClick={() => setActiveTab("shop")}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            Shop
          </button>
          <button
            className={`${styles.tab} ${activeTab === "vouchers" ? styles.active : ""}`}
            onClick={() => setActiveTab("vouchers")}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            My Vouchers ({redemptions?.stats.activeVouchers || 0})
          </button>
        </div>
      </div>

      {activeTab === "shop" ? (
        <div className={styles.itemsScrollContainer}>
          {items.length > 0 ? (
            <div className={styles.itemsGrid}>
              {items.map((item) => (
                <div
                  key={item.id}
                  className={`${styles.itemCard} ${!item.eligible ? styles.disabled : ""}`}
                >
                  <div className={styles.cardBorder}></div>
                  <div className={styles.itemIconWrapper}>
                    <div className={styles.itemIcon}>
                      {getItemIcon(item.itemType)}
                    </div>
                  </div>

                  <div className={styles.itemContent}>
                    <h3 className={styles.itemName}>{item.name}</h3>
                    <p className={styles.itemDescription}>{item.description}</p>

                    <div className={styles.itemMeta}>
                      <span className={styles.itemValue}>
                        Worth ₹{item.cashValue.toLocaleString()}
                      </span>
                      {item.minTier !== "BRONZE" && (
                        <span className={styles.tierRequired}>
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect
                              x="3"
                              y="11"
                              width="18"
                              height="11"
                              rx="2"
                              ry="2"
                            ></rect>
                            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                          </svg>
                          {item.minTier}+
                        </span>
                      )}
                    </div>

                    {item.availableStock !== null &&
                      item.availableStock !== undefined && (
                        <div className={styles.stockInfo}>
                          {item.availableStock > 0 ? (
                            <span className={styles.inStock}>
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <polyline points="20 6 9 17 4 12"></polyline>
                              </svg>
                              {item.availableStock} left
                            </span>
                          ) : (
                            <span className={styles.outOfStock}>
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <circle cx="12" cy="12" r="10"></circle>
                                <line x1="15" y1="9" x2="9" y2="15"></line>
                                <line x1="9" y1="9" x2="15" y2="15"></line>
                              </svg>
                              Out of stock
                            </span>
                          )}
                        </div>
                      )}
                  </div>

                  <div className={styles.itemFooter}>
                    <div className={styles.itemCost}>
                      <span className={styles.costValue}>
                        {item.pointsCost}
                      </span>
                      <span className={styles.costLabel}>points</span>
                    </div>

                    <button
                      className={`${styles.redeemButton} ${!item.eligible ? styles.disabled : ""}`}
                      onClick={() => redeemItem(item.id, item.name)}
                      disabled={!item.eligible || redeeming === item.id}
                    >
                      {redeeming === item.id
                        ? "..."
                        : !item.canAfford
                          ? "Need Points"
                          : !item.tierEligible
                            ? "Locked"
                            : "Redeem"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.emptyVouchers}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={styles.emptyIcon}
              >
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
              <p>No rewards available yet. Check back soon!</p>
            </div>
          )}
        </div>
      ) : (
        <div className={styles.vouchersSection}>
          {/* Active Vouchers */}
          <div className={styles.vouchersGroup}>
            <h2 className={styles.groupTitle}>Active Vouchers</h2>
            {redemptions?.redemptions.active.length ? (
              <div className={styles.vouchersList}>
                {redemptions.redemptions.active.map((redemption) => (
                  <div key={redemption.id} className={styles.ticketCard}>
                    <div className={styles.ticketLeft}>
                      <div className={styles.ticketIcon}>
                        {getItemIcon(redemption.item.itemType)}
                      </div>
                    </div>

                    <div className={styles.ticketDashedLine}></div>

                    <div className={styles.ticketRight}>
                      <div className={styles.ticketContent}>
                        <h4 className={styles.voucherName}>
                          {redemption.item.name}
                        </h4>
                        {redemption.voucherValue && (
                          <span className={styles.voucherValue}>
                            ₹{redemption.voucherValue} OFF
                          </span>
                        )}
                        {redemption.expiresAt && (
                          <span className={styles.voucherExpiry}>
                            Expires: {formatDate(redemption.expiresAt)}
                          </span>
                        )}
                      </div>

                      {redemption.voucherCode && (
                        <div className={styles.voucherCodeBox}>
                          <span className={styles.codeValue}>
                            {redemption.voucherCode}
                          </span>
                          <button
                            className={styles.copyButton}
                            onClick={() =>
                              copyVoucherCode(redemption.voucherCode!)
                            }
                          >
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <rect
                                x="9"
                                y="9"
                                width="13"
                                height="13"
                                rx="2"
                                ry="2"
                              ></rect>
                              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                            </svg>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.emptyVouchers}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={styles.emptyIcon}
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                <p>No active vouchers</p>
              </div>
            )}
          </div>

          {/* Used Vouchers */}
          <div className={styles.vouchersGroup}>
            <h2 className={styles.groupTitle}>History</h2>
            {redemptions?.redemptions.used.length ? (
              <div className={styles.vouchersList}>
                {redemptions.redemptions.used.map((redemption) => (
                  <div
                    key={redemption.id}
                    className={`${styles.ticketCard} ${styles.used}`}
                  >
                    <div className={styles.ticketLeft}>
                      <div className={styles.ticketIcon}>
                        {getItemIcon(redemption.item.itemType)}
                      </div>
                    </div>
                    <div className={styles.ticketDashedLine}></div>
                    <div className={styles.ticketRight}>
                      <div className={styles.ticketContent}>
                        <h4 className={styles.voucherName}>
                          {redemption.item.name}
                        </h4>
                        <span className={styles.usedBadge}>Redeemed</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.emptyVouchers}>
                <p>No used vouchers</p>
              </div>
            )}
          </div>

          {/* Stats */}
          {redemptions?.stats && (
            <div className={styles.statsCard}>
              <div className={styles.statsGrid}>
                <div className={styles.statItem}>
                  <div className={styles.statIconWrapper}>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </div>
                  <div className={styles.statInfo}>
                    <span className={styles.statValue}>
                      {redemptions.stats.totalRedeemed}
                    </span>
                    <span className={styles.statLabel}>Redeemed</span>
                  </div>
                </div>
                <div className={styles.statItem}>
                  <div className={styles.statIconWrapper}>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="10"></circle>
                      <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"></path>
                      <path d="M12 18V6"></path>
                    </svg>
                  </div>
                  <div className={styles.statInfo}>
                    <span className={styles.statValue}>
                      {redemptions.stats.totalPointsSpent.toLocaleString()}
                    </span>
                    <span className={styles.statLabel}>Points Spent</span>
                  </div>
                </div>
                <div className={styles.statItem}>
                  <div className={styles.statIconWrapper}>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect
                        x="3"
                        y="4"
                        width="18"
                        height="18"
                        rx="2"
                        ry="2"
                      ></rect>
                      <line x1="16" y1="2" x2="16" y2="6"></line>
                      <line x1="8" y1="2" x2="8" y2="6"></line>
                      <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                  </div>
                  <div className={styles.statInfo}>
                    <span className={styles.statValue}>
                      {redemptions.stats.activeVouchers}
                    </span>
                    <span className={styles.statLabel}>Active</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
