'use client'
import { CRON_JOBS, AGENTS } from '@/lib/data'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Clock, CheckCircle2, XCircle, Loader2, Circle,
  Play, Pause, MoreVertical, RefreshCw, Trash2
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'

const STATUS_CONFIG = {
  success: {
    icon: CheckCircle2,
    color: 'text-emerald-400',
    badge: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
    gradient: 'from-emerald-500/10 to-transparent'
  },
  running: {
    icon: Loader2,
    color: 'text-indigo-400',
    badge: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400',
    gradient: 'from-indigo-500/10 to-transparent'
  },
  failed: {
    icon: XCircle,
    color: 'text-red-400',
    badge: 'bg-red-500/10 border-red-500/20 text-red-400',
    gradient: 'from-red-500/10 to-transparent'
  },
  pending: {
    icon: Circle,
    color: 'text-zinc-400',
    badge: 'bg-zinc-500/10 border-zinc-500/20 text-zinc-400',
    gradient: 'from-zinc-500/10 to-transparent'
  },
}

export function CronJobsView() {
  const stats = {
    total: CRON_JOBS.length,
    success: CRON_JOBS.filter(j => j.status === 'success').length,
    running: CRON_JOBS.filter(j => j.status === 'running').length,
    failed: CRON_JOBS.filter(j => j.status === 'failed').length,
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border shrink-0 bg-gradient-to-b from-card to-transparent">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500/20 to-cyan-500/20 border border-sky-500/30 flex items-center justify-center">
              <Clock size={18} className="text-sky-400" />
            </div>
            {stats.running > 0 && (
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-indigo-500 border-2 border-background animate-pulse" />
            )}
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">Cron Jobs</h1>
            <p className="text-xs text-muted-foreground">
              {stats.total} scheduled jobs · {stats.success} passed today
            </p>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-6 space-y-3">
          {CRON_JOBS.map((job, index) => {
            const cfg = STATUS_CONFIG[job.status]
            const agent = AGENTS.find(a => a.id === job.agentId)
            const Icon = cfg.icon

            return (
              <Card
                key={job.id}
                className={cn('surface-card surface-card-hover animate-slide-in', `bg-gradient-to-r ${cfg.gradient}`)}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={cn(
                        'w-9 h-9 rounded-xl bg-secondary/50 border border-border flex items-center justify-center shrink-0',
                        job.status === 'running' && 'animate-pulse'
                      )}>
                        <Icon size={16} className={cn(cfg.color, job.status === 'running' && 'animate-spin')} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">{job.label}</p>
                        <p className="text-xs text-muted-foreground font-mono mt-0.5">{job.schedule}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant="outline" className={cn('text-[10px] font-bold uppercase', cfg.badge)}>
                        {job.status}
                      </Badge>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-7 w-7">
                            <MoreVertical size={12} className="text-muted-foreground" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Play size={12} className="mr-2" /> Run Now
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Pause size={12} className="mr-2" /> Pause
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <RefreshCw size={12} className="mr-2" /> Reset
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-400 focus:text-red-400">
                            <Trash2 size={12} className="mr-2" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2 mb-3">
                    {[
                      { label: 'Agent', value: agent?.alias ?? job.agentId },
                      { label: 'Last Run', value: job.lastRun },
                      { label: 'Next Run', value: job.nextRun ?? '—' },
                      { label: 'Duration', value: job.duration ?? '—' },
                    ].map(({ label, value }) => (
                      <div key={label} className="bg-secondary/30 rounded-lg p-2">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
                        <p className="text-xs font-semibold text-foreground font-mono mt-0.5 truncate">{value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Success Rate */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-muted-foreground">Success Rate</span>
                      <span className="text-xs font-mono font-semibold text-foreground">{job.successRate}%</span>
                    </div>
                    <Progress
                      value={job.successRate}
                      className={cn(
                        'h-1.5',
                        job.successRate >= 95 ? '[&>div]:bg-emerald-500' :
                        job.successRate >= 80 ? '[&>div]:bg-amber-500' : '[&>div]:bg-red-500'
                      )}
                    />
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                      <span>{job.runsToday} runs today</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </ScrollArea>
    </div>
  )
}
