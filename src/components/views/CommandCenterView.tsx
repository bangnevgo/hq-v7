'use client'
import { useStore } from '@/lib/store'
import { AGENTS, KPI, DOMAIN_STATUS, BOARD_TASKS, TOKEN_WEEKLY } from '@/lib/data'
import { WeeklyDonut } from '@/components/widgets/Charts'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Brain, Cpu, Bot, CheckCircle2, Zap, AlertTriangle,
  ArrowRight, Activity, TrendingUp, School, Clock,
  Coins, Target, BarChart3, Sparkles, TrendingDown,
  Database, GitBranch, FlaskConical, MessageSquare,
  Settings, Terminal
} from 'lucide-react'

const STATUS_DOT: Record<string, string> = {
  online: 'status-online',
  busy: 'bg-[oklch(0.65_0.20_260)] animate-pulse',
  idle: 'bg-[oklch(0.40_0_0)]',
  offline: 'bg-[oklch(0.35_0_0)]',
  crashed: 'bg-[oklch(0.55_0.22_25)]',
}

const TIER_BADGE: Record<string, string> = {
  urgent: 'text-[oklch(0.70_0.22_25)] bg-[oklch(0.25_0.22_25/_0.2)] border-[oklch(0.50_0.22_25/_0.4)]',
  semi: 'text-[oklch(0.75_0.18_80)] bg-[oklch(0.25_0.18_80/_0.2)] border-[oklch(0.50_0.18_80/_0.4)]',
  routine: 'text-[oklch(0.60_0_0)] bg-[oklch(0.20_0.01_260)] border-[oklch(0.30_0.02_260)]',
}

const TASK_BAR: Record<string, string> = {
  done: 'bg-gradient-to-r from-[oklch(0.60_0.18_150)] to-[oklch(0.55_0.15_170)]',
  running: 'bg-gradient-to-r from-[oklch(0.60_0.20_260)] to-[oklch(0.55_0.25_300)]',
  queued: 'bg-[oklch(0.30_0.01_260)]',
  pending: 'bg-[oklch(0.30_0.01_260)]',
  failed: 'bg-gradient-to-r from-[oklch(0.55_0.22_25)] to-[oklch(0.50_0.20_15)]',
}

const HEALTH_BADGE: Record<string, string> = {
  ok: 'text-[oklch(0.65_0.18_150)] bg-[oklch(0.25_0.18_150/_0.2)] border-[oklch(0.50_0.18_150/_0.4)]',
  warning: 'text-[oklch(0.75_0.18_80)] bg-[oklch(0.25_0.18_80/_0.2)] border-[oklch(0.50_0.18_80/_0.4)]',
  down: 'text-[oklch(0.70_0.22_25)] bg-[oklch(0.25_0.22_25/_0.2)] border-[oklch(0.50_0.22_25/_0.4)]',
}

const DOMAIN_ICONS: Record<string, React.ElementType> = {
  tiktok: TrendingUp,
  nevgo: School,
  imagents: Cpu,
  system: Bot,
}

function StatCard({
  label, value, sub, icon: Icon, trend, trendUp, delay = 0
}: {
  label: string; value: string; sub?: string; icon: React.ElementType;
  trend?: string; trendUp?: boolean; delay?: number
}) {
  return (
    <div 
      className="glass-card glass-card-hover rounded-2xl p-5 animate-fade-in-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl surface-icon flex items-center justify-center shrink-0">
          <Icon size={20} className="text-[oklch(0.70_0_0)]" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="label-caps text-[oklch(0.50_0_0)]">{label}</p>
          <div className="flex items-baseline gap-3 mt-1">
            <p className="text-2xl font-bold text-[oklch(0.95_0_0)] counter">{value}</p>
            {trend && (
              <span className={cn(
                'text-xs font-semibold flex items-center gap-1 px-2 py-0.5 rounded-full',
                trendUp 
                  ? 'text-[oklch(0.65_0.18_150)] bg-[oklch(0.25_0.18_150/_0.2)]' 
                  : 'text-[oklch(0.70_0.22_25)] bg-[oklch(0.25_0.22_25/_0.2)]'
              )}>
                {trendUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                {trend}
              </span>
            )}
          </div>
          {sub && <p className="text-[11px] text-[oklch(0.45_0_0)] mt-1">{sub}</p>}
        </div>
      </div>
    </div>
  )
}

function QuickActionButton({ label, icon: Icon, onClick, colorClass }: { 
  label: string; icon: React.ElementType; onClick: () => void; colorClass: string 
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 group",
        "bg-[oklch(0.16_0.01_260)] hover:bg-[oklch(0.20_0.02_260)] border border-[oklch(0.25_0.02_260/_0.5)] hover:border-[oklch(0.35_0.03_260/_0.5)]",
        "hover:translate-x-1"
      )}
    >
      <div className="flex items-center gap-3">
        <Icon size={16} className={colorClass} />
        <span className="text-xs font-medium text-[oklch(0.70_0_0)] group-hover:text-[oklch(0.90_0_0)] transition-colors">{label}</span>
      </div>
      <ArrowRight size={14} className="text-[oklch(0.40_0_0)] group-hover:text-[oklch(0.60_0_0)] transition-colors" />
    </button>
  )
}

