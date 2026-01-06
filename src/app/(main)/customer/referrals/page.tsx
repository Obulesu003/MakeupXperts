"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

interface ReferralData {
  referralCode: string;
  referralCount: number;
  totalPointsEarned: number;
  referredUsers: {
    name: string;
    joinedAt: string;
  }[];
}

export default function ReferralsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<ReferralData | null>(null);
  const [loading, setLoading] = useState(true);
  const [applyCode, setApplyCode] = useState("");
  const [applying, setApplying] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    fetchReferrals();
  }, []);

  const fetchReferrals = async () => {
    try {
      const res = await fetch("/api/customer/referrals");
      const result = await res.json();
      if (result.success) {
        setData(result);
      }
    } catch (error) {
      console.error("Error fetching referrals:", error);
    } finally {
      setLoading(false);
    }
  };

  const copyCode = () => {
    if (data?.referralCode) {
      navigator.clipboard.writeText(data.referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shareCode = () => {
    if (data?.referralCode) {
      const text = `Join Makeup Xpert and get bonus points! Use my referral code: ${data.referralCode}`;
      if (navigator.share) {
        navigator.share({ text });
      } else {
        copyCode();
      }
    }
  };

  const applyReferralCode = async () => {
    if (!applyCode.trim()) return;

    setApplying(true);
    try {
      const res = await fetch("/api/customer/referrals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ referralCode: applyCode }),
      });
      const result = await res.json();
      if (result.success) {
        alert(result.message || "Referral code applied successfully!");
        setApplyCode("");
        fetchReferrals();
      } else {
        alert(result.error || "Failed to apply referral code");
      }
    } catch (error) {
      console.error("Error applying referral code:", error);
      alert("Error applying referral code");
    } finally {
      setApplying(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (status === "loading" || loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.headerTitleRow}>
            <div className={styles.headerIcon}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 12 20 22 4 22 4 12"></polyline>
                <rect x="2" y="7" width="20" height="5"></rect>
                <line x1="12" y1="22" x2="12" y2="7"></line>
                <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"></path>
                <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"></path>
              </svg>
            </div>
            <div>
              <h1 className={styles.title}>Refer & Earn</h1>
              <p className={styles.subtitle}>
                Share the love and earn rewards together!
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.mainGrid}>
        <div className={styles.leftColumn}>
          {/* Your Referral Code */}
          <div className={styles.codeCard}>
            <div className={styles.cardGlow}></div>
            <h2 className={styles.cardTitle}>Your Referral Code</h2>
            <p className={styles.cardDesc}>Share this code with your friends</p>

            <div className={styles.codeBoxContainer}>
              <div className={styles.codeBox}>
                <span className={styles.code}>
                  {data?.referralCode || "..."}
                </span>
              </div>
            </div>

            <div className={styles.actionButtons}>
              <button className={styles.copyBtn} onClick={copyCode}>
                {copied ? (
                  <>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Copied!
                  </>
                ) : (
                  <>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                    Copy Code
                  </>
                )}
              </button>
              <button className={styles.shareBtn} onClick={shareCode}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
                Share
              </button>
            </div>
          </div>

          {/* Apply Code Section */}
          <div className={styles.applySection}>
            <div className={styles.sectionHeader}>
              <h2>Have a Code?</h2>
            </div>
            <div className={styles.applyForm}>
              <div className={styles.inputWrapper}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={styles.inputIcon}
                >
                  <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"></path>
                  <line x1="16" y1="8" x2="2" y2="22"></line>
                  <line x1="17.5" y1="15" x2="9" y2="15"></line>
                </svg>
                <input
                  type="text"
                  value={applyCode}
                  onChange={(e) => setApplyCode(e.target.value.toUpperCase())}
                  placeholder="Enter friend's code"
                  className={styles.applyInput}
                />
              </div>
              <button
                className={styles.applyBtn}
                onClick={applyReferralCode}
                disabled={applying || !applyCode.trim()}
              >
                {applying ? "Applying..." : "Redeem"}
              </button>
            </div>
          </div>
          {/* Stats */}
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div className={styles.statIconWrapper}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <div className={styles.statContent}>
                <span className={styles.statValue}>
                  {data?.referralCount || 0}
                </span>
                <span className={styles.statLabel}>Friends Referred</span>
              </div>
            </div>
            <div className={styles.statCard}>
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
                  <line x1="12" y1="8" x2="12" y2="16"></line>
                  <line x1="8" y1="12" x2="16" y2="12"></line>
                </svg>
              </div>
              <div className={styles.statContent}>
                <span className={styles.statValue}>
                  {data?.totalPointsEarned || 0}
                </span>
                <span className={styles.statLabel}>Points Earned</span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.rightColumn}>
          {/* How It Works */}
          <div className={styles.howItWorks}>
            <h2>How It Works</h2>
            <div className={styles.steps}>
              <div className={styles.step}>
                <div className={styles.stepIcon}>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="12" r="3" />
                    <circle cx="18" cy="19" r="3" />
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                  </svg>
                </div>
                <div className={styles.stepContent}>
                  <h3>Share Your Code</h3>
                  <p>Share your unique referral code with friends</p>
                </div>
              </div>
              <div className={styles.connector}></div>
              <div className={styles.step}>
                <div className={styles.stepIcon}>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="8.5" cy="7" r="4" />
                    <line x1="20" y1="8" x2="20" y2="14" />
                    <line x1="23" y1="11" x2="17" y2="11" />
                  </svg>
                </div>
                <div className={styles.stepContent}>
                  <h3>Friend Signs Up</h3>
                  <p>They create an account using your code</p>
                </div>
              </div>
              <div className={styles.connector}></div>
              <div className={styles.step}>
                <div className={styles.stepIcon}>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="8" cy="21" r="1" />
                    <circle cx="19" cy="21" r="1" />
                    <path d="M5.67 6H23l-3.68 12h-13z" />
                    <path d="M2.38 2.38L4.01 4.13" />
                    <path d="M2 2l20 20" />
                  </svg>
                  {/* Wait, cart icon is wrong, using coins */}
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ position: "absolute", background: "#0a0a0f" }}
                  >
                    <circle cx="12" cy="12" r="10"></circle>
                    <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"></path>
                    <path d="M12 18V6"></path>
                  </svg>
                </div>
                <div className={styles.stepContent}>
                  <h3>Both Earn Points</h3>
                  <p>You both get bonus loyalty points!</p>
                </div>
              </div>
            </div>
          </div>

          {/* Rewards Table */}
          <div className={styles.rewardsSection}>
            <h2>Rewards by Tier</h2>
            <div className={styles.rewardsList}>
              <div className={styles.rewardCard}>
                <div className={`${styles.tierBadge} ${styles.bronze}`}>🥉</div>
                <div className={styles.rewardInfo}>
                  <span className={styles.tierName}>Bronze</span>
                  <span className={styles.tierDesc}>Entry Level</span>
                </div>
                <span className={styles.rewardAmount}>50 pts</span>
              </div>
              <div className={styles.rewardCard}>
                <div className={`${styles.tierBadge} ${styles.silver}`}>🥈</div>
                <div className={styles.rewardInfo}>
                  <span className={styles.tierName}>Silver</span>
                  <span className={styles.tierDesc}>Advanced</span>
                </div>
                <span className={styles.rewardAmount}>75 pts</span>
              </div>
              <div className={styles.rewardCard}>
                <div className={`${styles.tierBadge} ${styles.gold}`}>🥇</div>
                <div className={styles.rewardInfo}>
                  <span className={styles.tierName}>Gold</span>
                  <span className={styles.tierDesc}>Premium</span>
                </div>
                <span className={styles.rewardAmount}>100 pts</span>
              </div>
              <div className={styles.rewardCard}>
                <div className={`${styles.tierBadge} ${styles.platinum}`}>
                  💎
                </div>
                <div className={styles.rewardInfo}>
                  <span className={styles.tierName}>Platinum</span>
                  <span className={styles.tierDesc}>Elite</span>
                </div>
                <span className={styles.rewardAmount}>150 pts</span>
              </div>
              <div className={styles.rewardCard}>
                <div className={`${styles.tierBadge} ${styles.vip}`}>👑</div>
                <div className={styles.rewardInfo}>
                  <span className={styles.tierName}>VIP</span>
                  <span className={styles.tierDesc}>Exclusive</span>
                </div>
                <span className={styles.rewardAmount}>200 pts</span>
              </div>
            </div>
          </div>

          {/* Referred Friends */}
          {data?.referredUsers && data.referredUsers.length > 0 && (
            <div className={styles.friendsSection}>
              <h2>Recent Referrals</h2>
              <div className={styles.friendsList}>
                {data.referredUsers.map((friend, index) => (
                  <div key={index} className={styles.friendItem}>
                    <div className={styles.friendAvatar}>
                      {friend.name.charAt(0)}
                    </div>
                    <div className={styles.friendInfo}>
                      <span className={styles.friendName}>{friend.name}</span>
                      <span className={styles.friendDate}>
                        Joined {formatDate(friend.joinedAt)}
                      </span>
                    </div>
                    <div className={styles.friendStatus}>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
