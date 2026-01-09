'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  School,
  GraduationCap,
  FileText,
  MessageCircle,
  CreditCard,
  Settings,
  Users,
  BookOpen,
  Bell,
  HelpCircle,
} from 'lucide-react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'

interface SidebarItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string | number
}

interface SidebarGroup {
  title: string
  items: SidebarItem[]
}

const sidebarGroups: SidebarGroup[] = [
  {
    title: '대시보드',
    items: [
      { title: '홈', href: '/dashboard', icon: LayoutDashboard },
      { title: '알림', href: '/dashboard/notifications', icon: Bell, badge: 3 },
    ],
  },
  {
    title: 'AI 도구',
    items: [
      { title: '학급 관리', href: '/ai/classroom', icon: School },
      { title: '수업 생성', href: '/ai/lesson', icon: GraduationCap },
      { title: '업무 도우미', href: '/ai/work', icon: FileText },
      { title: '상담 챗봇', href: '/ai/counseling', icon: MessageCircle },
    ],
  },
  {
    title: '콘텐츠',
    items: [
      { title: '내 게시글', href: '/dashboard/posts', icon: BookOpen },
      { title: '내 자료', href: '/dashboard/resources', icon: FileText },
      { title: '북마크', href: '/dashboard/bookmarks', icon: BookOpen },
    ],
  },
  {
    title: '설정',
    items: [
      { title: '결제/구독', href: '/dashboard/billing', icon: CreditCard },
      { title: '계정 설정', href: '/settings', icon: Settings },
      { title: '도움말', href: '/help', icon: HelpCircle },
    ],
  },
]

interface SidebarProps {
  className?: string
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname()

  return (
    <aside
      className={cn(
        'hidden lg:flex lg:flex-col lg:w-64 lg:border-r lg:bg-muted/20',
        className
      )}
    >
      <ScrollArea className="flex-1 py-4">
        <nav className="px-4 space-y-6">
          {sidebarGroups.map((group) => (
            <div key={group.title}>
              <h4 className="mb-2 px-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {group.title}
              </h4>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          'flex items-center justify-between rounded-md px-2 py-2 text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-primary text-primary-foreground'
                            : 'hover:bg-accent hover:text-accent-foreground'
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <item.icon className="h-4 w-4" />
                          {item.title}
                        </span>
                        {item.badge && (
                          <Badge
                            variant={isActive ? 'secondary' : 'default'}
                            className="h-5 min-w-[20px] px-1.5"
                          >
                            {item.badge}
                          </Badge>
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>
      </ScrollArea>

      {/* User Points */}
      <div className="border-t p-4">
        <div className="rounded-lg bg-gradient-to-r from-amber-500/10 to-orange-500/10 p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">보유 포인트</span>
            <span className="text-lg font-bold text-amber-600">1,500P</span>
          </div>
          <Link
            href="/dashboard/billing"
            className="mt-2 block text-xs text-muted-foreground hover:underline"
          >
            포인트 충전하기 →
          </Link>
        </div>
      </div>
    </aside>
  )
}
