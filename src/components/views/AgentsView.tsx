'use client'
import { useState } from 'react'
import { useStore } from '@/lib/store'
import { AGENTS } from '@/lib/data'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Bot, Circle, MoreVertical, Play, Pause, RefreshCw,
  Settings, Trash2, Activity, Zap, Clock
} from 'lucide-react'

const STATUS_CONFIG = {
  online:  { dot: 'bg-emerald-400', badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', pulse: false },
  busy:    { dot: 'bg-indigo-400', badge: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20', pulse: true },
  idle:    { dot: 'bg-zinc-500', badge: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20', pulse: false },
  offline: { dot: 'bg-zinc-600', badge: 'bg-zinc-700/10 text-zinc-500 border-zinc-700/20', pulse: false },
  crashed: { dot: 'bg-red-400', badge: 'bg-red-500/10 text-red-400 border-red-500/20', pulse: true },
}

const LEVEL_CONFIG = {
  director: { badge: 'bg-amber-500/10 text-amber-400 border-amber-500/20', icon: '👑' },
  manager:  { badge: 'bg-sky-500/10 text-sky-400 border-sky-500/20', icon: '⭐' },
  worker:   { badge: 'bg-zinc-500/10 text-zinc-400 border-zinc-600/20', icon: '⚡' },
}

const DOMAIN_COLORS: Record<string, string> = {
  tiktok: 'from-pink-500/20 to-violet-500/20 border-pink-500/30',
  nevgo: 'from-teal-500/20 to-cyan-500/20 border-teal-500/30',
  imagents: 'from-indigo-500/20 to-purple-500/20 border-indigo-500/30',
  system: 'from-amber-500/20 to-orange-500/20 border-amber-500/30',
}

export function AgentsView() {
  const { realMode, liveAgents } = useStore()
  const [filter, setFilter] = useState<'all' | 'online' | 'busy' | 'idle' | 'offline'>('all')
  const agents = (realMode && liveAgents) ? liveAgents : AGENTS
  const filtered = filter === 'all' ? agents : agents.filter(a => a.status === filter)

  const stats = {
    total: agents.length,
    online: agents.filter(a => a.status === 'online' || a.status === 'busy').length,
    tokens: agents.reduce((sum, a) => sum + a.tokensToday, 0),
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border shrink-0 bg-gradient-to-b from-card to-transparent">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 flex items-center justify-center">
                <Bot size={18} className="text-foreground" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 border-2 border-background animate-pulse" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">Agents</h1>
              <p className="text-xs text-muted-foreground flex items-center gap-2">
                <span className="flex items-center gap-1">
                  <Activity size={10} className="text-emerald-400" />
                  {stats.online}/{stats.total} active
                </span>
                <span className="text-border">•</span>
                <span className="flex items-center gap-1">
                  <Zap size={10} className="text-amber-400" />
                  {(stats.tokens / 1000).toFixed(1)}K tokens
                </span>
              </p>
            </div>
          </div>

          {/* Status Filter Tabs */}
          <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
            <TabsList className="bg-secondary/50">
              {(['all', 'online', 'busy', 'idle', 'offline'] as const).map(f => (
                <TabsTrigger
                  key={f}
                  value={f}
                  className="text-xs data-[state=active]:bg-foreground data-[state=active]:text-background"
                >
                  {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Agent List */}
      <ScrollArea className="flex-1">
        <div className="p-6 space-y-3">
          {filtered.map((agent, index) => {
            const statusCfg = STATUS_CONFIG[agent.status]
            const levelCfg = LEVEL_CONFIG[agent.level]
            const domainGradient = DOMAIN_COLORS[agent.domain] || DOMAIN_COLORS.system

            return (
              <div
                key={agent.id}
                className="group rounded-xl border border-border bg-card p-4 surface-card surface-card-hover animate-slide-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div className="relative shrink-0">
                    <Avatar className="w-11 h-11 rounded-xl bg-gradient-to-br border">
                      <AvatarFallback className="rounded-xl bg-transparent text-lg">
                        {agent.emoji}
                      </AvatarFallback>
                    </Avatar>
                    <div className={cn(
                      'absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-background',
                      statusCfg.dot,
                      statusCfg.pulse && 'animate-pulse'
                    )} />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-sm font-semibold text-foreground">{agent.alias}</span>
                      <Badge variant="outline" className={cn('text-[10px] font-bold uppercase px-1.5 py-0 h-5', statusCfg.badge)}>
                        <Circle size={6} className={cn('fill-current mr-1', statusCfg.dot.replace('bg-', 'text-'))} />
                        {agent.status}
                      </Badge>
                      <Badge variant="outline" className={cn('text-[10px] font-medium px-1.5 py-0 h-5', levelCfg.badge)}>
                        {levelCfg.icon} {agent.level}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground truncate mb-1.5">{agent.description}</p>

                    {/* Task Progress */}
                    {agent.task && (
                      <div className="flex items-center gap-2 mb-2">
                        <Play size={10} className="text-indigo-400 shrink-0" />
                        <span className="text-xs text-indigo-400 truncate">{agent.task}</span>
                      </div>
                    )}

                    {/* Stats Row */}
                    <div className="flex items-center gap-4 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock size={10} />
                        {agent.uptime}
                      </span>
                      <span className="font-mono">{agent.model}</span>
                      <span className="font-mono font-semibold text-foreground/70">
                        {agent.tokensToday.toLocaleString()} tok
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="p-1.5 rounded-md hover:bg-accent transition-colors opacity-0 group-hover:opacity-100">
                        <MoreVertical size={14} className="text-muted-foreground" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <DropdownMenuItem>
                        <Play size={12} className="mr-2" /> Start
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Pause size={12} className="mr-2" /> Pause
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <RefreshCw size={12} className="mr-2" /> Restart
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem>
                        <Settings size={12} className="mr-2" /> Configure
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-red-400 focus:text-red-400">
                        <Trash2 size={12} className="mr-2" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            )
          })}
        </div>
      </ScrollArea>
    </div>
  )
}
