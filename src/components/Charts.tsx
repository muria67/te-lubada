"use client";
import { Area, AreaChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
const COLORS: Record<string, string> = { AVAILABLE: "#16a34a", OCCUPIED: "#0B1F3A", RESERVED: "#C9A24B", CLEANING: "#f59e0b", MAINTENANCE: "#dc2626" };
export function RevenueChart({ data }: { data: { day: string; total: number }[] }) {
  return (
    <div className="h-64"><ResponsiveContainer>
      <AreaChart data={data}>
        <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#C9A24B" stopOpacity={0.6} /><stop offset="95%" stopColor="#C9A24B" stopOpacity={0} /></linearGradient></defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="day" fontSize={11} /><YAxis fontSize={11} tickFormatter={(v) => (v / 1000) + "rb"} />
        <Tooltip formatter={(v) => "Rp " + Number(v).toLocaleString("id-ID")} />
        <Area type="monotone" dataKey="total" stroke="#B08A35" strokeWidth={2} fill="url(#g)" animationDuration={800} />
      </AreaChart>
    </ResponsiveContainer></div>
  );
}
export function RoomPie({ data }: { data: { name: string; value: number }[] }) {
  return (
    <div className="h-64"><ResponsiveContainer>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={2} animationDuration={800}>
          {data.map((d) => <Cell key={d.name} fill={COLORS[d.name] ?? "#94a3b8"} />)}
        </Pie>
        <Tooltip /><Legend />
      </PieChart>
    </ResponsiveContainer></div>
  );
}