export function CommandCenterView() {
  const { realMode, liveAgents, setView } = useStore()
  const agents = (realMode && liveAgents) ? liveAgents : AGENTS
  const activeAgents = agents.filter(a => a.status === 'online' || a.status === 'busy')
  const busyAgents = agents.filter(a => a.status === 'busy')

  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between animate-fade-in-up">
          <div>
            <h1 className="text-2xl font-bold tracking-tight gradient-text-animated">Command Center</h1>
            <p className="text-sm text-[oklch(0.50_0_0)] mt-1 flex items-center gap-2">
              <Sparkles size={14} className="text-[oklch(0.65_0.20_260)]" />
              Brain · Nervous System · Unified Control
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge className={cn(
              'px-4 py-2 text-xs font-semibold rounded-xl transition-all duration-300',
              activeAgents.length > 0
                ? 'bg-[oklch(0.20_0.18_150/_0.3)] border border-[oklch(0.50_0.18_150/_0.4)] text-[oklch(0.70_0.18_150)]'
                : 'bg-[oklch(0.18_0.01_260)] border border-[oklch(0.30_0.02_260)] text-[oklch(0.50_0_0)]'
            )}>
              <Activity size={14} className="mr-2 animate-pulse" />
              {activeAgents.length} agents active
            </Badge>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-4 gap-4">
          <StatCard
            label="Agents Running"
            value={`${KPI.agentsRunning.active}/${KPI.agentsRunning.total}`}
            sub={`${KPI.agentsRunning.idle} idle · ${KPI.agentsRunning.crashed} crashed`}
            icon={Bot}
            delay={0}
          />
          <StatCard
            label="Cron Today"
            value={`${KPI.cronSuccessToday.success}/${KPI.cronSuccessToday.total}`}
            sub={KPI.cronSuccessToday.lastFailed ?? 'All passed'}
            icon={CheckCircle2}
            delay={100}
          />
          <StatCard
            label="Token Velocity"
            value={KPI.tokenVelocity.today}
            trend={KPI.tokenVelocity.change}
            trendUp={KPI.tokenVelocity.up}
            icon={Coins}
            delay={200}
          />
          <StatCard
            label="Active Alerts"
            value={String(KPI.activeAlerts.count)}
            sub={KPI.activeAlerts.lastAt ? `Last: ${KPI.activeAlerts.lastAt}` : 'No alerts'}
            icon={AlertTriangle}
            delay={300}
          />
        </div>

        {/* Brain + Nervous split */}
        <div className="grid grid-cols-2 gap-5">
          
          {/* BRAIN — Hermes */}
          <div 
            className="glass-card glass-card-hover rounded-2xl overflow-hidden animate-scale-in"
            style={{ animationDelay: '200ms' }}
          >
            {/* Gradient Top Border */}
            <div className="h-1 bg-gradient-to-r from-[oklch(0.60_0.25_260)] via-[oklch(0.55_0.25_300)] to-[oklch(0.50_0.20_180)]" />
            
            <div className="p-5">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[oklch(0.55_0.25_260)] to-[oklch(0.50_0.25_300)] flex items-center justify-center shadow-lg shadow-[oklch(0.55_0.25_260/_0.3)]">
                    <Brain size={22} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[oklch(0.95_0_0)]">BRAIN</h3>
                    <p className="text-[11px] text-[oklch(0.60_0.20_260)]">Hermes · Reasoning Engine</p>
                  </div>
                </div>
                <Badge className={cn(
                  'px-3 py-1.5 text-[10px] font-bold rounded-lg',
                  realMode 
                    ? 'bg-[oklch(0.25_0.18_150/_0.3)] border border-[oklch(0.50_0.18_150/_0.4)] text-[oklch(0.65_0.18_150)]'
                    : 'bg-[oklch(0.25_0.02_260)] border border-[oklch(0.35_0.02_260)] text-[oklch(0.60_0_0)]'
                )}>
                  {realMode ? 'LIVE' : 'MOCK'}
                </Badge>
              </div>
              
              <div className="grid grid-cols-2 gap-3 mb-4">
                {[
                  { label: 'Memory', value: '142 entries', icon: Database },
                  { label: 'Skills', value: '8 loaded', icon: Zap },
                  { label: 'Decisions', value: '28 today', icon: GitBranch },
                  { label: 'Avg Latency', value: '312ms', icon: Clock },
                ].map(({ label, value, icon: Icon }) => (
                  <div key={label} className="bg-[oklch(0.16_0.01_260)] rounded-xl p-3 border border-[oklch(0.25_0.02_260/_0.5)]">
                    <div className="flex items-center gap-2 mb-1">
                      <Icon size={12} className="text-[oklch(0.50_0_0)]" />
                      <p className="text-[10px] text-[oklch(0.45_0_0)] uppercase tracking-wider">{label}</p>
                    </div>
                    <p className="text-sm font-bold text-[oklch(0.90_0_0)] font-mono">{value}</p>
                  </div>
                ))}
              </div>
              
              <div className="space-y-2">
                <QuickActionButton label="Decision Trace" icon={GitBranch} onClick={() => setView('decision-trace')} colorClass="text-[oklch(0.65_0.20_260)]" />
                <QuickActionButton label="Think Sandbox" icon={FlaskConical} onClick={() => setView('think-sandbox')} colorClass="text-[oklch(0.60_0.18_150)]" />
                <QuickActionButton label="Memory Explorer" icon={Database} onClick={() => setView('memory')} colorClass="text-[oklch(0.65_0.18_80)]" />
              </div>
            </div>
          </div>

          {/* NERVOUS — OpenClaw */}
          <div 
            className="glass-card glass-card-hover rounded-2xl overflow-hidden animate-scale-in"
            style={{ animationDelay: '300ms' }}
          >
            {/* Gradient Top Border */}
            <div className="h-1 bg-gradient-to-r from-[oklch(0.55_0.18_150)] via-[oklch(0.50_0.15_170)] to-[oklch(0.45_0.18_70)]" />
            
            <div className="p-5">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[oklch(0.55_0.18_150)] to-[oklch(0.50_0.18_170)] flex items-center justify-center shadow-lg shadow-[oklch(0.55_0.18_150/_0.3)]">
                    <Cpu size={22} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[oklch(0.95_0_0)]">NERVOUS SYSTEM</h3>
                    <p className="text-[11px] text-[oklch(0.60_0.18_150)]">OpenClaw · Executor</p>
                  </div>
                </div>
                <Badge className="px-3 py-1.5 text-[10px] font-bold rounded-lg bg-[oklch(0.20_0.18_150/_0.3)] border border-[oklch(0.50_0.18_150/_0.4)] text-[oklch(0.65_0.18_150)]">
                  {KPI.agentsRunning.active}/{KPI.agentsRunning.total}
                </Badge>
              </div>
              
              <div className="grid grid-cols-2 gap-3 mb-4">
                {[
                  { label: 'Channels', value: '3 active', icon: MessageSquare },
                  { label: 'Crons', value: `${KPI.cronSuccessToday.success}/${KPI.cronSuccessToday.total}`, icon: Clock },
                  { label: 'Queue', value: '3 pending', icon: Activity },
                  { label: 'Tokens', value: KPI.tokenVelocity.today, icon: Coins },
                ].map(({ label, value, icon: Icon }) => (
                  <div key={label} className="bg-[oklch(0.16_0.01_260)] rounded-xl p-3 border border-[oklch(0.25_0.02_260/_0.5)]">
                    <div className="flex items-center gap-2 mb-1">
                      <Icon size={12} className="text-[oklch(0.50_0_0)]" />
                      <p className="text-[10px] text-[oklch(0.45_0_0)] uppercase tracking-wider">{label}</p>
                    </div>
                    <p className="text-sm font-bold text-[oklch(0.90_0_0)] font-mono">{value}</p>
                  </div>
                ))}
              </div>
              
              <div className="space-y-2">
                <QuickActionButton label="Channel Inbox" icon={MessageSquare} onClick={() => setView('inbox')} colorClass="text-[oklch(0.60_0.18_150)]" />
                <QuickActionButton label="Cron Manager" icon={Clock} onClick={() => setView('cron-jobs')} colorClass="text-[oklch(0.65_0.20_260)]" />
                <QuickActionButton label="Agents" icon={Bot} onClick={() => setView('agents')} colorClass="text-[oklch(0.65_0.18_80)]" />
              </div>
            </div>
          </div>
        </div>

        {/* Active Now */}
        {busyAgents.length > 0 && (
          <div className="animate-fade-in-up" style={{ animationDelay: '400ms' }}>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 rounded-full status-online animate-pulse" />
              <p className="text-[11px] font-bold text-[oklch(0.50_0_0)] uppercase tracking-widest">Active Now</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {busyAgents.map((agent, i) => (
                <div
                  key={agent.id}
                  className="flex items-center gap-4 rounded-xl glass-card px-5 py-4 animate-slide-in-right"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <span className="text-2xl shrink-0">{agent.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[oklch(0.95_0_0)] truncate">{agent.alias}</p>
                    <p className="text-[11px] text-[oklch(0.60_0.20_260)] truncate">{agent.task ?? 'Working…'}</p>
                  </div>
                  <span className={cn('w-3 h-3 rounded-full shrink-0', STATUS_DOT[agent.status])} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Domain Health */}
        <div className="animate-fade-in-up" style={{ animationDelay: '500ms' }}>
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 size={14} className="text-[oklch(0.50_0_0)]" />
            <p className="text-[11px] font-bold text-[oklch(0.50_0_0)] uppercase tracking-widest">Domain Health</p>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {DOMAIN_STATUS.map((d, i) => {
              const Icon = DOMAIN_ICONS[d.id]
              return (
                <div 
                  key={d.id} 
                  className="glass-card glass-card-hover rounded-2xl p-5"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-[oklch(0.20_0.02_260)] flex items-center justify-center">
                        <Icon size={18} className="text-[oklch(0.60_0_0)]" />
                      </div>
                      <span className="text-sm font-semibold text-[oklch(0.90_0_0)] truncate">{d.label}</span>
                    </div>
                    <Badge variant="outline" className={cn('text-[9px] font-bold uppercase px-2 py-1 rounded-lg', HEALTH_BADGE[d.health])}>
                      {d.health}
                    </Badge>
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-[10px] mb-1.5">
                        <span className="text-[oklch(0.45_0_0)]">Workers</span>
                        <span className="font-mono font-bold text-[oklch(0.80_0_0)]">{d.workersActive}/{d.workersTotal}</span>
                      </div>
                      <div className="h-1.5 bg-[oklch(0.20_0.01_260)] rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-[oklch(0.55_0.18_150)] to-[oklch(0.50_0.15_170)] rounded-full transition-all duration-500"
                          style={{ width: `${(d.workersActive / d.workersTotal) * 100}%` }}
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div className="bg-[oklch(0.16_0.01_260)] rounded-lg p-2">
                        <p className="text-[9px] text-[oklch(0.45_0_0)]">Latency</p>
                        <p className={cn(
                          'text-xs font-mono font-bold mt-0.5',
                          (d.latencyMs ?? 0) > 800 ? 'text-[oklch(0.75_0.18_80)]' : 'text-[oklch(0.85_0_0)]'
                        )}>
                          {d.latencyMs}ms
                        </p>
                      </div>
                      <div className="bg-[oklch(0.16_0.01_260)] rounded-lg p-2">
                        <p className="text-[9px] text-[oklch(0.45_0_0)]">Uptime</p>
                        <p className="text-xs font-mono font-bold text-[oklch(0.85_0_0)] mt-0.5">{d.uptimePct}%</p>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Task Board + Weekly */}
        <div className="grid grid-cols-3 gap-5 animate-fade-in-up" style={{ animationDelay: '600ms' }}>
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <Target size={14} className="text-[oklch(0.50_0_0)]" />
              <p className="text-[11px] font-bold text-[oklch(0.50_0_0)] uppercase tracking-widest">Task Board</p>
            </div>
            <div className="space-y-2">
              {BOARD_TASKS.map((task, i) => (
                <div
                  key={task.id}
                  className="rounded-xl glass-card px-5 py-4 flex items-center gap-4 animate-slide-in-right"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <Badge variant="outline" className={cn('text-[9px] font-bold uppercase px-2.5 py-1 rounded-lg shrink-0', TIER_BADGE[task.tier])}>
                    {task.tier}
                  </Badge>
                  <span className="flex-1 text-sm text-[oklch(0.90_0_0)] truncate">{task.title}</span>
                  <div className="w-28 shrink-0">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[9px] text-[oklch(0.45_0_0)] uppercase">{task.status}</span>
                      <span className="text-[10px] font-mono font-bold text-[oklch(0.80_0_0)]">{task.progress}%</span>
                    </div>
                    <div className="h-2 bg-[oklch(0.20_0.01_260)] rounded-full overflow-hidden">
                      <div
                        className={cn('h-full rounded-full transition-all duration-700', TASK_BAR[task.status])}
                        style={{ width: `${task.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 size={14} className="text-[oklch(0.50_0_0)]" />
              <p className="text-[11px] font-bold text-[oklch(0.50_0_0)] uppercase tracking-widest">Weekly Report</p>
            </div>
            <div className="glass-card rounded-2xl p-5">
              <WeeklyDonut />
            </div>
          </div>
        </div>

      </div>
    </ScrollArea>
  )
}
