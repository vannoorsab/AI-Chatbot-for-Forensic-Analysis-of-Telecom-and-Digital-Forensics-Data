import Sidebar from '@/components/sidebar'

export default async function LocalizedLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  return (
    <div className="flex h-screen bg-background">
      <Sidebar locale={locale} />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
