"use client";

import { useState, useEffect } from "react";
import { Icons } from "@/components/Icons";
import styles from "./ArtistEarnings.module.css";

export default function ArtistEarnings() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState("this_year"); // 'this_year', 'last_month', 'custom'
  // Mock custom dates for now, could be replaced with a date picker library
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");

  // Mock Data
  const mockData = {
    summary: {
      totalEarnings: 84500,
      pendingPayout: 12500,
      availablePayout: 72000,
      completedBookings: 48,
    },
    chartData: [
      { month: "Jan", amount: 15000 },
      { month: "Feb", amount: 18500 },
      { month: "Mar", amount: 12000 },
      { month: "Apr", amount: 22000 },
      { month: "May", amount: 28000 },
      { month: "Jun", amount: 35000 },
    ],
    servicePerformance: [
      { name: "Bridal Makeup", count: 18, amount: 45000 },
      { name: "Party Glam", count: 15, amount: 22500 },
      { name: "Hairstyling", count: 10, amount: 12000 },
      { name: "Consultation", count: 5, amount: 5000 },
    ],
    transactions: [
      {
        id: 1,
        date: "2025-06-15",
        customer: "Alice Johnson",
        service: "Bridal Makeup",
        earnings: 15000,
        paymentStatus: "PAID",
      },
      {
        id: 2,
        date: "2025-06-14",
        customer: "Sarah Smith",
        service: "Party Glam",
        earnings: 3500,
        paymentStatus: "PAID",
      },
      {
        id: 3,
        date: "2025-06-12",
        customer: "Emma Wilson",
        service: "Hairstyling",
        earnings: 2000,
        paymentStatus: "PENDING",
      },
      {
        id: 4,
        date: "2025-06-10",
        customer: "Olivia Brown",
        service: "Party Glam",
        earnings: 3500,
        paymentStatus: "PAID",
      },
      {
        id: 5,
        date: "2025-06-08",
        customer: "Sophia Davis",
        service: "Bridal Trial",
        earnings: 5000,
        paymentStatus: "PAID",
      },
    ],
  };

  useEffect(() => {
    // Simulate loading delay for realism
    setTimeout(() => setLoading(true), 0);
    const timer = setTimeout(() => {
      setData(mockData);
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, [dateRange, customStart, customEnd]);

  /* 
  // Real API Fetch (Disabled for now)
  const fetchEarnings = async (start?: string, end?: string) => { ... }
  */

  const downloadFile = (content: string, type: string, extension: string) => {
    const blob = new Blob([content], { type });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `earnings-report-${new Date().toISOString().split("T")[0]}.${extension}`;
    a.click();
  };

  const handleExportCSV = () => {
    if (!data?.transactions) return;

    const headers = ["Date", "Customer", "Service", "Amount", "Status"];
    const rows = data.transactions.map((t: any) => [
      new Date(t.date).toLocaleDateString(),
      t.customer,
      t.service,
      t.earnings,
      t.paymentStatus || "COMPLETED",
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row: any[]) => row.join(",")),
    ].join("\n");

    downloadFile(csvContent, "text/csv", "csv");
  };

  const handleExportJSON = () => {
    if (!data) return;
    downloadFile(JSON.stringify(data, null, 2), "application/json", "json");
  };

  if (loading && !data)
    return <div className={styles.loading}>Loading financial data...</div>;

  // Chart Logic
  const chartData: any[] = data?.chartData || [];
  const maxVal = Math.max(...chartData.map((d) => d.amount), 1); // Avoid div by zero

  const points = chartData.map((d, i) => {
    const x = (i / Math.max(chartData.length - 1, 1)) * 100;
    const y = 100 - (d.amount / maxVal) * 80;
    return `${x},${y}`;
  });

  const areaPath =
    chartData.length > 1
      ? `M0,100 L${points.join(" L")} L100,100 Z`
      : `M0,100 L100,100 Z`; // Empty path if no data

  const linePath = chartData.length > 1 ? `M${points.join(" L")}` : "";

  return (
    <div className={styles.container}>
      {/* Header Section */}
      <div className={styles.header} style={{ justifyContent: "flex-end" }}>
        <div className={styles.headerActions}>
          <select
            className={styles.periodSelect}
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
          >
            <option value="this_year">This Year</option>
            <option value="last_month">Last Month</option>
            <option value="custom">Custom Range</option>
          </select>

          {dateRange === "custom" && (
            <div className={styles.dateInputs}>
              <input
                type="date"
                className={styles.dateInput}
                onChange={(e) => setCustomStart(e.target.value)}
                onClick={(e) => e.currentTarget.showPicker()}
              />
              <span className={styles.dateSeparator}>-</span>
              <input
                type="date"
                className={styles.dateInput}
                onChange={(e) => setCustomEnd(e.target.value)}
                onClick={(e) => e.currentTarget.showPicker()}
              />
            </div>
          )}

          <div className={styles.exportActions}>
            <button
              className={styles.downloadBtn}
              onClick={handleExportCSV}
              title="Export as CSV"
            >
              <Icons.Download size={18} />
              <span>CSV</span>
            </button>
            <button
              className={styles.downloadBtnSecondary}
              onClick={handleExportJSON}
              title="Export as JSON"
            >
              <span style={{ fontSize: "10px", fontWeight: "bold" }}>
                {"{ }"}
              </span>
              <span>JSON</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Stats Cards */}
      <div className={styles.statsGrid}>
        <div className={`${styles.card} ${styles.balanceCard}`}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>Total Net Worth</span>
            <div className={styles.iconContainerGold}>
              <Icons.Wallet size={20} />
            </div>
          </div>
          <div className={styles.amountLarge}>
            ₹{data?.summary?.totalEarnings?.toLocaleString() || "0"}
          </div>
          <div className={styles.trendPositive}>
            <Icons.TrendingUp size={16} />
            <span>Lifetime Earnings</span>
          </div>
          <div className={styles.cardGlow} />
        </div>

        <div className={`${styles.card} ${styles.payoutCard}`}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>Pending Clearance</span>
            <div className={styles.iconContainerGreen}>
              <Icons.Clock size={20} />
            </div>
          </div>
          <div className={styles.amountMedium}>
            ₹{data?.summary?.pendingPayout?.toLocaleString() || "0"}
          </div>
          <p className={styles.helperText}>
            Includes completed bookings awaiting payout
          </p>
        </div>
      </div>

      <div className={styles.gridSplit}>
        {/* Revenue Chart */}
        <div className={`${styles.card} ${styles.chartCard}`}>
          <div className={styles.sectionHeader}>
            <h3>Revenue Growth</h3>
          </div>

          <div className={styles.chartContainer}>
            {chartData.length > 0 ? (
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className={styles.chartSvg}
              >
                <defs>
                  <linearGradient
                    id="chartGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="var(--color-gold)"
                      stopOpacity="0.3"
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--color-gold)"
                      stopOpacity="0"
                    />
                  </linearGradient>
                </defs>
                <path d={areaPath} fill="url(#chartGradient)" />
                <path
                  d={linePath}
                  fill="none"
                  stroke="var(--color-gold)"
                  strokeWidth="0.5"
                  vectorEffect="non-scaling-stroke"
                />

                {chartData.map((d, i) => {
                  const x = (i / Math.max(chartData.length - 1, 1)) * 100;
                  const y = 100 - (d.amount / maxVal) * 80;
                  return (
                    <circle
                      key={i}
                      cx={x}
                      cy={y}
                      r="1.5"
                      className={styles.chartPoint}
                    >
                      <title>₹{d.amount}</title>
                    </circle>
                  );
                })}
              </svg>
            ) : (
              <div className={styles.emptyStateGraph}>
                No data for selected period
              </div>
            )}
            <div className={styles.chartLabels}>
              {chartData.map((d, i) => (
                <span key={i}>{d.month}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Top Services */}
        <div className={`${styles.card} ${styles.servicesCard}`}>
          <div className={styles.sectionHeader}>
            <h3>Top Services</h3>
          </div>
          <div className={styles.servicesList}>
            {data?.servicePerformance?.length > 0 ? (
              data.servicePerformance.map((service: any) => (
                <div key={service.name} className={styles.serviceItem}>
                  <div className={styles.serviceInfo}>
                    <span className={styles.serviceName}>{service.name}</span>
                    <span className={styles.serviceCount}>
                      {service.count} bookings
                    </span>
                  </div>
                  <div className={styles.serviceBarBg}>
                    {/* Scale bar relative to top performer */}
                    <div
                      className={styles.serviceBarFill}
                      style={{
                        width: `${(service.amount / (data.servicePerformance[0].amount || 1)) * 100}%`,
                      }}
                    />
                  </div>
                  <span className={styles.serviceAmount}>
                    ₹{service.amount.toLocaleString()}
                  </span>
                </div>
              ))
            ) : (
              <div className={styles.emptyState}>No service data</div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className={`${styles.card} ${styles.transactionsSection}`}>
        <div className={styles.sectionHeader}>
          <h3>Transaction History</h3>
        </div>
        <div className={styles.tableHeaderRow}>
          <span>DATE</span>
          <span>CUSTOMER</span>
          <span>SERVICE</span>
          <span>STATUS</span>
          <span style={{ textAlign: "right" }}>NET AMOUNT</span>
        </div>
        <div className={styles.transactionList}>
          {data?.transactions && data.transactions.length > 0 ? (
            data.transactions.slice(0, 10).map((booking: any) => (
              <div key={booking.id} className={styles.transactionRow}>
                <div className={styles.tDate}>
                  <span className={styles.dateDay}>
                    {new Date(booking.date).getDate()}
                  </span>
                  <span className={styles.dateMonth}>
                    {new Date(booking.date).toLocaleDateString("en-US", {
                      month: "short",
                    })}
                  </span>
                </div>
                <div className={styles.tCustomer}>
                  <div className={styles.tAvatar}>
                    {booking.customer?.charAt(0) || "U"}
                  </div>
                  <span>{booking.customer}</span>
                </div>
                <div className={styles.tService}>{booking.service}</div>
                <div className={styles.tStatus}>
                  <span
                    className={
                      booking.paymentStatus === "PAID"
                        ? styles.badgePaid
                        : styles.badgePending
                    }
                  >
                    {booking.paymentStatus || "COMPLETED"}
                  </span>
                </div>
                <div className={styles.tAmount}>
                  +₹{booking.earnings?.toLocaleString()}
                </div>
              </div>
            ))
          ) : (
            <div className={styles.emptyState}>No transactions found</div>
          )}
        </div>
      </div>
    </div>
  );
}
