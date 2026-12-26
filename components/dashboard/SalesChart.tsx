"use client";

import { useState, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { cn } from "@/lib/utils";
import type { Appointment } from "@/lib/types";
import { TABS, aggregate, type Tab } from "@/lib/sales-chart";

const COLORS = {
  text: "#6A645B",
  grid: "#E2CFB2",
  lineMain: "#CA3A3A",
  lineSub: "#A7987C",
};

// ── Component ───────────────────────────────────────────────────────
export function SalesChart({ data }: { data: Appointment[] }) {
  const [activeTab, setActiveTab] = useState<Tab>("Tháng");

  const chartData = useMemo(
    () => aggregate(data, activeTab),
    [data, activeTab],
  );

  const legendLabels: Record<Tab, [string, string]> = {
    Năm: ["Năm nay", "Năm ngoái"],
    Tháng: ["Tháng này", "Tháng trước"],
    Ngày: ["Hôm nay", "Hôm qua"],
  };
  const [labelThis, labelLast] = legendLabels[activeTab];

  const xAxisInterval =
    activeTab === "Ngày" ? 3 : activeTab === "Tháng" ? 4 : 0;

  return (
    <div className='flex flex-col h-full'>
      {/* ── Top bar ── */}
      <div className='flex flex-wrap items-center justify-between gap-3 mb-5 shrink-0'>
        {/* Tabs */}
        <div className='flex items-center gap-1'>
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs transition-colors",
                activeTab === tab
                  ? "bg-ink font-bold text-paper"
                  : "text-sub hover:text-ink",
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Legend */}
        <div className='flex items-center gap-3 text-xs text-sub'>
          <span className='flex items-center gap-1.5'>
            <span className='h-2 w-2 bg-shu' />
            {labelThis}
          </span>
          <span className='flex items-center gap-1.5'>
            <span className='h-2 w-2 bg-[#A7987C]' />
            {labelLast}
          </span>
        </div>
      </div>

      {/* ── Chart ── */}
      <div className='flex-1 min-h-[200px]'>
        <ResponsiveContainer width='100%' height='100%'>
          <LineChart
            data={chartData}
            margin={{ top: 4, right: 20, left: -20, bottom: 0 }}
          >
            <CartesianGrid stroke={COLORS.grid} vertical={false} />

            <XAxis
              dataKey='label'
              tick={{ fill: COLORS.text, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              dy={6}
              interval={xAxisInterval}
            />

            <YAxis
              tick={{ fill: COLORS.text, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
              tickFormatter={(v) =>
                v >= 1000 ? `${(v / 1000).toFixed(0)}K` : String(v)
              }
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#FFF9F0",
                border: "1px solid #E2CFB2",
                borderRadius: 3,
                fontSize: 12,
                boxShadow: "none",
              }}
              labelStyle={{
                fontWeight: 600,
                color: "rgba(0,0,0,0.85)",
                marginBottom: 4,
              }}
              itemStyle={{ color: "rgba(0,0,0,0.55)" }}
              formatter={(v: number, name: string) => [
                `${v} lịch`,
                name === "thisYear" ? labelThis : labelLast,
              ]}
              cursor={{
                stroke: "rgba(0,0,0,0.06)",
                strokeWidth: 1,
                strokeDasharray: "4 4",
              }}
            />

            <Line
              type='monotone'
              dataKey='thisYear'
              stroke={COLORS.lineMain}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: COLORS.lineMain, strokeWidth: 0 }}
              name='thisYear'
              isAnimationActive={false}
            />
            <Line
              type='monotone'
              dataKey='lastYear'
              stroke={COLORS.lineSub}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: COLORS.lineSub, strokeWidth: 0 }}
              name='lastYear'
              strokeDasharray='4 4'
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
