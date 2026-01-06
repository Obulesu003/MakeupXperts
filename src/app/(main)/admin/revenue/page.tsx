"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import styles from "./page.module.css";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8"];

export default function RevenueReportPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState("30"); // days

  const fetchData = async () => {
    setLoading(true);
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - parseInt(range));

      const res = await fetch(
        `/api/admin/revenue?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`,
      );
      if (res.ok) setData(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [range, fetchData]);

  const handleExport = () => {
    window.open(`/api/admin/revenue?format=csv&period=${range}`, "_blank");
  };

  if (loading)
    return (
      <div
        className={styles.container}
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        Loading Analytics...
      </div>
    );
  if (!data) return <div className={styles.container}>Failed to load data</div>;

  const { summary, trendData, serviceMix, artistMatrix } = data;

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Financial Command Center</h1>
          <p className={styles.subtitle}>
            Executive overview of platform revenue and performance
          </p>
        </div>
        <div style={{ display: "flex", gap: "1rem" }}>
          <button onClick={handleExport} className={styles.exportBtn}>
            📥 Export P&L
          </button>
          <Link href="/admin" className={styles.backBtn}>
            Exit
          </Link>
        </div>
      </div>

      {/* Date Filter */}
      <div className={styles.filters}>
        <span style={{ color: "#aaa", marginRight: "1rem" }}>Time Range:</span>
        {["7", "30", "90", "365"].map((d) => (
          <button
            key={d}
            className={`${styles.filterBtn} ${range === d ? styles.active : ""}`}
            onClick={() => setRange(d)}
          >
            Last {d} Days
          </button>
        ))}
      </div>

      {/* Hero Stats */}
      <div className={styles.summaryGrid}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Total Revenue</div>
          <div className={styles.statValue} style={{ color: "#22c55e" }}>
            ₹{summary.totalRevenue.toLocaleString()}
          </div>
          <div className={styles.statSub}>
            {summary.totalBookings} confirmed bookings
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Net Commission</div>
          <div className={styles.statValue}>
            ₹{summary.totalCommission.toLocaleString()}
          </div>
          <div className={styles.statSub}>Platform Earnings</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Projected (30 Days)</div>
          <div className={styles.statValue} style={{ color: "#fbbf24" }}>
            ₹{summary.projectedRevenue.toLocaleString()}
          </div>
          <div className={styles.statSub}>Based on pending bookings</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Revenue Lost</div>
          <div className={styles.statValue} style={{ color: "#ef4444" }}>
            ₹{summary.lostRevenue.toLocaleString()}
          </div>
          <div className={styles.statSub}>Cancellations & Refunds</div>
        </div>
      </div>

      {/* Charts Section */}
      <div className={styles.sectionGrid}>
        {/* Revenue Trend */}
        <div className={styles.chartContainer}>
          <div className={styles.chartTitle}>📈 Revenue Trend</div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis
                dataKey="date"
                stroke="#666"
                fontSize={12}
                tickFormatter={(str) => str.slice(5)}
              />
              <YAxis stroke="#666" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1f1f1f",
                  border: "none",
                  borderRadius: "8px",
                }}
                itemStyle={{ color: "#fff" }}
                formatter={(value: any) => [
                  `₹${(value || 0).toLocaleString()}`,
                  "Revenue",
                ]}
              />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#fbbf24"
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 8 }}
              />
              <Line
                type="monotone"
                dataKey="commission"
                stroke="#22c55e"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Service Mix */}
        <div className={styles.chartContainer}>
          <div className={styles.chartTitle}>🥧 Service Mix</div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={serviceMix}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {serviceMix.map((entry: any, index: number) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1f1f1f",
                  border: "none",
                  borderRadius: "8px",
                }}
                formatter={(value: any) => `₹${(value || 0).toLocaleString()}`}
              />
              <Legend verticalAlign="bottom" height={36} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Performers Table */}
      <div className={styles.chartContainer} style={{ minHeight: "auto" }}>
        <div className={styles.chartTitle}>
          🏆 Top Performing Artists (Revenue vs Volume)
        </div>
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Artist Name</th>
                <th>Bookings</th>
                <th>Total Revenue</th>
                <th>Performance</th>
              </tr>
            </thead>
            <tbody>
              {artistMatrix.map((artist: any, i: number) => (
                <tr key={i}>
                  <td>#{i + 1}</td>
                  <td style={{ fontWeight: 600 }}>{artist.name}</td>
                  <td>{artist.count}</td>
                  <td style={{ color: "#22c55e", fontWeight: 700 }}>
                    ₹{artist.revenue.toLocaleString()}
                  </td>
                  <td>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <span style={{ fontSize: "0.8rem", color: "#fbbf24" }}>
                        ★ {artist.rating.toFixed(1)}
                      </span>
                      <div
                        style={{
                          width: "80px",
                          height: "6px",
                          background: "#333",
                          borderRadius: "3px",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            width: `${(artist.revenue / (artistMatrix[0]?.revenue || 1)) * 100}%`,
                            height: "100%",
                            background: "#22c55e",
                          }}
                        ></div>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
