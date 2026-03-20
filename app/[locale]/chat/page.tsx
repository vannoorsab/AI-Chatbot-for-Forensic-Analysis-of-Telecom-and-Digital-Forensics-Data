'use client'

import { useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Send, 
  Loader, 
  ShieldAlert, 
  Share2, 
  Database, 
  Zap, 
  Search,
  MessageSquare,
  ChevronRight
} from 'lucide-react'
import { api } from '@/lib/api'
import { useTranslations } from '@/lib/translations'

interface Message {
  id: number
  role: 'user' | 'ai'
  content: string
  timestamp: Date
}

export default function ChatPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const locale = (params.locale as string) || 'en'
  const caseId = searchParams.get('caseId')
  const t = useTranslations(locale)
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: 'ai',
      content: caseId 
        ? `System: Forensic intelligence focus initiated for Case ${caseId}. I have access to CDR, IPDR, and Tower Dump datasets. How can I assist with your investigation?`
        : 'Hello! I am the AI Case Management Assistant. I can help you analyze cases, review evidence, detect patterns, and provide investigative recommendations. What would you like to know?',
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSendMessage = async (customMessage?: string) => {
    const textToSend = customMessage || input
    if (!textToSend.trim() || loading) return

    const userMessage: Message = {
      id: Date.now(),
      role: 'user',
      content: textToSend,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    if (!customMessage) setInput('')
    setLoading(true)

    try {
      const response = await api.sendMessage(textToSend, caseId || undefined)
      
      const aiResponse: Message = {
        id: Date.now() + 1,
        role: 'ai',
        content: response.ai_response || "No response received from intelligence server.",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, aiResponse])
    } catch (error) {
      console.error('Chat error:', error)
      const aiResponse: Message = {
        id: Date.now() + 1,
        role: 'ai',
        content: "I'm having trouble connecting to the intelligence server. Please check if the backend is running.",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, aiResponse])
    } finally {
      setLoading(false)
    }
  }

  const quickActions = [
    { label: 'Analyze Leads', icon: <ShieldAlert className="w-4 h-4" />, query: 'Generate investigative leads for this case' },
    { label: 'Detect Patterns', icon: <Search className="w-4 h-4" />, query: 'Identify frequent interaction patterns' },
    { label: 'Case Summary', icon: <Database className="w-4 h-4" />, query: 'Provide a summary of forensic tokens' },
  ]

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-background">
      {/* Header Info */}
      {caseId && (
        <div className="bg-primary/10 px-6 py-3 border-b border-primary/20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-primary animate-pulse" />
            <span className="text-xs font-bold text-primary uppercase tracking-widest">Forensic Context: Case {caseId}</span>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-bold">
            <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 bg-green-500 rounded-full" /> CDR</span>
            <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 bg-blue-500 rounded-full" /> IPDR</span>
          </div>
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-auto p-6 space-y-6">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex flex-col gap-1 max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div
                className={`px-5 py-3 rounded-2xl shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-primary text-primary-foreground rounded-tr-none'
                    : 'bg-muted/50 text-foreground border border-border rounded-tl-none backdrop-blur-sm'
                }`}
              >
                <div className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</div>
              </div>
              <span className="text-[9px] font-bold text-muted-foreground uppercase opacity-50 px-1">
                {msg.role === 'user' ? 'Investigator' : 'AI Assistant'} • {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="px-5 py-3 border border-border bg-muted/30 rounded-2xl rounded-tl-none flex items-center gap-3">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]" />
                <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]" />
                <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" />
              </div>
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Processing Intelligence...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="border-t border-border p-6 bg-card/80 backdrop-blur-md">
        <div className="max-w-4xl mx-auto space-y-4">
          {/* Quick Actions */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
            {quickActions.map((action, i) => (
              <Button
                key={i}
                variant="outline"
                size="sm"
                onClick={() => handleSendMessage(action.query)}
                className="rounded-full flex-shrink-0 gap-2 border-border bg-background hover:bg-primary/5 hover:border-primary/30 transition-all text-xs font-semibold h-9 px-4"
                disabled={loading}
              >
                {action.icon}
                {action.label}
              </Button>
            ))}
          </div>

          <div className="flex gap-3">
            <div className="relative flex-1">
              <Input
                placeholder="Ask about patterns, leads, or specific targets..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !loading) {
                    handleSendMessage()
                  }
                }}
                disabled={loading}
                className="h-14 pl-12 pr-4 rounded-2xl border-border bg-background shadow-inner focus-visible:ring-primary/20"
              />
              <MessageSquare className="absolute left-4 top-4.5 w-5 h-5 text-muted-foreground opacity-30" />
            </div>
            <Button 
              onClick={() => handleSendMessage()} 
              disabled={loading || !input.trim()} 
              className="w-14 h-14 rounded-2xl shadow-lg shadow-primary/20 p-0"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
