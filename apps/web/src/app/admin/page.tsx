"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/card";
import { funnel, kpis, weeklyTrend } from "@/lib/mock-data";

export default function AdminAnalytics() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <p className="mb-1 text-[0.7rem] uppercase tracking-wide text-muted">
        Admin / Ops
      </p>
      <h1 className="mb-6 font-[family-name:var(--font-display)] text-2xl font-semibold">
        Platform success metrics
      </h1>

      <div className="mb-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label}>
            <div className="mb-1.5 text-[0.75rem] text-muted">{k.label}</div>
            <div className="font-[family-name:var(--font-display)] text-[1.7rem] font-semibold">
              {k.value}
              <span className="text-base font-normal text-muted"> {k.unit}</span>
            </div>
            <div
              className={
                "mt-1 text-[0.75rem] " +
                (k.trend === "up" ? "text-verified-text" : "text-crit-text")
              }
            >
              {k.delta}
            </div>
            <Sparkline points={k.spark} />
          </Card>
        ))}
      </div>

      <Card className="mb-4">
        <div className="mb-1 flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="text-[0.9rem] font-semibold">
              AI acceptance vs. on-time delivery — last 8 weeks
            </div>
            <div className="text-[0.75rem] text-muted">
              Both measured as % of total bookings that week
            </div>
          </div>
          <div className="flex gap-4 text-[0.75rem] text-ink-2">
            <span className="flex items-center gap-1.5">
              <i className="inline-block h-2.5 w-2.5 rounded-sm bg-series-blue" />
              AI suggestion accepted
            </span>
            <span className="flex items-center gap-1.5">
              <i className="inline-block h-2.5 w-2.5 rounded-sm bg-series-orange" />
              Delivered at/before arrival
            </span>
          </div>
        </div>
        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weeklyTrend} margin={{ top: 16, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid
                stroke="var(--hairline)"
                strokeDasharray="2 3"
                vertical={false}
              />
              <XAxis
                dataKey="week"
                tickLine={false}
                axisLine={{ stroke: "var(--hairline)" }}
                tick={{ fill: "var(--muted)", fontSize: 11 }}
              />
              <YAxis
                domain={[60, 100]}
                tickFormatter={(v) => `${v}%`}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--muted)", fontSize: 11 }}
                width={44}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--surface-2)",
                  border: "1px solid var(--hairline)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
                labelStyle={{ color: "var(--ink)", fontWeight: 600 }}
              />
              <Line
                type="monotone"
                dataKey="accepted"
                name="AI suggestion accepted"
                stroke="var(--series-blue)"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="onTime"
                name="Delivered at/before arrival"
                stroke="var(--series-orange)"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <div className="mb-3">
          <div className="text-[0.9rem] font-semibold">
            Contact → confirmed appointment funnel
          </div>
          <div className="text-[0.75rem] text-muted">
            This week, count remaining at each stage
          </div>
        </div>
        {funnel.map((f, i) => (
          <div key={f.label} className="mb-2.5 flex items-center gap-3">
            <div className="w-[150px] flex-none text-[0.75rem] text-ink-2">
              {f.label}
            </div>
            <div className="h-[22px] flex-1 rounded bg-surface-tint">
              <div
                className="h-full rounded"
                style={{
                  width: `${f.pct}%`,
                  background: `oklch(${0.42 + i * 0.06} 0.13 255)`,
                }}
              />
            </div>
            <div className="w-[70px] flex-none text-right font-[family-name:var(--font-mono)] text-[0.7rem] text-ink-2">
              {f.value.toLocaleString()}
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

function Sparkline({ points }: { points: number[] }) {
  const w = 100;
  const h = 28;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const step = w / (points.length - 1);
  const path = points
    .map((p, i) => {
      const x = i * step;
      const y = h - ((p - min) / range) * h;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg
      className="mt-2"
      width="100%"
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
    >
      <path
        d={path}
        fill="none"
        stroke="var(--series-blue)"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
