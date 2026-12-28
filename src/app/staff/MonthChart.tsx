"use client"

import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, type BarShapeProps } from "recharts"

type Month = { month: string; n: number }

const NOW = 4 // the query returns four past months, this one, and the next

/** A bar that fades out below a solid top edge. */
function FadingBar({ x, y, width, height, index }: BarShapeProps) {
  const now = index === NOW
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} fill={now ? "url(#bar-now)" : "url(#bar)"} />
      <rect x={x} y={y} width={width} height={3} fill={now ? "#C8184F" : "#fff"} />
    </g>
  )
}

export default function MonthChart({ data }: { data: Month[] }) {
  return (
    <div className="mt-2 h-48 min-h-0 xl:h-auto xl:flex-1">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 22, right: 0, bottom: 0, left: 0 }} barCategoryGap={0} accessibilityLayer>
          <defs>
            <linearGradient id="bar-now" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#C8184F" stopOpacity=".38" />
              <stop offset="1" stopColor="#C8184F" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="bar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity=".85" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <XAxis dataKey="month" axisLine={{ stroke: "#fff" }} tickLine={false} tick={{ fill: "#241D18", fontSize: 12 }} interval={0} />
          <Tooltip cursor={{ fill: "rgba(255,255,255,.35)" }} contentStyle={{ border: 0, borderRadius: 12, background: "#17120F", color: "#F7F2EA", fontSize: 12 }} itemStyle={{ color: "#F7F2EA" }} />
          <Bar dataKey="n" name="Shoots" shape={FadingBar} minPointSize={3} isAnimationActive="auto" animationDuration={700}>
            <LabelList dataKey="n" position="top" fill="#17120F" fontSize={14} fontWeight={500} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
