'use client'
import { AGENTS, TOKEN_WEEKLY } from '@/lib/data'
import { TokenChart } from '@/components/widgets/Charts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Coins, TrendingUp, TrendingDown, Zap, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

export function TokenUsageView() {
  const totalToday = AGENTS.reduce((s, a) => s + a.tokensToday, 0)
  const totalWeek = TOKEN_WEEKLY.reduce((s, d) => s + d.tokens, 0)
  const sorted = [...AGENTS].sort((a, b) => b.tokensToday - a.tokensToday)
  const avgDaily = Math.round(totalWeek / 7)

  const stats = {
    today: totalToday,
    week: totalWeek,
    avgDaily,
    change: '+12%',
    changeUp: true,
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border shrink-0 bg-gradient-to-b from-card to-transparent">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 flex items-center justify-center">
            <Coins size={18} className="text-amber-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">Token Usage</h1>
            <p className="text-xs text-muted-foreground">
              Today: <span className="text-foreground font-mono font-semibold">{totalToday.toLocaleString()}</span> tokens
            </p>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-6 space-y-5">
          {/* Stats Row */}
          <div className="grid grid-cols-4 gap-3">
            <Card className="surface-card">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Zap size={12} className="text-amber-400" />
                  <span className="text-[10px] text-muted-foreground uppercase">Today</span>
                </div>
                <p className="text-lg font-bold text-foreground font-mono">
                  {(stats.today / 1000).toFixed(1)}K
                </p>
              </CardContent>
            </Card>
            <Card className="surface-card">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Clock size={12} className="text-indigo-400" />
                  <span className="text-[10px] text-muted-foreground uppercase">This Week</span>
                </div>
                <p className="text-lg font-bold text-foreground font-mono">
                  {(stats.week / 1000).toFixed(1)}K
                </p>
              </CardContent>
            </Card>
            <Card className="surface-card">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp size={12} className="text-emerald-400" />
                  <span className="text-[10px] text-muted-foreground uppercase">Daily Avg</span>
                </div>
                <p className="text-lg font-bold text-foreground font-mono">
                  {(stats.avgDaily / 1000).toFixed(1)}K
                </p>
              </CardContent>
            </Card>
            <Card className="surface-card">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  {stats.changeUp ? (
                    <TrendingUp size={12} className="text-emerald-400" />
                  ) : (
                    <TrendingDown size={12} className="text-red-400" />
                  )}
                  <span className="text-[10px] text-muted-foreground uppercase">Change</span>
                </div>
                <p className={cn(
                  'text-lg font-bold font-mono',
                  stats.changeUp ? 'text-emerald-400' : 'text-red-400'
                )}>
                  {stats.change}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Weekly Chart */}
          <TokenChart />

          {/* Per Agent Today */}
          <Card className="surface-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Per Agent Today</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {sorted.map((agent, index) => {
                const pct = Math.round((agent.tokensToday / totalToday) * 100)
                return (
                  <div
                    key={agent.id}
                    className="animate-slide-in"
                    style={{ animationDelay: `${index * 30}ms` }}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{agent.emoji}</span>
                        <span className="text-xs font-medium text-foreground">{agent.alias}</span>
                        <Badge variant="outline" className="text-[9px] px-1.5 py-0 h-4">
                          {agent.level}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-muted-foreground">
                          {agent.tokensToday.toLocaleString()}
                        </span>
                        <span className="text-[10px] font-mono text-muted-foreground w-8 text-right">
                          {pct}%
                        </span>
                      </div>
                    </div>
                    <Progress
                      value={pct}
                      className="h-1.5"
                    />
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </div>
      </ScrollArea>
    </div>
  )
}
