'use client'

import { useParams } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Search, AlertCircle, Zap, TrendingUp, CheckCircle } from 'lucide-react'
import { useState } from 'react'
import { useTranslations } from '@/lib/translations'

const mockAlerts = [
  {
    id: 1,
    caseId: 'CASE-001',
    type: 'pattern_match',
    severity: 'critical',
    message: 'Suspect vehicle matches 3 other robberies in the region',
    action: 'Cross-reference with vehicle theft database and expand search radius',
    created: '2026-03-19',
    resolved: null,
  },
  {
    id: 2,
    caseId: 'CASE-001',
    type: 'unusual_activity',
    severity: 'high',
    message: 'Unusual financial transactions detected at suspect locations',
    action: 'Monitor bank accounts and flag suspicious transfers',
    created: '2026-03-18',
    resolved: null,
  },
  {
    id: 3,
    caseId: 'CASE-002',
    type: 'lead_generated',
    severity: 'high',
    message: 'Recent sighting reported 2 miles from last known location',
    action: 'Dispatch patrol units to grid search area',
    created: '2026-03-17',
    resolved: null,
  },
  {
    id: 4,
    caseId: 'CASE-003',
    type: 'pattern_match',
    severity: 'critical',
    message: 'Vehicle theft pattern matches MO from 2-year-old cold case',
    action: 'Review cold case files and interview previous suspects',
    created: '2026-03-15',
    resolved: null,
  },
  {
    id: 5,
    caseId: 'CASE-004',
    type: 'critical_evidence',
    severity: 'high',
    message: 'Documents match specifications from organized crime network',
    action: 'Escalate to federal authorities and organized crime task force',
    created: '2026-03-12',
    resolved: null,
  },
  {
    id: 6,
    caseId: 'CASE-005',
    type: 'resolved',
    severity: 'medium',
    message: 'Suspect vehicle identified and located at repair shop',
    action: 'No further action required',
    created: '2026-03-10',
    resolved: '2026-03-11',
  },
]

const typeConfig: Record<string, { icon: React.ReactNode; label: string }> = {
  pattern_match: { icon: <TrendingUp className="w-4 h-4" />, label: 'Pattern Match' },
  unusual_activity: { icon: <AlertCircle className="w-4 h-4" />, label: 'Unusual Activity' },
  lead_generated: { icon: <Zap className="w-4 h-4" />, label: 'Lead Generated' },
  critical_evidence: { icon: <AlertCircle className="w-4 h-4" />, label: 'Critical Evidence' },
  resolved: { icon: <CheckCircle className="w-4 h-4" />, label: 'Case Resolved' },
}

const severityConfig: Record<string, { label: string; className: string }> = {
  low: { label: 'Low', className: 'bg-green-100 text-green-800' },
  medium: { label: 'Medium', className: 'bg-yellow-100 text-yellow-800' },
  high: { label: 'High', className: 'bg-orange-100 text-orange-800' },
  critical: { label: 'Critical', className: 'bg-red-100 text-red-800' },
}

export default function AlertsPage() {
  const params = useParams()
  const locale = (params.locale as string) || 'en'
  const t = useTranslations(locale)
  const [searchTerm, setSearchTerm] = useState('')

  const filteredAlerts = mockAlerts.filter(
    (a) =>
      a.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.caseId.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">{t('alerts.title')}</h1>
        <p className="text-muted-foreground mt-2">Monitor AI-generated alerts and insights</p>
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

      {/* Alerts List */}
      <div className="space-y-4">
        {filteredAlerts.length > 0 ? (
          filteredAlerts.map((a) => (
            <Card
              key={a.id}
              className={`p-6 border transition-colors cursor-pointer ${
                a.resolved ? 'border-green-200 bg-green-50' : 'border-border hover:border-primary'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  {typeConfig[a.type]?.icon || <AlertCircle className="w-5 h-5" />}
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-foreground">{typeConfig[a.type]?.label || a.type}</span>
                      <Badge className={severityConfig[a.severity].className}>
                        {severityConfig[a.severity].label}
                      </Badge>
                    </div>
                    <span className="text-xs text-muted-foreground">{a.caseId}</span>
                  </div>
                </div>
                {a.resolved && (
                  <Badge className="bg-green-100 text-green-800">Resolved {a.resolved}</Badge>
                )}
              </div>

              <p className="text-sm font-medium text-foreground mb-3">{a.message}</p>

              <div className="bg-muted/50 rounded p-3 mb-3">
                <p className="text-xs font-semibold text-foreground mb-1">Recommended Action:</p>
                <p className="text-sm text-muted-foreground">{a.action}</p>
              </div>

              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Created: {a.created}</span>
                <span>{a.resolved ? 'Status: Resolved' : 'Status: Active'}</span>
              </div>
            </Card>
          ))
        ) : (
          <Card className="p-8 text-center border border-border">
            <p className="text-muted-foreground">{t('alerts.noResults')}</p>
          </Card>
        )}
      </div>
    </div>
  )
}
