'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useTranslations } from '@/lib/translations'
import { api } from '@/lib/api'

// Mock data for complex charts
const caseTypeData = [
  { name: 'Robbery', value: 18, color: '#ef4444' },
  { name: 'Theft', value: 22, color: '#f97316' },
  { name: 'Fraud', value: 15, color: '#eab308' },
  { name: 'Missing Person', value: 12, color: '#3b82f6' },
  { name: 'Traffic', value: 16, color: '#8b5cf6' },
]

const monthlyTrendData = [
  { month: 'Jan', opened: 8, closed: 5, active: 15 },
  { month: 'Feb', opened: 10, closed: 7, active: 18 },
  { month: 'Mar', opened: 12, closed: 8, active: 22 },
  { month: 'Apr', opened: 11, closed: 9, active: 24 },
  { month: 'May', opened: 9, closed: 6, active: 27 },
  { month: 'Jun', opened: 7, closed: 8, active: 26 },
]

const resolutionTimeData = [
  { category: '0-7 days', cases: 12, color: '#10b981' },
  { category: '7-14 days', cases: 18, color: '#3b82f6' },
  { category: '14-30 days', cases: 25, color: '#f59e0b' },
  { category: '30+ days', cases: 28, color: '#ef4444' },
]

const officerPerformance = [
  { name: 'Officer Smith', solved: 12, active: 8 },
  { name: 'Officer Johnson', solved: 10, active: 6 },
  { name: 'Detective Chen', solved: 15, active: 5 },
  { name: 'Officer Wilson', solved: 9, active: 7 },
  { name: 'Officer Brown', solved: 8, active: 4 },
]

const detectedPatterns = [
  {
    id: 1,
    name: 'Vehicle Theft Ring - North District',
    confidence: 0.82,
    cases: 5,
    risk: 'Critical',
  },
  {
    id: 2,
    name: 'Organized Crime Network',
    confidence: 0.78,
    cases: 6,
    risk: 'High',
  },
  {
    id: 3,
    name: 'Counterfeit Document Fraud',
    confidence: 0.71,
    cases: 4,
    risk: 'High',
  },
  {
    id: 4,
    name: 'Retail Theft Cluster',
    confidence: 0.64,
    cases: 3,
    risk: 'Medium',
  },
]

export default function AnalyticsPage() {
  const params = useParams()
  const locale = (params.locale as string) || 'en'
  const t = useTranslations(locale)
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadStats() {
      try {
        const data = await api.getAnalyticsSummary()
        setStats(data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadStats()
  }, [])

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">{t('analytics.title')}</h1>
        <p className="text-muted-foreground mt-2">Analyze trends, patterns, and case statistics</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
        <Card className="p-6 border border-border house-shadow-sm">
          <div className="text-sm text-muted-foreground">{t('dashboard.totalCases')}</div>
          <div className="text-3xl font-bold text-foreground mt-2">{loading ? '...' : stats?.total_cases || 0}</div>
          <div className="text-xs text-muted-foreground mt-2">All time cases</div>
        </Card>
        <Card className="p-6 border border-border house-shadow-sm">
          <div className="text-sm text-muted-foreground">Closed Cases</div>
          <div className="text-3xl font-bold text-green-600 mt-2">35</div>
          <div className="text-xs text-green-600 mt-2">42% resolution rate</div>
        </Card>
        <Card className="p-6 border border-border house-shadow-sm">
          <div className="text-sm text-muted-foreground">Active Cases</div>
          <div className="text-3xl font-bold text-blue-600 mt-2">{loading ? '...' : (stats?.total_cases || 0)}</div>
          <div className="text-xs text-blue-600 mt-2">Under investigation</div>
        </Card>
        <Card className="p-6 border border-border house-shadow-sm">
          <div className="text-sm text-muted-foreground">Active Alerts</div>
          <div className="text-3xl font-bold text-orange-600 mt-2">{loading ? '...' : stats?.active_alerts || 0}</div>
          <div className="text-xs text-orange-600 mt-2">Requiring review</div>
        </Card>
        <Card className="p-6 border border-border house-shadow-sm">
          <div className="text-sm text-muted-foreground">Patterns Found</div>
          <div className="text-3xl font-bold text-purple-600 mt-2">4</div>
          <div className="text-xs text-purple-600 mt-2">Active patterns</div>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Case Type Distribution */}
        <Card className="p-6 border border-border">
          <h2 className="text-lg font-semibold text-foreground mb-6">{t('analytics.casesByType')}</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={caseTypeData} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value}`} outerRadius={100} dataKey="value">
                {caseTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Monthly Trend */}
        <Card className="p-6 border border-border">
          <h2 className="text-lg font-semibold text-foreground mb-6">Case Trend (6 Months)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="opened" stroke="#10b981" strokeWidth={2} />
              <Line type="monotone" dataKey="closed" stroke="#8b5cf6" strokeWidth={2} />
              <Line type="monotone" dataKey="active" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Resolution Time Distribution */}
        <Card className="p-6 border border-border">
          <h2 className="text-lg font-semibold text-foreground mb-6">Resolution Time Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={resolutionTimeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="category" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip />
              <Bar dataKey="cases" fill="#3b82f6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Officer Performance */}
        <Card className="p-6 border border-border">
          <h2 className="text-lg font-semibold text-foreground mb-6">Officer Performance</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={officerPerformance} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" stroke="#9ca3af" />
              <YAxis dataKey="name" type="category" stroke="#9ca3af" width={120} />
              <Tooltip />
              <Legend />
              <Bar dataKey="solved" fill="#10b981" />
              <Bar dataKey="active" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Detected Patterns Table */}
      <Card className="p-6 border border-border">
        <h2 className="text-lg font-semibold text-foreground mb-6">{t('analytics.patterns')}</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Pattern</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Linked Cases</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Confidence</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Risk Level</th>
              </tr>
            </thead>
            <tbody>
              {detectedPatterns.map((pattern) => (
                <tr key={pattern.id} className="border-b border-border hover:bg-muted/50">
                  <td className="py-3 px-4 text-sm font-medium text-foreground">{pattern.name}</td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">{pattern.cases} cases</td>
                  <td className="py-3 px-4 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-green-500"
                          style={{ width: `${pattern.confidence * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-foreground">{(pattern.confidence * 100).toFixed(0)}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <Badge
                      className={
                        pattern.risk === 'Critical'
                          ? 'bg-red-100 text-red-800'
                          : pattern.risk === 'High'
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-yellow-100 text-yellow-800'
                      }
                    >
                      {pattern.risk}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
