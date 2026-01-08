"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";

interface ChartDataPoint {
  name: string;
  revenue: number;
}

interface RevenueChartProps {
  data: ChartDataPoint[];
}

export default function RevenueChart({ data }: RevenueChartProps) {
  // Mock data if real data is empty (for visualization during dev)
  const chartData =
    data && data.length > 0
      ? data
      : [
          { name: "Jan", revenue: 4000 },
          { name: "Feb", revenue: 3000 },
          { name: "Mar", revenue: 2000 },
          { name: "Apr", revenue: 2780 },
          { name: "May", revenue: 1890 },
          { name: "Jun", revenue: 2390 },
          { name: "Jul", revenue: 3490 },
        ];

  return (
    <div style={{ width: "100%", height: 300 }}>
      <ResponsiveContainer width="100%" height="100%" minWidth={100} minHeight={100}>
        <AreaChart
          data={chartData}
          margin={{
            top: 10,
            right: 30,
            left: 0,
            bottom: 0,
          }}
        >
          <defs>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#C9A962" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#C9A962" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" opacity={0.1} stroke="#ffffff" />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#9ca3af", fontSize: 12 }}
            dy={10}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#9ca3af", fontSize: 12 }}
            tickFormatter={(value) => `₹${value}`}
          />
          <Tooltip
            contentStyle={{
              borderRadius: "8px",
              border: "1px solid rgba(255,255,255,0.1)",
              background: "var(--color-black-light)",
              color: "white",
              boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.5)",
            }}
            itemStyle={{ color: "#C9A962" }}
            formatter={(value: any) => [
              `₹${value.toLocaleString()}`,
              "Revenue",
            ]}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#C9A962"
            fillOpacity={1}
            fill="url(#colorRevenue)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
