'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Search, FileText, Package, HardDrive, Zap } from 'lucide-react'
import { useTranslations } from '@/lib/translations'
import { api } from '@/lib/api'

const typeConfig: Record<string, { icon: React.ReactNode; label: string }> = {
  video: { icon: <Package className="w-4 h-4" />, label: 'Video' },
  forensic: { icon: <Zap className="w-4 h-4" />, label: 'Forensic' },
  document: { icon: <FileText className="w-4 h-4" />, label: 'Document' },
  gps_data: { icon: <HardDrive className="w-4 h-4" />, label: 'GPS Data' },
  physical: { icon: <Package className="w-4 h-4" />, label: 'Physical' },
}

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'bg-gray-100 text-gray-800' },
  processing: { label: 'Processing', className: 'bg-blue-100 text-blue-800' },
  completed: { label: 'Completed', className: 'bg-green-100 text-green-800' },
  error: { label: 'Error', className: 'bg-red-100 text-red-800' },
}

export default function EvidencePage() {
  const params = useParams()
  const locale = (params.locale as string) || 'en'
  const t = useTranslations(locale)
  const [searchTerm, setSearchTerm] = useState('')
  const [evidence, setEvidence] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadEvidence() {
      try {
        const data = await api.getEvidence()
        setEvidence(data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadEvidence()
  }, [])

  const filteredEvidence = evidence.filter(
    (e: any) =>
      (e.name || e.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (e.case_id || '').toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">{t('evidence.title')}</h1>
        <p className="text-muted-foreground mt-2">Track and manage physical and digital evidence</p>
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

      {/* Evidence Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <p className="col-span-full text-center text-muted-foreground">{t('common.loading')}</p>
        ) : filteredEvidence.length > 0 ? (
          filteredEvidence.map((e: any) => (
            <Card key={e.id} className="p-6 border border-border hover:border-primary transition-colors cursor-pointer">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  {typeConfig[e.type?.toLowerCase()]?.icon || <Package className="w-5 h-5 text-primary" />}
                  <span className="text-sm font-medium text-foreground">{typeConfig[e.type?.toLowerCase()]?.label || e.type}</span>
                </div>
                <Badge className={statusConfig[e.status?.toLowerCase()]?.className || statusConfig.pending.className}>
                  {statusConfig[e.status?.toLowerCase()]?.label || e.status}
                </Badge>
              </div>
              <h3 className="font-semibold text-foreground mb-2 truncate">{e.name || e.description}</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Case ID:</span>
                  <span className="font-medium text-foreground">{e.case_id}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Location:</span>
                  <span className="font-medium text-foreground text-right">{e.location || 'Central Vault'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Date:</span>
                  <span className="font-medium text-foreground">{e.date || 'N/A'}</span>
                </div>
              </div>
            </Card>
          ))
        ) : (
          <Card className="col-span-full p-8 text-center border border-border">
            <p className="text-muted-foreground">{t('evidence.noResults')}</p>
          </Card>
        )}
      </div>
    </div>
  )
}
