"use client";

import { Moon, SmilePlus, Wind, Zap } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EmptyState } from "@/components/mentalwellbeing/EmptyState";
import type { TrendPoint } from "@/types/mentalWellbeing";

interface WellbeingChartsProps {
  trendSeries: TrendPoint[];
  range: "7d" | "30d" | "custom";
}

export function WellbeingCharts({ trendSeries, range }: WellbeingChartsProps) {
  const formatted = trendSeries.map((pt) => ({
    ...pt,
    axisLabel: range === "7d" ? pt.label : pt.dateKey.slice(5),
  }));

  const moodEnergyPoints = formatted.filter(
    (pt) => pt.moodScore !== undefined || pt.energyScore !== undefined
  );
  const stressPoints = formatted.filter((pt) => pt.stressScore !== undefined);
  const sleepPoints = formatted.filter(
    (pt) => pt.sleepHours !== undefined || pt.sleepQuality !== undefined
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Mood & Energy Trends */}
      <section className="rounded-[1.75rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-6 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#3E2245] flex items-center gap-2">
              <SmilePlus className="h-4.5 w-4.5 text-[#9E65B2]" />
              Mood &amp; Energy Trends
            </h3>
            <p className="text-xs text-[#7E6484]">
              Daily mood (1–5) &amp; energy (1–5) from HERMind check-ins
            </p>
          </div>
          <Zap className="h-4 w-4 text-[#5C8F70]" aria-hidden="true" />
        </div>

        {moodEnergyPoints.length === 0 ? (
          <EmptyState
            icon={<SmilePlus className="h-5 w-5" />}
            title="Insufficient mood & energy data"
            description="Log HERMind check-ins in this date range to see your real mood and energy curves."
            actionLabel="Log Mood Check-In"
            actionHref="/mentalwellbeing/check-in"
          />
        ) : (
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={moodEnergyPoints}
                margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="wiMoodFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B876C8" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#B876C8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1E1EC" />
                <XAxis
                  dataKey="axisLabel"
                  tick={{ fontSize: 11, fill: "#7C6082" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[1, 5]}
                  ticks={[1, 2, 3, 4, 5]}
                  tick={{ fontSize: 11, fill: "#7C6082" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #EBD5E3",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="moodScore"
                  name="Mood"
                  stroke="#9C5AB2"
                  strokeWidth={2.5}
                  fill="url(#wiMoodFill)"
                  connectNulls
                />
                <Area
                  type="monotone"
                  dataKey="energyScore"
                  name="Energy"
                  stroke="#5C8F70"
                  strokeWidth={2}
                  fillOpacity={0}
                  connectNulls
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Stress Trend */}
      <section className="rounded-[1.75rem] border border-[#EFD6E3] bg-white/95 p-5 sm:p-6 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-3">
        <div>
          <h3 className="font-display text-lg font-semibold text-[#3E2245] flex items-center gap-2">
            <Wind className="h-4.5 w-4.5 text-[#C45D8B]" />
            Stress Trend
          </h3>
          <p className="text-xs text-[#7E6484]">
            Subjective daily stress ratings logged in this period
          </p>
        </div>

        {stressPoints.length === 0 ? (
          <EmptyState
            icon={<Wind className="h-5 w-5" />}
            title="No stress reflections in this range"
            description="Record daily stress levels in the Stress Monitor or HERMind check-in."
            actionLabel="Open Stress Monitor"
            actionHref="/mentalwellbeing/stress"
          />
        ) : (
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={stressPoints}
                margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#F1E1EC" />
                <XAxis
                  dataKey="axisLabel"
                  tick={{ fontSize: 11, fill: "#7C6082" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[1, 5]}
                  ticks={[1, 2, 3, 4, 5]}
                  tick={{ fontSize: 11, fill: "#7C6082" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #EBD5E3",
                    fontSize: "12px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="stressScore"
                  name="Stress"
                  stroke="#CC668E"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: "#CC668E" }}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Sleep Hours & Quality */}
      <section className="lg:col-span-2 rounded-[1.75rem] border border-[#E7D5EE] bg-white/95 p-5 sm:p-6 shadow-[0_12px_30px_-18px_rgba(75,42,82,0.18)] space-y-3">
        <div>
          <h3 className="font-display text-lg font-semibold text-[#3E2245] flex items-center gap-2">
            <Moon className="h-4.5 w-4.5 text-[#8768AD]" />
            Sleep Duration &amp; Quality Trends
          </h3>
          <p className="text-xs text-[#7E6484]">
            Hours slept alongside self-rated sleep quality (%)
          </p>
        </div>

        {sleepPoints.length === 0 ? (
          <EmptyState
            icon={<Moon className="h-5 w-5" />}
            title="No sleep logs in this range"
            description="Log your bedtime and wake time in the Sleep Tracker to visualise sleep trends."
            actionLabel="Open Sleep Tracker"
            actionHref="/mentalwellbeing/sleep"
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="h-56 w-full">
              <p className="text-xs font-semibold text-[#5E387B] mb-2">
                Sleep Duration (hours)
              </p>
              <ResponsiveContainer width="100%" height="88%">
                <BarChart
                  data={sleepPoints}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1E1EC" />
                  <XAxis
                    dataKey="axisLabel"
                    tick={{ fontSize: 11, fill: "#7C6082" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 12]}
                    tick={{ fontSize: 11, fill: "#7C6082" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #EBD5E3",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="sleepHours"
                    name="Hours"
                    fill="#9572BE"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="h-56 w-full">
              <p className="text-xs font-semibold text-[#A44E79] mb-2">
                Sleep Quality (%)
              </p>
              <ResponsiveContainer width="100%" height="88%">
                <AreaChart
                  data={sleepPoints}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="wiSleepQ" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#D474A1" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#D474A1" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1E1EC" />
                  <XAxis
                    dataKey="axisLabel"
                    tick={{ fontSize: 11, fill: "#7C6082" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: "#7C6082" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #EBD5E3",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="sleepQuality"
                    name="Quality %"
                    stroke="#C76192"
                    strokeWidth={2.5}
                    fill="url(#wiSleepQ)"
                    connectNulls
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
