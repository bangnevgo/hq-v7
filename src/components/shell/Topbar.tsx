'use client'
import { useState } from 'react'
import { Wifi, WifiOff, ExternalLink, Brain, Cpu, Sparkles, Zap, Activity } from 'lucide-react'
import { useStore } from '@/lib/store'
import { AGENTS } from '@/lib/data'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'

export function Topbar() {
  const { realMode, setRealMode, gatewayUrl, setGatewayUrl, gatewayOk, platform, liveAgents } = useStore()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(gatewayUrl)
  const agents = (realMode && liveAgents) ? liveAgents : AGENTS
  const visible = platform === 'all' ? agents : agents.filter(a => a.platform === platform)
  const online = visible.filter(a => a.status === 'online' || a.status === 'busy').length

  return (
    <header className="h-14 glass-card border-b border-[oklch(0.30_0.02_260/_0.5)] flex items-center justify-between px-5 shrink-0 select-none relative z-50">
      {/* Left: traffic lights + brand */}
      <div className="flex items-center gap-5">
        {/* macOS-style traffic lights */}
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[oklch(0.65_0.22_25)] hover:scale-110 transition-transform cursor-pointer shadow-lg shadow-[oklch(0.65_0.22_25/_0.3)]" />
          <div className="w-3 h-3 rounded-full bg-[oklch(0.80_0.18_80)] hover:scale-110 transition-transform cursor-pointer shadow-lg shadow-[oklch(0.80_0.18_80/_0.3)]" />
          <div className="w-3 h-3 rounded-full bg-[oklch(0.65_0.18_150)] hover:scale-110 transition-transform cursor-pointer shadow-lg shadow-[oklch(0.65_0.18_150/_0.3)]" />
        </div>

        <div className="flex items-center gap-4">
          {/* Premium Logo */}
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[oklch(0.60_0.25_260)] to-[oklch(0.50_0.25_300)] flex items-center justify-center shadow-lg shadow-[oklch(0.55_0.25_260/_0.3)]">
                <Sparkles size={16} className="text-white" />
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full status-online animate-pulse" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-wider gradient-text-animated">
                NEVGO HQ
              </span>
            </div>
          </div>

          <div className="w-px h-6 bg-[oklch(0.30_0.02_260/_0.5)]" />

          {/* Brain + Nervous badges */}
          <div className="flex items-center gap-2">
            <Badge className="badge-premium px-3 py-1 gap-1.5 text-[11px] font-semibold">
              <Brain size={12} className="text-[oklch(0.70_0.20_260)]" />
              <span className="text-[oklch(0.85_0_0)]">Brain</span>
            </Badge>
            <span className="text-[oklch(0.40_0_0)] text-xs">+</span>
            <Badge className="badge-premium px-3 py-1 gap-1.5 text-[11px] font-semibold">
              <Cpu size={12} className="text-[oklch(0.65_0.18_150)]" />
              <span className="text-[oklch(0.85_0_0)]">Nervous</span>
            </Badge>
          </div>

          <div className="w-px h-6 bg-[oklch(0.30_0.02_260/_0.5)]" />
          
          {/* Live Status */}
          <div className="flex items-center gap-2">
            <Activity size={14} className={cn(
              "transition-colors",
              online > 0 ? "text-[oklch(0.65_0.18_150)]" : "text-[oklch(0.40_0_0)]"
            )} />
            <span className="text-xs font-medium text-[oklch(0.70_0_0)]">
              {online}/{visible.length} active
            </span>
          </div>
        </div>
      </div>

      {/* Center: gateway */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setEditing(!editing)}
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono transition-all duration-300',
            gatewayOk
              ? 'glass-card glow-emerald border-[oklch(0.40_0.18_150/_0.4)]'
              : 'glass-card border-[oklch(0.30_0.02_260/_0.5)]'
          )}
        >
          {gatewayOk ? (
            <Wifi size={12} className="text-[oklch(0.65_0.18_150)] animate-pulse" />
          ) : (
            <WifiOff size={12} className="text-[oklch(0.50_0_0)]" />
          )}
          {editing ? (
            <input
              autoFocus
              className="bg-transparent outline-none text-[oklch(0.90_0_0)] w-48 text-xs"
              value={draft}
              onChange={e => setDraft(e.target.value)}
              onBlur={() => { setGatewayUrl(draft); setEditing(false) }}
              onKeyDown={e => {
                if (e.key === 'Enter') { setGatewayUrl(draft); setEditing(false) }
                if (e.key === 'Escape') setEditing(false)
              }}
            />
          ) : (
            <span className="text-[oklch(0.70_0_0)] truncate max-w-48">{gatewayUrl}</span>
          )}
        </button>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => setRealMode(!realMode)} 
          className={cn(
            "h-8 px-4 rounded-xl text-xs font-semibold transition-all duration-300",
            realMode 
              ? "bg-[oklch(0.25_0.02_260)] text-[oklch(0.90_0_0)] border border-[oklch(0.40_0.02_260/_0.5)]"
              : "glass-card text-[oklch(0.70_0_0)]"
          )}
        >
          {realMode ? 'Disconnect' : 'Connect'}
        </Button>
        <a
          href={gatewayUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 rounded-xl text-[oklch(0.50_0_0)] hover:text-[oklch(0.80_0_0)] hover:bg-[oklch(0.20_0.02_260)] transition-all duration-300"
        >
          <ExternalLink size={14} />
        </a>
      </div>

      {/* Right: mock/live toggle */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3 px-4 py-2 rounded-xl glass-card">
          <span className={cn(
            'text-xs font-semibold transition-all duration-300',
            !realMode ? 'text-[oklch(0.90_0_0)]' : 'text-[oklch(0.50_0_0)]'
          )}>
            Mock
          </span>
          <Switch
            checked={realMode}
            onCheckedChange={setRealMode}
            className="data-[state=checked]:bg-[oklch(0.55_0.25_260)] data-[state=unchecked]:bg-[oklch(0.30_0.02_260)]"
          />
          <span className={cn(
            'text-xs font-semibold transition-all duration-300',
            realMode ? 'text-[oklch(0.70_0.20_260)]' : 'text-[oklch(0.50_0_0)]'
          )}>
            Live
          </span>
        </div>
        
        {realMode && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[oklch(0.20_0.02_260)] border border-[oklch(0.50_0.20_260/_0.4)]">
            <Zap size={12} className="text-[oklch(0.70_0.20_260)] animate-pulse" />
            <span className="text-[10px] font-bold text-[oklch(0.70_0.20_260)] uppercase tracking-wider">Live Mode</span>
          </div>
        )}
      </div>
    </header>
  )
}
