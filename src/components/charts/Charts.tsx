import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { TelemetryPoint } from '../../data/sampleData.ts'

const tooltipStyle = {
  borderRadius: 12,
  border: '1px solid #e3ebf4',
  boxShadow: '0 8px 24px rgba(16,36,69,0.08)',
  fontSize: 12,
}

const tick = { fill: '#5d6e86', fontSize: 11 }

type RequestPoint = { label: string; requests: number }
type OutcomePoint = { day: string; completed: number; failed: number }
type LanguagePoint = { language: string; requests: number }

export function RequestsAreaChart({ data }: { data: RequestPoint[] }) {
  return (
    <div className="h-72 w-full" role="img" aria-label="Sample chart of requests across the day, highest around midday.">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="requestsFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1563e8" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#1563e8" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#e8eef6" vertical={false} />
          <XAxis dataKey="label" tick={tick} axisLine={false} tickLine={false} />
          <YAxis tick={tick} axisLine={false} tickLine={false} width={40} />
          <Tooltip contentStyle={tooltipStyle} />
          <Area type="monotone" dataKey="requests" name="Requests" stroke="#1563e8" strokeWidth={2} fill="url(#requestsFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export function OutcomeBarChart({ data }: { data: OutcomePoint[] }) {
  return (
    <div className="h-72 w-full" role="img" aria-label="Sample bar chart comparing completed and failed requests over seven days.">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#e8eef6" vertical={false} />
          <XAxis dataKey="day" tick={tick} axisLine={false} tickLine={false} />
          <YAxis yAxisId="completed" tick={tick} axisLine={false} tickLine={false} width={40} />
          <YAxis yAxisId="failed" orientation="right" tick={tick} axisLine={false} tickLine={false} width={32} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(21,99,232,0.06)' }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar yAxisId="completed" dataKey="completed" name="Completed" fill="#1563e8" radius={[4, 4, 0, 0]} />
          <Bar yAxisId="failed" dataKey="failed" name="Failed" fill="#e11d48" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function LanguageBarChart({ data }: { data: LanguagePoint[] }) {
  return (
    <div className="h-72 w-full" role="img" aria-label="Sample horizontal bar chart of language usage, led by English and Hindi.">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
          <CartesianGrid stroke="#e8eef6" horizontal={false} />
          <XAxis type="number" tick={tick} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="language" width={84} tick={tick} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(21,99,232,0.06)' }} />
          <Bar dataKey="requests" name="Requests" fill="#1563e8" radius={[0, 6, 6, 0]} barSize={12} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function TelemetryLineChart({ data }: { data: TelemetryPoint[] }) {
  return (
    <div className="h-80 w-full" role="img" aria-label="Sample time series of CPU, GPU, RAM, and GPU memory.">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#e8eef6" vertical={false} />
          <XAxis dataKey="label" tick={tick} axisLine={false} tickLine={false} />
          <YAxis tick={tick} axisLine={false} tickLine={false} width={36} domain={[0, 100]} />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Line type="monotone" dataKey="cpu" name="CPU" stroke="#1563e8" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="gpu" name="GPU" stroke="#0ea5e9" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="ram" name="RAM" stroke="#4f46e5" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="vram" name="GPU memory" stroke="#0f766e" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export function ActiveBarChart({ data }: { data: TelemetryPoint[] }) {
  return (
    <div className="h-64 w-full" role="img" aria-label="Sample bar chart of active requests across the selected window.">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#e8eef6" vertical={false} />
          <XAxis dataKey="label" tick={tick} axisLine={false} tickLine={false} />
          <YAxis tick={tick} axisLine={false} tickLine={false} width={32} allowDecimals={false} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(21,99,232,0.06)' }} />
          <Bar dataKey="active" name="Active requests" fill="#1563e8" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
