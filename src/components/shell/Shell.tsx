'use client'
import { useState } from 'react'
import { Topbar } from './Topbar'
import { Nav } from './Nav'
import { Toasts } from './Toasts'
import { Router } from './Router'
import { ChatPanel } from './ChatPanel'
import { useOpenClaw } from '@/hooks/useOpenClaw'

function AnimatedBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Gradient Orbs */}
      <div 
        className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-20 blur-3xl animate-float"
        style={{ 
          background: 'radial-gradient(circle, oklch(0.50 0.25 260) 0%, transparent 70%)',
        }}
      />
      <div 
        className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-15 blur-3xl animate-float animate-float-delay-1"
        style={{ 
          background: 'radial-gradient(circle, oklch(0.50 0.18 150) 0%, transparent 70%)',
        }}
      />
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-10 blur-3xl animate-float animate-float-delay-2"
        style={{ 
          background: 'radial-gradient(circle, oklch(0.50 0.25 300) 0%, transparent 70%)',
        }}
      />
      
      {/* Grid Pattern */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(oklch(0.50 0 0) 1px, transparent 1px),
            linear-gradient(90deg, oklch(0.50 0 0) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />
      
      {/* Noise Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />
      
      {/* Scan Lines Effect */}
      <div 
        className="absolute inset-0 opacity-[0.01]"
        style={{
          backgroundImage: `repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            oklch(1 0 0 / 0.03) 2px,
            oklch(1 0 0 / 0.03) 4px
          )`,
        }}
      />
    </div>
  )
}

export function Shell() {
  const [chatOpen, setChatOpen] = useState(false)
  useOpenClaw()
  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden relative">
      {/* Animated Background */}
      <AnimatedBackground />
      
      {/* Main Content */}
      <div className="relative z-10 flex flex-col h-full">
        <Topbar />
        <div className="flex flex-1 overflow-hidden">
          <Nav onChatOpen={() => setChatOpen(true)} />
          <div className="flex-1 overflow-hidden">
            <Router />
          </div>
        </div>
        <Toasts />
        <ChatPanel open={chatOpen} onClose={() => setChatOpen(false)} />
      </div>
    </div>
  )
}
