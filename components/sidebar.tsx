'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AlertCircle, BarChart3, Home, MessageCircle, Package, Zap } from 'lucide-react'
import { ThemeToggle } from './theme-toggle'

const translations: Record<string, Record<string, string>> = {
  // ... (translations stay same)
  en: {
    home: 'Home',
    cases: 'Cases',
    evidence: 'Evidence',
    alerts: 'Alerts',
    chat: 'Chat',
    analytics: 'Analytics',
    language: 'Language',
  },
  hi: {
    home: 'होम',
    cases: 'केस',
    evidence: 'साक्ष्य',
    alerts: 'सतर्कता',
    chat: 'चैट',
    analytics: 'विश्लेषण',
    language: 'भाषा',
  },
  te: {
    home: 'హోమ్',
    cases: 'కేసులు',
    evidence: 'సాక్ష్యం',
    alerts: 'అలర్టులు',
    chat: 'చాట్',
    analytics: 'విశ్లేషణ',
    language: 'భాష',
  },
}

export default function Sidebar({ locale }: { locale: string }) {
  const pathname = usePathname()
  const t = translations[locale as keyof typeof translations] || translations.en

  const navItems = [
    { href: `/${locale}`, label: t.home, icon: Home },
    { href: `/${locale}/cases`, label: t.cases, icon: Package },
    { href: `/${locale}/evidence`, label: t.evidence, icon: Zap },
    { href: `/${locale}/alerts`, label: t.alerts, icon: AlertCircle },
    { href: `/${locale}/chat`, label: t.chat, icon: MessageCircle },
    { href: `/${locale}/analytics`, label: t.analytics, icon: BarChart3 },
  ]

  const isActive = (href: string) => pathname === href

  return (
    <aside className="w-64 border-r border-border bg-card flex flex-col">
      <div className="p-6 border-b border-border">
        <h1 className="text-xl font-bold text-foreground">CMS</h1>
        <p className="text-xs text-muted-foreground mt-1">Case Management</p>
      </div>

      <nav className="p-4 space-y-2 flex-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = isActive(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Theme & Language Switcher */}
      <div className="p-6 border-t border-border space-y-6">
        <div>
          <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground mb-3 px-1">Appearance</p>
          <ThemeToggle />
        </div>
        
        <div>
          <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground mb-3 px-1">{t.language}</p>
          <div className="grid grid-cols-3 gap-1">
            {['en', 'hi', 'te'].map((lang) => (
              <Link
                key={lang}
                href={`/${lang}${pathname.replace(`/${locale}`, '')}`}
                className={`text-[10px] text-center py-2 rounded transition-all font-bold ${
                  locale === lang
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                {lang.toUpperCase()}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </aside>
  )
}
