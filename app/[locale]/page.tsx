'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { useTranslations } from '@/lib/translations'
import { useParams } from 'next/navigation'
import { api } from '@/lib/api'

// Temporary mock data for charts until API supports them
const caseData = [
  { name: 'Mon', cases: 4 },
  { name: 'Tue', cases: 3 },
  { name: 'Wed', cases: 2 },
  { name: 'Thu', cases: 5 },
  { name: 'Fri', cases: 4 },
  { name: 'Sat', cases: 3 },
  { name: 'Sun', cases: 2 },
]

const priorityData = [
  { name: 'Low', value: 15, color: '#3b82f6' },
  { name: 'Medium', value: 25, color: '#f59e0b' },
  { name: 'High', value: 35, color: '#ef4444' },
  { name: 'Critical', value: 8, color: '#8b5cf6' },
]

const statusData = [
  { name: 'Open', value: 12, color: '#10b981' },
  { name: 'Investigation', value: 28, color: '#3b82f6' },
  { name: 'Closed', value: 35, color: '#6b7280' },
  { name: 'Archived', value: 8, color: '#9ca3af' },
]

export default function Dashboard() {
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
        <h1 className="text-3xl font-bold text-foreground">{t('dashboard.welcome')}</h1>
        <p className="text-muted-foreground mt-2">{t('dashboard.overview')}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card className="p-6 border border-border">
          <div className="text-sm text-muted-foreground">{t('dashboard.totalCases')}</div>
          <div className="text-3xl font-bold text-foreground mt-2">{loading ? "..." : stats?.total_cases || 0}</div>
          <div className="text-xs text-green-600 mt-2">+12% from last month</div>
        </Card>
        <Card className="p-6 border border-border">
          <div className="text-sm text-muted-foreground">{t('dashboard.openCases')}</div>
          <div className="text-3xl font-bold text-foreground mt-2">{loading ? "..." : (stats?.total_cases || 0)}</div>
          <div className="text-xs text-yellow-600 mt-2">Requires attention</div>
        </Card>
        <Card className="p-6 border border-border">
          <div className="text-sm text-muted-foreground">{t('dashboard.criticalAlerts')}</div>
          <div className="text-3xl font-bold text-red-600 mt-2">{loading ? "..." : stats?.active_alerts || 0}</div>
          <div className="text-xs text-red-600 mt-2">Urgent action needed</div>
        </Card>
        <Card className="p-6 border border-border">
          <div className="text-sm text-muted-foreground">Evidence Processed</div>
          <div className="text-3xl font-bold text-foreground mt-2">{loading ? "..." : stats?.total_evidence || 0}</div>
          <div className="text-xs text-green-600 mt-2">+8% completion rate</div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Case Trend Chart */}
        <Card className="p-6 border border-border lg:col-span-2">
          <h2 className="text-lg font-semibold text-foreground mb-4">{t('dashboard.recentActivity')}</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={caseData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip />
              <Line type="monotone" dataKey="cases" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Priority Distribution */}
        <Card className="p-6 border border-border">
          <h2 className="text-lg font-semibold text-foreground mb-4">By Priority</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={priorityData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2} dataKey="value">
                {priorityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Status Distribution */}
      <Card className="p-6 border border-border">
        <h2 className="text-lg font-semibold text-foreground mb-4">{t('analytics.casesByStatus')}</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={statusData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="name" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" />
            <Tooltip />
            <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  )
}
