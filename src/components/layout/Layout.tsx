import { Outlet, Link, useLocation } from 'react-router-dom'
import { BarChart3, ClipboardCheck, History, FileText, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

const navigation = [
  { name: 'แดชบอร์ด', href: '/dashboard', icon: BarChart3 },
  { name: 'แบบฟอร์มตรวจประเมิน', href: '/audit', icon: ClipboardCheck },
  { name: 'ประวัติการตรวจ', href: '/history', icon: History },
  { name: 'รายงาน', href: '/reports', icon: FileText },
  { name: 'จัดการระบบ', href: '/management', icon: Settings },
]

export function Layout() {
  const location = useLocation()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-2xl font-bold text-gray-900">
            ระบบตรวจประเมินไลน์การผลิต
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            EZ Lean Production Line Audit System
          </p>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href ||
                              (item.href === '/audit' && location.pathname.startsWith('/audit'))
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    'flex items-center gap-2 px-3 py-4 text-sm font-medium border-b-2 transition-colors',
                    isActive
                      ? 'border-primary text-primary'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  {item.name}
                </Link>
              )
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  )
}
