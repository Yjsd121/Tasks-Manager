import type { BarTotal, ListBar } from "@/type";
import { useTheme } from "@/context/ThemeContext";
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const DEFAULT_COLORS = [
  "#6366f1",
  "#f59e0b",
  "#10b981",
  "#8b5cf6",
  "#ef4444",
  "#06b6d4",
];

const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  "in process": "#8b5cf6",
  completed: "#10b981",
  cancelled: "#ef4444",
  low: "#10b981",
  medium: "#f59e0b",
  high: "#ef4444",
};

function getKeys(data: BarTotal[]): {
  labelKey: keyof BarTotal;
  valueKey: keyof BarTotal;
} {
  const keys = Object.keys(data[0]) as (keyof BarTotal)[];

  return {
    labelKey: keys.find((key) => key !== "Total")!,
    valueKey: "Total",
  };
}

interface Pops {
  data: ListBar;
}

export const MyChart: React.FC<Pops> = ({ data }) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  if (!data || data.length === 0) {
    return <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>No data available.</p>;
  }

  const { labelKey, valueKey } = getKeys(data);

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart
        data={data}
        margin={{
          top: 16,
          right: 16,
          left: 0,
          bottom: 4,
        }}
      >
        <CartesianGrid
          stroke={isDark ? "#1f2937" : "#e2e8f0"}
          strokeDasharray="3 3"
          vertical={false}
        />
        <XAxis
          dataKey={labelKey}
          tick={{ fill: isDark ? "#94a3b8" : "#475569", fontSize: 12 }}
          axisLine={{ stroke: isDark ? "#1f2937" : "#e2e8f0" }}
          tickLine={false}
        />
        <YAxis
          allowDecimals={false}
          tick={{ fill: isDark ? "#94a3b8" : "#475569", fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          cursor={{ fill: isDark ? "rgba(148, 163, 184, 0.08)" : "rgba(15, 23, 42, 0.04)" }}
          contentStyle={{
            backgroundColor: isDark ? "#111827" : "#ffffff",
            border: `1px solid ${isDark ? "#334155" : "#e2e8f0"}`,
            borderRadius: "10px",
            color: isDark ? "#f1f5f9" : "#0f172a",
            fontSize: "0.85rem",
          }}
        />

        <Bar dataKey={valueKey} radius={[8, 8, 0, 0]} barSize={48}>
          {data.map((entry, index) => {
            const value = String(entry[labelKey]).toLowerCase();

            return (
              <Cell
                key={index}
                fill={
                  STATUS_COLORS[value] ||
                  DEFAULT_COLORS[index % DEFAULT_COLORS.length]
                }
              />
            );
          })}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};
