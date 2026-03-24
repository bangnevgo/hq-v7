'use client'
import {
  Command, Radio, BellRing,
  Brain, GitBranch, FlaskConical, Database, Zap,
  MessageSquare, Bot, Clock, GitMerge,
  Coins, Terminal, Settings,
  Globe, Send, ExternalLink, Cpu,
  Wifi, WifiOff, Power,
  ChevronRight, Sparkles, Activity, Layers
} from 'lucide-react'
import { useStore } from '@/lib/store'
import { AGENTS } from '@/lib/data'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

const NAV_JOINT = [
  { id: 'command-center', icon: Command, label: 'Command Center', badge: null },
  { id: 'event-stream', icon: Radio, label: 'Event Stream', badge: 'live' },
  { id: 'alert-center', icon: BellRing, label: 'Alert Center', badge: '1' },
]

const NAV_BRAIN = [
  { id: 'decision-trace', icon: GitBranch, label: 'Decision Trace' },
  { id: 'think-sandbox', icon: FlaskConical, label: 'Think Sandbox' },
  { id: 'memory', icon: Database, label: 'Memory Explorer' },
  { id: 'skills', icon: Zap, label: 'Skill Manager' },
]

const NAV_NERVOUS = [
  { id: 'inbox', icon: MessageSquare, label: 'Channel Inbox' },
  { id: 'agents', icon: Bot, label: 'Agents' },
  { id: 'cron-jobs', icon: Clock, label: 'Cron Manager' },
  { id: 'workflows', icon: GitMerge, label: 'GitMerges' },
]

const NAV_SYSTEM = [
  { id: 'token-usage', icon: Coins, label: 'Token Usage' },
  { id: 'command', icon: Terminal, label: 'Terminal' },
  { id: 'settings', icon: Settings, label: 'Settings' },
]

const EXTERNAL = [
  { label: 'OpenClaw UI', href: 'http://127.0.0.1:18790', icon: Globe },
  { label: 'Telegram', href: 'https://t.me', icon: Send },
]

function Section({ label, color, children }: { label: string; color?: string; children: React.ReactNode }) {
  return (
    <div className="mt-5 first:mt-0">
      <div className="flex items-center gap-3 px-4 mb-2">
        <span className={cn(
          'text-[10px] font-bold uppercase tracking-[0.15em]',
          color || 'text-[oklch(0.50_0_0)]'
        )}>
          {label}
        </span>
        <div className="flex-1 h-px bg-gradient-to-r from-[oklch(0.30_0.02_260/_0.5)] to-transparent" />
      </div>
      <div className="space-y-1 px-2">
        {children}
      </div>
    </div>
  )
}

function NavItem({
  id, icon: Icon, label, badge, view, setView
}: {
  id: string; icon: React.ElementType; label: string; badge?: string | null; view: string; setView: (v: string) => void
}) {
  const isActive = view === id
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={() => setView(id)}
          className={cn(
            'w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all duration-300 relative group',
            isActive
              ? 'glass-card border-[oklch(0.50_0.04_260/_0.5)] text-[oklch(0.95_0_0)] font-medium shadow-lg'
              : 'text-[oklch(0.55_0_0)] hover:bg-[oklch(0.18_0.02_260)] hover:text-[oklch(0.90_0_0)]'
          )}
        >
          {/* Active Indicator */}
          {isActive && (
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-gradient-to-b from-[oklch(0.70_0.25_260)] to-[oklch(0.60_0.20_300)]" />
          )}
          
          <Icon size={16} className={cn(
            "shrink-0 transition-all duration-300",
            isActive ? "text-[oklch(0.70_0.20_260)]" : "group-hover:scale-110"
          )} />
          
          <span className="flex-1 text-left truncate">{label}</span>
          
          {badge && (
            <Badge className={cn(
              'text-[9px] px-2 py-0.5 h-5 font-bold rounded-lg transition-all duration-300',
              badge === 'live' 
                ? 'bg-[oklch(0.25_0.18_150/_0.3)] border border-[oklch(0.50_0.18_150/_0.4)] text-[oklch(0.70_0.18_150)] animate-pulse' 
                : 'bg-[oklch(0.25_0.02_260)] border border-[oklch(0.35_0.02_260)] text-[oklch(0.80_0_0)]'
            )}>
              {badge === 'live' ? 'LIVE' : badge}
            </Badge>
          )}
          
          <ChevronRight size={14} className={cn(
            "shrink-0 transition-all duration-300",
            isActive ? "opacity-50" : "opacity-0 group-hover:opacity-30"
          )} />
        </button>
      </TooltipTrigger>
      <TooltipContent side="right" className="glass-card text-xs border-[oklch(0.40_0.02_260/_0.5)]">
        {label}
      </TooltipContent>
    </Tooltip>
  )
}

function ExternalNavLink({ label, href, icon: Icon }: { label: string; href: string; icon: React.ElementType }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-[oklch(0.55_0_0)] hover:bg-[oklch(0.18_0.02_260)] hover:text-[oklch(0.90_0_0)] transition-all duration-300 group"
    >
      <Icon size={16} className="shrink-0 group-hover:scale-110 transition-transform" />
      <span className="flex-1 truncate">{label}</span>
      <ExternalLink size={12} className="opacity-0 group-hover:opacity-50 shrink-0 transition-opacity" />
    </a>
  )
}

interface NavProps { onChatOpen: () => void }

