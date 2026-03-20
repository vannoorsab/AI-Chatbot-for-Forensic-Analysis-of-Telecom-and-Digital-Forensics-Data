'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Search, Plus, ChevronRight, Loader2 } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useTranslations } from '@/lib/translations'
import { api } from '@/lib/api'

const statusConfig: Record<string, { label: string; className: string }> = {
  open: { label: 'Open', className: 'bg-blue-100 text-blue-800' },
  under_investigation: { label: 'Under Investigation', className: 'bg-yellow-100 text-yellow-800' },
  closed: { label: 'Closed', className: 'bg-green-100 text-green-800' },
  archived: { label: 'Archived', className: 'bg-gray-100 text-gray-800' },
}

const priorityConfig: Record<string, { label: string; className: string }> = {
  low: { label: 'Low', className: 'bg-green-50 text-green-700 border border-green-200' },
  medium: { label: 'Medium', className: 'bg-yellow-50 text-yellow-700 border border-yellow-200' },
  high: { label: 'High', className: 'bg-orange-50 text-orange-700 border border-orange-200' },
  critical: { label: 'Critical', className: 'bg-red-50 text-red-700 border border-red-200' },
}

import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

export default function CasesPage() {
  const params = useParams()
  const locale = (params.locale as string) || 'en'
  const t = useTranslations(locale)
  const [searchTerm, setSearchTerm] = useState('')
  const [cases, setCases] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [newCase, setNewCase] = useState({ name: '', description: '' })
  const [creating, setCreating] = useState(false)

  async function loadCases() {
    try {
      setLoading(true)
      const data = await api.getCases()
      setCases(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCases()
  }, [])

  const handleCreateCase = async () => {
    if (!newCase.name) return
    try {
      setCreating(true)
      await api.createCase(newCase)
      toast.success('Case created successfully')
      setIsCreateOpen(false)
      setNewCase({ name: '', description: '' })
      loadCases()
    } catch (error) {
      toast.error('Failed to create case')
    } finally {
      setCreating(false)
    }
  }

  const filteredCases = cases.filter(
    (c) =>
      (c.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.case_id || '').toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">{t('cases.title')}</h1>
          <p className="text-muted-foreground mt-2">Manage and track all case files</p>
        </div>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 px-6 py-6 rounded-xl font-bold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" />
              {t('cases.newCase')}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] rounded-2xl border-border">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">Initiate New Case</DialogTitle>
              <DialogDescription>
                Provide the core intelligence details for the new investigation.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-6">
              <div className="grid gap-2">
                <Label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Case Name</Label>
                <Input
                  id="name"
                  value={newCase.name}
                  onChange={(e) => setNewCase({ ...newCase, name: e.target.value })}
                  placeholder="e.g. Operation Alpha"
                  className="rounded-xl border-border bg-muted/30 h-12"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Description</Label>
                <textarea
                  id="description"
                  value={newCase.description}
                  onChange={(e) => setNewCase({ ...newCase, description: e.target.value })}
                  placeholder="Summary of case intelligence..."
                  className="flex min-h-[100px] w-full rounded-xl border border-border bg-muted/30 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>
            </div>
            <DialogFooter>
              <Button 
                onClick={handleCreateCase} 
                className="w-full h-12 rounded-xl font-bold"
                disabled={creating || !newCase.name}
              >
                {creating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                {creating ? 'Creating...' : 'Initialize Case'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search Bar */}
      <Card className="p-4 mb-6 border border-border">
        <div className="flex items-center gap-2">
          <Search className="w-5 h-5 text-muted-foreground" />
          <Input
            placeholder={t('common.search')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border-0 bg-transparent focus-visible:ring-0"
          />
        </div>
      </Card>

      <div className="space-y-4">
        {loading ? (
          <p className="text-center text-muted-foreground">{t('common.loading')}</p>
        ) : filteredCases.length > 0 ? (
          filteredCases.map((c) => (
            <Card key={c.id} className="p-6 border border-border hover:border-primary transition-colors cursor-pointer">
              <Link href={`/${locale}/cases/${c.id}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-foreground">{c.name}</h3>
                      <Badge variant="outline" className="text-xs">
                        {c.case_id}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{c.description?.substring(0, 100) || 'No description'}</p>
                    <div className="flex items-center gap-4 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">Status:</span>
                        <Badge className={statusConfig[c.status || 'open']?.className || statusConfig.open.className}>
                          {statusConfig[c.status || 'open']?.label || 'Open'}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">Priority:</span>
                        <Badge className={priorityConfig[c.priority || 'medium']?.className || priorityConfig.medium.className}>
                          {priorityConfig[c.priority || 'medium']?.label || 'Medium'}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">Officer:</span>
                        <span className="text-xs font-medium text-foreground">{c.officers?.[0]?.name || 'Unassigned'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">Created:</span>
                        <span className="text-xs font-medium text-foreground">{new Date(c.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                </div>
              </Link>
            </Card>
          ))
        ) : (
          <Card className="p-8 text-center border border-border">
            <p className="text-muted-foreground">{t('cases.noResults')}</p>
          </Card>
        )}
      </div>
    </div>
  )
}
