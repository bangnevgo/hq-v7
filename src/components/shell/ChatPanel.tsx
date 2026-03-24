'use client'
import { useState, useRef, useEffect, useMemo } from 'react'
import { X, Send, ChevronDown, Bot, Sparkles, Loader2 } from 'lucide-react'
import { AGENTS } from '@/lib/data'
import { cn } from '@/lib/utils'
import { useOpenClaw } from '@/hooks/useOpenClaw'
import { useStore } from '@/lib/store'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'

interface Message { id: number; role: 'user' | 'agent'; text: string; time: string }
interface ChatPanelProps { open: boolean; onClose: () => void }

const SISCA_ID = 'aria'
const CHAT_AGENTS = AGENTS.filter(a => !a.model.startsWith('bash'))
function getTime() { return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) }

export function ChatPanel({ open, onClose }: ChatPanelProps) {
  const { realMode, gatewayOk } = useStore()
  const { command } = useOpenClaw()
  const [activeAgentId, setActiveAgentId] = useState(SISCA_ID)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const activeAgent = CHAT_AGENTS.find(a => a.id === activeAgentId) ?? CHAT_AGENTS[0]

  // Create initial message using useMemo instead of useEffect
  const initialMessage = useMemo<Message>(() => ({
    id: Date.now(),
    role: 'agent',
    time: getTime(),
    text: activeAgentId === SISCA_ID
      ? `Halo Bang Nding 👋 Saya Sisca, direktur operasional NEVGO HQ. Ada yang bisa saya bantu?`
      : `Halo! Saya ${activeAgent.alias} — ${activeAgent.description}. Ada yang perlu dikerjakan?`
  }), [activeAgentId, activeAgent.alias, activeAgent.description])

  // Set initial message when activeAgentId changes
  useEffect(() => {
    setMessages([initialMessage])
  }, [initialMessage])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])
  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 300) }, [open])

  const sendMessage = async () => {
    const text = input.trim()
    if (!text || loading) return
    setMessages(prev => [...prev, { id: Date.now(), role: 'user', text, time: getTime() }])
    setInput('')
    setLoading(true)
    let reply = `Baik, saya terima. Sedang saya koordinasikan dengan tim. Ada hal lain, Bang Nding?`
    if (realMode && gatewayOk) {
      const res = await command(activeAgentId, text)
      if (res) reply = res
    }
    setMessages(prev => [...prev, { id: Date.now() + 1, role: 'agent', text: reply, time: getTime() }])
    setLoading(false)
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-end p-4 pointer-events-none">
      <div className="pointer-events-auto w-96 h-[560px] rounded-2xl border border-border bg-card/95 backdrop-blur-xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 fade-in">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0 bg-gradient-to-r from-indigo-500/5 to-purple-500/5">
          <button
            onClick={() => setDropdownOpen(d => !d)}
            className="flex items-center gap-3 hover:bg-accent/50 rounded-xl px-2 py-1.5 transition-all"
          >
            <div className="relative">
              <Avatar className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 border-2 border-indigo-500/30">
                <AvatarFallback className="rounded-xl bg-transparent text-sm">
                  {activeAgent.emoji}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-background" />
            </div>
            <div className="text-left">
              <p className="text-xs font-semibold text-foreground">{activeAgent.alias}</p>
              <div className="flex items-center gap-1.5">
                <Badge variant="outline" className="text-[9px] px-1.5 py-0 h-4 bg-emerald-500/10 border-emerald-500/20 text-emerald-400">
                  {activeAgent.status}
                </Badge>
                <ChevronDown size={10} className={cn('text-muted-foreground transition-transform', dropdownOpen && 'rotate-180')} />
              </div>
            </div>
          </button>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-accent transition-all text-muted-foreground hover:text-foreground"
          >
            <X size={14} />
          </button>
        </div>

        {/* Dropdown */}
        {dropdownOpen && (
          <div className="absolute top-16 left-4 right-4 z-50 bg-card/95 backdrop-blur-xl border border-border rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2">
            <ScrollArea className="max-h-64">
              {CHAT_AGENTS.map(a => (
                <button
                  key={a.id}
                  onClick={() => { setActiveAgentId(a.id); setDropdownOpen(false) }}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-3 hover:bg-accent transition-all text-left',
                    a.id === activeAgentId && 'bg-accent'
                  )}
                >
                  <Avatar className="w-8 h-8 rounded-lg">
                    <AvatarFallback className="rounded-lg text-xs">{a.emoji}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-foreground">{a.alias}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{a.description}</p>
                  </div>
                  <Badge variant="outline" className={cn(
                    'text-[9px] px-1.5 py-0 h-4 shrink-0',
                    a.status === 'online' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                    a.status === 'busy' ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400' : ''
                  )}>
                    {a.status}
                  </Badge>
                </button>
              ))}
            </ScrollArea>
          </div>
        )}

        {/* Messages */}
        <ScrollArea className="flex-1">
          <div className="px-4 py-3 space-y-3">
            {messages.map(msg => (
              <div key={msg.id} className={cn('flex gap-2', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
                {msg.role === 'agent' && (
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/20 flex items-center justify-center shrink-0">
                    <Bot size={12} className="text-indigo-400" />
                  </div>
                )}
                <div className={cn(
                  'max-w-[75%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed',
                  msg.role === 'user'
                    ? 'bg-foreground text-background rounded-br-sm'
                    : 'bg-secondary border border-border text-foreground rounded-bl-sm'
                )}>
                  <p>{msg.text}</p>
                  <p className="text-[10px] opacity-40 mt-1.5 text-right">{msg.time}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/20 flex items-center justify-center shrink-0">
                  <Loader2 size={12} className="text-indigo-400 animate-spin" />
                </div>
                <div className="bg-secondary border border-border rounded-2xl rounded-bl-sm px-4 py-3">
                  <div className="flex gap-1">
                    {[0, 1, 2].map(i => (
                      <div
                        key={i}
                        className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce"
                        style={{ animationDelay: `${i * 150}ms` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </ScrollArea>

        {/* Input */}
        <div className="px-4 py-3 border-t border-border shrink-0 bg-card/50">
          <div className="flex gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') sendMessage() }}
              placeholder={`Pesan ke ${activeAgent.alias}…`}
              disabled={loading}
              className="flex-1 bg-secondary/50 border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/30 transition-all"
            />
            <Button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              size="icon"
              className="w-10 h-10 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 border-0 shrink-0 shadow-lg shadow-indigo-500/20"
            >
              <Send size={14} className="text-white" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
