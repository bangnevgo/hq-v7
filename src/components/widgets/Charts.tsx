'use client'
import { WEEKLY_REPORT, TOKEN_WEEKLY } from '@/lib/data'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell } from 'recharts'

const DONUT_DATA = [
  { name: 'Berhasil', value: WEEKLY_REPORT.berhasil, fill: '#34d399' },
  { name: 'On Progress', value: WEEKLY_REPORT.onProgress, fill: '#6366f1' },
  { name: 'Baru Mulai', value: WEEKLY_REPORT.baruMulai, fill: '#fbbf24' },
]

function DonutSVG() {
  const cx = 70, cy = 70, r = 50, inner = 32
  const total = DONUT_DATA.reduce((s, d) => s + d.value, 0)

  // Calculate slices using reduce to avoid reassignment
  const slices = DONUT_DATA.reduce<{ start: number; sweep: number; fill: string; name: string }[]>((acc, d, index) => {
    const sweep = (d.value / total) * 360
    const start = index === 0 ? -90 : acc[index - 1].start + acc[index - 1].sweep
    return [...acc, { start, sweep, fill: d.fill, name: d.name }]
  }, [])

  function arcPath(startDeg: number, sweepDeg: number, outerR: number, innerR: number) {
    const toRad = (deg: number) => (deg * Math.PI) / 180
    const x1 = cx + outerR * Math.cos(toRad(startDeg))
    const y1 = cy + outerR * Math.sin(toRad(startDeg))
    const x2 = cx + outerR * Math.cos(toRad(startDeg + sweepDeg))
    const y2 = cy + outerR * Math.sin(toRad(startDeg + sweepDeg))
    const x3 = cx + innerR * Math.cos(toRad(startDeg + sweepDeg))
    const y3 = cy + innerR * Math.sin(toRad(startDeg + sweepDeg))
    const x4 = cx + innerR * Math.cos(toRad(startDeg))
    const y4 = cy + innerR * Math.sin(toRad(startDeg))
    const large = sweepDeg > 180 ? 1 : 0
    return `M ${x1} ${y1} A ${outerR} ${outerR} 0 ${large} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerR} ${innerR} 0 ${large} 0 ${x4} ${y4} Z`
  }

  return (
    <svg width="140" height="140" viewBox="0 0 140 140">
      {slices.map((s, i) => (
        <path
          key={i}
          d={arcPath(s.start, s.sweep - 1.5, r, inner)}
          fill={s.fill}
          opacity={0.9}
          className="transition-opacity hover:opacity-100"
        />
      ))}
      <text x={cx} y={cy - 6} textAnchor="middle" fill="currentColor" fontSize="18" fontWeight="700" className="text-foreground">
        {total}%
      </text>
      <text x={cx} y={cy + 12} textAnchor="middle" fill="currentColor" fontSize="10" className="text-muted-foreground">
        tasks
      </text>
    </svg>
  )
}

export function WeeklyDonut() {
  return (
    <Card className="surface-card border-border">
      <CardContent className="p-4">
        <div className="flex justify-center mb-3">
          <DonutSVG />
        </div>
        <div className="space-y-2">
          {DONUT_DATA.map(d => (
            <div key={d.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ background: d.fill }}
                />
                <span className="text-xs text-muted-foreground">{d.name}</span>
              </div>
              <span className="text-xs font-semibold text-foreground">{d.value}%</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export function TokenChart() {
  const maxToken = Math.max(...TOKEN_WEEKLY.map(d => d.tokens))

  return (
    <Card className="surface-card border-border">
      <CardContent className="p-4">
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">
          Token Usage (Weekly)
        </p>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={TOKEN_WEEKLY} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
              />
              <YAxis hide />
              <Tooltip
                contentStyle={{
                  background: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
                formatter={(value: number) => [`${(value / 1000).toFixed(1)}K`, 'Tokens']}
              />
              <Bar dataKey="tokens" radius={[4, 4, 0, 0]}>
                {TOKEN_WEEKLY.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.tokens === maxToken ? '#6366f1' : '#3f3f46'}
                    className="transition-all hover:opacity-80 cursor-pointer"
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center justify-between mt-2 pt-2 border-t border-border">
          <span className="text-[10px] text-muted-foreground">Total</span>
          <span className="text-xs font-bold text-foreground font-mono">
            {(TOKEN_WEEKLY.reduce((sum, d) => sum + d.tokens, 0) / 1000).toFixed(1)}K tokens
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
