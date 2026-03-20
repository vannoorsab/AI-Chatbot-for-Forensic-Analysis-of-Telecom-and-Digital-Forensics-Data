'use client'

import { useState, useRef } from 'react'
import { 
  Send, 
  Loader, 
  ShieldAlert, 
  Database, 
  Zap, 
  Search,
  MessageSquare,
  Upload,
  X
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { api } from '@/lib/api'
import { useTranslations } from '@/lib/translations'

interface Message {
  id: number
  role: 'user' | 'ai'
  content: string
  timestamp: Date
}

interface CaseChatProps {
  caseId: string | number
  caseName?: string
  initialMessages?: Message[]
}

export default function CaseChat({ caseId, caseName, initialMessages = [] }: CaseChatProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages.length > 0 ? initialMessages : [
    {
      id: 1,
      role: 'ai',
      content: `I am your forensic assistant for **${caseName || 'this case'}**. You can ask me about investigative leads, patterns, or upload more CDR/IPDR data directly here.`,
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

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
      const response = await api.sendMessage(textToSend, caseId.toString())
      const aiResponse: Message = {
        id: Date.now() + 1,
        role: 'ai',
        content: response.ai_response || "No response received.",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, aiResponse])
    } catch (error) {
      console.error('Chat error:', error)
      setMessages((prev) => [...prev, {
        id: Date.now() + 1,
        role: 'ai',
        content: "I'm having trouble connecting to the intelligence server.",
        timestamp: new Date(),
      }])
    } finally {
      setLoading(false)
    }
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setUploading(true)
    const userMessage: Message = {
      id: Date.now(),
      role: 'user',
      content: `Uploading forensic file: ${file.name}...`,
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, userMessage])

    try {
      await api.uploadFile(Number(caseId), file)
      const aiResponse: Message = {
        id: Date.now() + 1,
        role: 'ai',
        content: `File **${file.name}** has been processed successfully. I've updated the leads and network patterns. What would you like to investigate first?`,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, aiResponse])
    } catch (error) {
      console.error('Upload error:', error)
      setMessages((prev) => [...prev, {
        id: Date.now() + 1,
        role: 'ai',
        content: `Error uploading ${file.name}. Please ensure it's a valid CSV or Excel file.`,
        timestamp: new Date(),
      }])
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const quickActions = [
    { label: 'Leads', icon: <ShieldAlert className="w-3 h-3" />, query: 'Generate investigative leads' },
    { label: 'Patterns', icon: <Search className="w-3 h-3" />, query: 'Show interaction patterns' },
  ]

  return (
    <div className="flex flex-col h-[600px] border border-border rounded-2xl overflow-hidden bg-card/30 backdrop-blur-md">
      {/* Messages */}
      <div className="flex-1 overflow-auto p-4 space-y-4 scrollbar-thin">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] px-4 py-2 rounded-2xl text-sm ${
              msg.role === 'user' 
                ? 'bg-primary text-primary-foreground rounded-tr-none' 
                : 'bg-muted/50 border border-border rounded-tl-none'
            }`}>
              <div className="whitespace-pre-wrap">{msg.content}</div>
              <div className="text-[10px] opacity-50 mt-1">
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
        {(loading || uploading) && (
          <div className="flex justify-start">
            <div className="px-4 py-2 bg-muted/30 rounded-2xl rounded-tl-none border border-border flex items-center gap-2">
              <Loader className="w-3 h-3 animate-spin" />
              <span className="text-[10px] font-bold uppercase tracking-widest animate-pulse">
                {uploading ? 'Processing Data...' : 'Thinking...'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="px-4 py-2 border-t border-border flex gap-2 bg-muted/10">
        {quickActions.map((action, i) => (
          <Button 
            key={i} 
            variant="ghost" 
            size="sm" 
            className="h-7 px-3 text-[10px] font-bold gap-1.5 rounded-full border border-border/50 hover:bg-primary/5"
            onClick={() => handleSendMessage(action.query)}
            disabled={loading || uploading}
          >
            {action.icon}
            {action.label}
          </Button>
        ))}
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border bg-card/50">
        <div className="flex gap-2">
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            onChange={handleFileUpload}
            accept=".csv,.xlsx,.xls"
          />
          <Button 
            variant="outline" 
            size="icon" 
            className="rounded-xl flex-shrink-0"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading || uploading}
          >
            <Upload className="w-4 h-4" />
          </Button>
          <div className="relative flex-1">
            <Input
              placeholder="Ask a question..."
              className="pr-10 rounded-xl"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              disabled={loading || uploading}
            />
            <Button 
              variant="ghost" 
              size="icon" 
              className="absolute right-1 top-1 h-8 w-8 rounded-lg"
              onClick={() => handleSendMessage()}
              disabled={loading || uploading || !input.trim()}
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
