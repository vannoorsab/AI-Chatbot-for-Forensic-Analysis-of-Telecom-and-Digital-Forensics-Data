'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { 
  Calendar, 
  User, 
  ShieldAlert, 
  Database, 
  Share2, 
  Download,
  AlertTriangle,
  History,
  Zap,
  Search,
  ChevronRight,
  MessageSquare,
  FileText,
  Loader2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { api } from '@/lib/api'
import { useTranslations } from '@/lib/translations'
import { DataUpload } from '@/components/data-upload'
import { NetworkGraph } from '@/components/network-graph'
import CaseChat from '@/components/case-chat'
import { toast } from 'sonner'

export default function CaseDetailPage() {
  const params = useParams()
  const locale = (params.locale as string) || 'en'
  const id = params.id as string
  const t = useTranslations(locale)
  
  const [caseData, setCaseData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [downloading, setDownloading] = useState(false)

  const fetchDetails = async () => {
    try {
      setLoading(true)
      const data = await api.getCase(id)
      setCaseData(data)
      setError(null)
    } catch (err) {
      console.error(err)
      setError("Failed to load case details. Please ensure the backend is connected.")
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadReport = async () => {
    try {
      setDownloading(true)
      toast.info('Generating intelligence report...')
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
      const response = await fetch(`${apiUrl}/api/report/${id}`, { cache: 'no-store' })
      if (!response.ok) throw new Error('Report generation failed')

      
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `Case_Report_${id}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      toast.success('Report downloaded successfully')
    } catch (err) {
      console.error(err)
      toast.error('Failed to download report')
    } finally {
      setDownloading(false)
    }
  }

  useEffect(() => {
    fetchDetails()
  }, [id])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-100px)]">
        <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground animate-pulse text-sm">Synchronizing case data...</p>
      </div>
    )
  }

  if (error || !caseData) {
    return (
      <div className="p-8 flex flex-col items-center justify-center text-center max-w-2xl mx-auto h-[calc(100vh-100px)]">
        <div className="p-4 bg-red-100 dark:bg-red-900/30 rounded-full mb-6">
          <AlertTriangle className="w-12 h-12 text-red-600 dark:text-red-400" />
        </div>
        <h2 className="text-2xl font-bold text-foreground">Intelligence Sync Failed</h2>
        <p className="text-muted-foreground mt-4 mb-8">
          The system was unable to retrieve details for case {id}. This might happen if the case was deleted or if the server is offline.
        </p>
        <Button onClick={() => fetchDetails()} className="px-8 py-6 rounded-xl font-bold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-primary/20">
          Retry Sync
        </Button>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Case Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-border">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="px-3 py-1 text-xs font-bold tracking-widest bg-primary/5 text-primary border-primary/20">
              {caseData.case_id}
            </Badge>
            <Badge className="bg-orange-500/10 text-orange-500 border border-orange-500/20 px-3 py-1 text-xs font-bold">
              {caseData.status || 'Active'}
            </Badge>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground">{caseData.name}</h1>
          <p className="text-muted-foreground text-lg max-w-3xl leading-relaxed">
            {caseData.description || 'No case intelligence summary available.'}
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            className="gap-2 rounded-xl h-11 border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 transition-all shadow-sm"
            onClick={() => setActiveTab('chat')}
          >
            <Zap className="w-4 h-4" />
            Intelligence Bot
          </Button>
          <Button 
            variant="outline" 
            className="gap-2 rounded-xl h-11 border-border bg-muted/30"
            onClick={handleDownloadReport}
            disabled={downloading}
          >
            {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Report
          </Button>
          <Button 
            className="gap-2 h-11 px-6 rounded-xl font-bold shadow-lg shadow-primary/20"
            onClick={() => toast.info('Exporting forensic data package...')}
          >
            <Share2 className="w-4 h-4" />
            Export Intel
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Intel Column */}
        <div className="lg:col-span-2 space-y-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="bg-muted/50 p-1 rounded-2xl h-14 w-full justify-start gap-1 backdrop-blur-sm border border-border overflow-x-auto scrollbar-none">
              <TabsTrigger value="overview" className="rounded-xl px-6 h-full data-[state=active]:bg-background data-[state=active]:shadow-sm font-bold transition-all whitespace-nowrap">
                Overview
              </TabsTrigger>
              <TabsTrigger value="chat" className="rounded-xl px-6 h-full data-[state=active]:bg-background data-[state=active]:shadow-sm font-bold transition-all whitespace-nowrap">
                <MessageSquare className="w-4 h-4 mr-2" />
                Intelligence Bot
              </TabsTrigger>
              <TabsTrigger value="leads" className="rounded-xl px-6 h-full data-[state=active]:bg-background data-[state=active]:shadow-sm font-bold transition-all whitespace-nowrap">
                Leads
              </TabsTrigger>
              <TabsTrigger value="network" className="rounded-xl px-6 h-full data-[state=active]:bg-background data-[state=active]:shadow-sm font-bold transition-all whitespace-nowrap">
                Network
              </TabsTrigger>
              <TabsTrigger value="history" className="rounded-xl px-6 h-full data-[state=active]:bg-background data-[state=active]:shadow-sm font-bold transition-all whitespace-nowrap">
                Registry
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="mt-6 space-y-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card className="p-4 bg-muted/20 border-border">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Total Records</p>
                  <p className="text-2xl font-bold text-foreground">{caseData.analysis?.summary?.total_calls || 0}</p>
                </Card>
                <Card className="p-4 bg-primary/5 border-primary/10">
                  <p className="text-[10px] font-bold text-primary uppercase tracking-wider mb-1">Unique Targets</p>
                  <p className="text-2xl font-bold text-primary">{caseData.analysis?.summary?.unique_callers || 0}</p>
                </Card>
                <Card className="p-4 bg-orange-500/5 border-orange-500/10">
                  <p className="text-[10px] font-bold text-orange-500 uppercase tracking-wider mb-1">High Risk Leads</p>
                  <p className="text-2xl font-bold text-orange-500">{caseData.analysis?.leads?.length || 0}</p>
                </Card>
              </div>

              {/* Risk Summary Table */}
              <Card className="overflow-hidden border border-border rounded-2xl shadow-sm">
                <div className="p-5 border-b border-border bg-muted/30 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <ShieldAlert className="w-5 h-5 text-orange-500" />
                    <h3 className="font-bold text-foreground">High Risk Intelligence</h3>
                  </div>
                  <Badge className="bg-primary/10 text-primary border-none">
                    Top Priority
                  </Badge>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted/10">
                      <tr>
                        <th className="text-left p-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">Target Number</th>
                        <th className="text-right p-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">Risk Index</th>
                        <th className="text-right p-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">Contacts</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {caseData.analysis?.risk_scores?.slice(0, 5).map((risk: any, i: number) => (
                        <tr key={i} className="hover:bg-muted/30 transition-colors">
                          <td className="p-4">
                            <span className="font-mono text-sm font-bold text-foreground">{risk.calling_number}</span>
                          </td>
                          <td className="p-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-orange-500 rounded-full" 
                                  style={{ width: `${risk.score}%` }} 
                                />
                              </div>
                              <span className="text-sm font-bold text-orange-500">{risk.score}</span>
                            </div>
                          </td>
                          <td className="p-4 text-right">
                            <span className="text-sm text-foreground">{risk.unique_contacts}</span>
                          </td>
                        </tr>
                      ))}
                      {!caseData.analysis?.risk_scores?.length && (
                        <tr>
                          <td colSpan={3} className="p-12 text-center">
                            <p className="text-muted-foreground text-sm">No forensic analysis performed yet.</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>

              {/* Data Ingestion Module */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 px-2">
                  <Database className="w-4 h-4 text-primary" />
                  <h3 className="font-bold text-foreground">Data Ingestion</h3>
                </div>
                <DataUpload caseId={caseData.id} onUploadSuccess={fetchDetails} />
              </div>
            </TabsContent>

            <TabsContent value="chat" className="mt-6">
              <CaseChat caseId={caseData.id} caseName={caseData.name} />
            </TabsContent>

            <TabsContent value="leads" className="mt-6 space-y-4">
              {caseData.analysis?.leads?.length > 0 ? (
                caseData.analysis.leads.map((lead: any, i: number) => (
                  <Card key={i} className="p-5 border border-border flex items-start justify-between gap-4 hover:border-primary/30 transition-all bg-card/50">
                    <div className="flex gap-4">
                      <div className={`p-3 rounded-xl flex-shrink-0 ${lead.priority === 'High' ? 'bg-red-500/10 text-red-500' : 'bg-orange-500/10 text-orange-500'}`}>
                        <ShieldAlert className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold text-foreground">{lead.target}</h4>
                          <Badge variant="outline" className="text-[10px] font-bold uppercase">{lead.priority} Priority</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">{lead.reason}</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" className="text-primary font-bold gap-1 text-xs px-2 h-8">
                      Focus <ChevronRight className="w-3 h-3" />
                    </Button>
                  </Card>
                ))
              ) : (
                <Card className="p-12 text-center border-dashed border-2 border-border bg-muted/10">
                  <Search className="w-12 h-12 text-muted-foreground mb-4 opacity-20 mx-auto" />
                  <h3 className="text-lg font-semibold text-foreground opacity-60">No Specific Leads Detected</h3>
                  <p className="text-sm text-muted-foreground mt-2">Upload more data to reveal deeper investigative patterns.</p>
                </Card>
              )}
            </TabsContent>
            
            <TabsContent value="network" className="mt-6">
              <NetworkGraph data={caseData.analysis?.network} />
            </TabsContent>

            <TabsContent value="history" className="mt-6">
              {caseData.analysis?.filename ? (
                <div className="space-y-4">
                  <Card className="p-5 border border-border flex items-center justify-between gap-4 hover:border-primary/30 transition-all bg-card/50">
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-xl flex-shrink-0 bg-primary/10 text-primary">
                        <Database className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold text-foreground">Forensic Dataset Ingestion</h4>
                          <Badge variant="outline" className="text-[10px] font-bold uppercase bg-muted/50">System Logs</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          Processed file <span className="font-mono text-primary font-bold">{caseData.analysis.filename}</span> safely into the intelligence engine.
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-foreground">{new Date(caseData.analysis.timestamp).toLocaleDateString()}</p>
                      <p className="text-xs text-muted-foreground">{new Date(caseData.analysis.timestamp).toLocaleTimeString()}</p>
                    </div>
                  </Card>
                </div>
              ) : (
                <Card className="p-12 text-center border-dashed border-2 border-border bg-muted/10">
                  <History className="w-12 h-12 text-muted-foreground mb-4 opacity-20 mx-auto" />
                  <h3 className="text-lg font-semibold text-foreground opacity-60">Audit Trail</h3>
                  <p className="text-sm text-muted-foreground mt-2">Historical case modifications will appear here.</p>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Intelligence Sidebar */}
        <div className="space-y-6">
          <Card className="p-6 border border-border rounded-2xl shadow-sm space-y-6">
            <h3 className="font-bold text-foreground flex items-center gap-2">
              <User className="w-4 h-4 text-primary" />
              Assigned Unit
            </h3>
            
            <div className="space-y-4">
              {caseData.officers?.[0] ? (
                <div className="flex items-center gap-4 p-4 rounded-xl bg-muted/30 border border-border">
                  <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center text-primary font-extrabold shadow-inner">
                    {caseData.officers[0].name[0]}
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground text-sm">{caseData.officers[0].name}</h4>
                    <p className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase mt-0.5">
                      {caseData.officers[0].role || 'Lead Investigator'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-muted-foreground p-4 bg-muted/20 rounded-xl italic">
                  No investigator assigned yet.
                </div>
              )}
              
              <Button 
                variant="ghost" 
                className="w-full text-xs font-bold text-primary hover:bg-primary/5 rounded-xl underline decoration-primary/20 underline-offset-4"
                onClick={() => toast.info('Personnel assignment module opening...')}
              >
                Assign Additional Personnel
              </Button>
            </div>
          </Card>

          <Card className="p-6 border border-border rounded-2xl shadow-sm space-y-6">
            <h3 className="font-bold text-foreground flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              Case Timeline
            </h3>
            <div className="space-y-6 relative before:absolute before:inset-y-0 before:left-3.5 before:w-px before:bg-border px-1">
              <div className="flex gap-4 relative">
                <div className="w-7 h-7 rounded-full bg-background border-2 border-primary flex-shrink-0 z-10" />
                <div className="pt-0.5">
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Initialization</p>
                  <p className="text-sm font-bold text-foreground mt-1">Case folder generated</p>
                </div>
              </div>
              <div className="flex gap-4 relative opacity-50">
                <div className="w-7 h-7 rounded-full bg-muted border border-border flex-shrink-0 z-10" />
                <div className="pt-0.5">
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Metadata Sync</p>
                  <p className="text-sm font-bold text-foreground mt-1">Details updated from HQ</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