export function Nav({ onChatOpen }: NavProps) {
  const { view, setView, gatewayOk, realMode, setRealMode } = useStore()
  const activeCount = AGENTS.filter(a => a.status === 'online' || a.status === 'busy').length

  return (
    <TooltipProvider delayDuration={300}>
      <aside className="w-64 shrink-0 glass-card border-r border-[oklch(0.25_0.02_260/_0.5)] flex flex-col overflow-hidden relative">
        {/* Brand Header */}
        <div className="flex h-16 items-center gap-4 border-b border-[oklch(0.25_0.02_260/_0.5)] px-5 shrink-0">
          <div className="relative">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[oklch(0.60_0.25_260)] to-[oklch(0.50_0.25_300)] shrink-0 shadow-xl shadow-[oklch(0.55_0.25_260/_0.25)]">
              <Layers size={18} className="text-white" />
            </div>
            {gatewayOk && (
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full status-online border-2 border-[oklch(0.12_0.01_260)]">
                <div className="absolute inset-0 rounded-full status-online animate-ping opacity-75" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <div className="text-base font-bold gradient-text-animated tracking-tight">NEVGO HQ</div>
            <div className="text-[10px] text-[oklch(0.50_0_0)] flex items-center gap-1.5 mt-0.5">
              <Brain size={9} className="text-[oklch(0.65_0.20_260)]" />
              <span>+</span>
              <Cpu size={9} className="text-[oklch(0.60_0.18_150)]" />
              <span className="ml-1">Brain · Nervous</span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <ScrollArea className="flex-1">
          <nav className="py-4">
            <Section label="Joint">
              {NAV_JOINT.map(i => <NavItem key={i.id} {...i} view={view} setView={setView} />)}
            </Section>
            <Section label="Brain · Hermes" color="text-[oklch(0.65_0.20_260)]">
              {NAV_BRAIN.map(i => <NavItem key={i.id} {...i} view={view} setView={setView} />)}
            </Section>
            <Section label="Nervous · OpenClaw" color="text-[oklch(0.60_0.18_150)]">
              {NAV_NERVOUS.map(i => <NavItem key={i.id} {...i} view={view} setView={setView} />)}
            </Section>
            <Section label="System">
              {NAV_SYSTEM.map(i => <NavItem key={i.id} {...i} view={view} setView={setView} />)}
            </Section>
            <Section label="External">
              {EXTERNAL.map(e => (
                <ExternalNavLink key={e.label} {...e} />
              ))}
            </Section>
          </nav>
        </ScrollArea>

        {/* Footer */}
        <div className="border-t border-[oklch(0.25_0.02_260/_0.5)] shrink-0">
          {/* Sisca chat */}
          <div className="px-3 py-3 border-b border-[oklch(0.25_0.02_260/_0.5)]">
            <button
              onClick={onChatOpen}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-[oklch(0.20_0.03_260)] to-[oklch(0.18_0.02_280)] hover:from-[oklch(0.25_0.03_260)] hover:to-[oklch(0.22_0.02_280)] border border-[oklch(0.40_0.03_260/_0.4)] hover:border-[oklch(0.50_0.04_260/_0.5)] transition-all duration-300 group shimmer"
            >
              <div className="relative">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[oklch(0.60_0.25_260)] to-[oklch(0.50_0.25_300)] flex items-center justify-center shadow-lg shadow-[oklch(0.55_0.25_260/_0.3)]">
                  <Sparkles size={16} className="text-white" />
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full status-online border-2 border-[oklch(0.18_0.02_260)]" />
              </div>
              <div className="flex-1 text-left min-w-0">
                <p className="text-xs font-semibold text-[oklch(0.95_0_0)] truncate">Chat Sisca</p>
                <p className="text-[10px] text-[oklch(0.50_0_0)]">Direktur · Online</p>
              </div>
              <MessageSquare size={16} className="text-[oklch(0.50_0_0)] group-hover:text-[oklch(0.80_0_0)] shrink-0 transition-colors" />
            </button>
          </div>

          {/* Gateway + Kill Switch */}
          <div className="flex items-center gap-3 px-5 py-3 border-b border-[oklch(0.25_0.02_260/_0.5)]">
            {gatewayOk ? (
              <Wifi size={14} className="text-[oklch(0.60_0.18_150)] shrink-0" />
            ) : (
              <WifiOff size={14} className="text-[oklch(0.40_0_0)] shrink-0" />
            )}
            <span className={cn(
              'text-xs flex-1 font-medium',
              gatewayOk ? 'text-[oklch(0.60_0.18_150)]' : 'text-[oklch(0.50_0_0)]'
            )}>
              {gatewayOk ? 'Connected' : 'Offline'}
            </span>
            <button
              onClick={() => setRealMode(!realMode)}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-all duration-300',
                realMode
                  ? 'bg-[oklch(0.25_0.22_25/_0.2)] border-[oklch(0.50_0.22_25/_0.4)] text-[oklch(0.70_0.22_25)] hover:bg-[oklch(0.25_0.22_25/_0.3)] pulse-glow'
                  : 'bg-[oklch(0.25_0.18_150/_0.2)] border-[oklch(0.50_0.18_150/_0.4)] text-[oklch(0.65_0.18_150)] hover:bg-[oklch(0.25_0.18_150/_0.3)]'
              )}
            >
              <Power size={11} />
              {realMode ? 'LIVE' : 'MOCK'}
            </button>
          </div>

          {/* User */}
          <div className="flex items-center gap-4 px-5 py-4">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[oklch(0.70_0.18_60)] to-[oklch(0.60_0.20_30)] flex items-center justify-center shrink-0 shadow-lg shadow-[oklch(0.65_0.18_60/_0.3)]">
              <span className="text-sm font-bold text-white">B</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[oklch(0.95_0_0)] truncate">Bang Nding</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <Activity size={10} className="text-[oklch(0.60_0.18_150)]" />
                <p className="text-[10px] text-[oklch(0.50_0_0)]">{activeCount}/{AGENTS.length} active</p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </TooltipProvider>
  )
}
