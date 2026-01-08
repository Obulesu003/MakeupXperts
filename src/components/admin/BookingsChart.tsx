"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface BookingsChartProps {
  data: any[];
}

export default function BookingsChart({ data }: BookingsChartProps) {
  // Mock data if real data is empty
  const chartData =
    data && data.length > 0
      ? data
      : [
          { name: "Completed", value: 45, color: "#10b981" }, // green
          { name: "Pending", value: 20, color: "#f59e0b" }, // amber
          { name: "Cancelled", value: 5, color: "#ef4444" }, // red
        ];

  return (
    <div style={{ width: "100%", height: 300 }}>
      <ResponsiveContainer width="100%" height="100%" minWidth={100} minHeight={100}>
        <BarChart
          data={chartData}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" opacity={0.1} stroke="#ffffff" />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#9ca3af", fontSize: 12 }}
            dy={10}
          />
          <YAxis hide />
          <Tooltip
            cursor={{ fill: "rgba(255,255,255,0.05)" }}
            contentStyle={{
              borderRadius: "8px",
              border: "1px solid rgba(255,255,255,0.1)",
              background: "var(--color-black-light)",
              color: "white",
              boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.5)",
            }}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={60}>
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color || "#C9A962"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
