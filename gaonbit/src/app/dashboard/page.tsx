'use client'

import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Header } from '@/components/layout/header'
import { Sidebar } from '@/components/layout/sidebar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  School,
  GraduationCap,
  FileText,
  MessageCircle,
  BookOpen,
  Users,
  TrendingUp,
  Calendar,
  Clock,
  ArrowRight,
  Sparkles,
} from 'lucide-react'

const quickActions = [
  {
    title: 'AI 수업 생성',
    description: '새 수업 계획 만들기',
    href: '/ai/lesson',
    icon: GraduationCap,
    color: 'from-blue-500 to-indigo-500',
  },
  {
    title: '가정통신문 작성',
    description: 'AI로 문서 작성하기',
    href: '/ai/work',
    icon: FileText,
    color: 'from-green-500 to-emerald-500',
  },
  {
    title: '출결 관리',
    description: '오늘의 출석 체크',
    href: '/ai/classroom',
    icon: School,
    color: 'from-amber-500 to-orange-500',
  },
  {
    title: 'AI 상담',
    description: '고민 상담하기',
    href: '/ai/counseling',
    icon: MessageCircle,
    color: 'from-purple-500 to-pink-500',
  },
]

const recentColumns = [
  {
    id: 1,
    title: '2024년 교실 환경 구성 트렌드',
    date: '2024-01-09',
    category: '교실 운영',
  },
  {
    id: 2,
    title: 'AI를 활용한 개별화 학습 지도 방법',
    date: '2024-01-08',
    category: 'AI 활용',
  },
  {
    id: 3,
    title: '학생 참여를 높이는 수업 기법 5가지',
    date: '2024-01-07',
    category: '수업 방법',
  },
]

const stats = [
  { label: 'AI 이용 횟수', value: '23회', change: '+5', icon: Sparkles },
  { label: '작성 문서', value: '12개', change: '+2', icon: FileText },
  { label: '생성 수업', value: '8개', change: '+1', icon: GraduationCap },
  { label: '보유 포인트', value: '1,500P', change: '', icon: TrendingUp },
]

export default function DashboardPage() {
  const { data: session, status } = useSession()

  if (status === 'loading') {
    return <DashboardSkeleton />
  }

  if (status === 'unauthenticated') {
    redirect('/auth/login')
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 overflow-auto">
          <div className="container py-8">
            {/* Welcome Section */}
            <div className="mb-8">
              <h1 className="text-2xl font-bold">
                안녕하세요, {session?.user?.name || '선생님'}! 👋
              </h1>
              <p className="text-muted-foreground">
                오늘도 가온빛과 함께 효율적인 하루 되세요.
              </p>
            </div>

            {/* Stats */}
            <div className="mb-8 grid gap-4 md:grid-cols-4">
              {stats.map((stat) => (
                <Card key={stat.label}>
                  <CardContent className="flex items-center gap-4 p-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                      <stat.icon className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{stat.label}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-xl font-bold">{stat.value}</span>
                        {stat.change && (
                          <Badge variant="secondary" className="text-xs">
                            {stat.change}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Quick Actions */}
            <div className="mb-8">
              <h2 className="mb-4 text-lg font-semibold">빠른 실행</h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {quickActions.map((action) => (
                  <Link key={action.href} href={action.href}>
                    <Card className="group cursor-pointer transition-all hover:shadow-md">
                      <CardContent className="flex items-center gap-4 p-4">
                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br ${action.color} text-white`}
                        >
                          <action.icon className="h-6 w-6" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-medium group-hover:text-primary transition-colors">
                            {action.title}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {action.description}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" />
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
              {/* Recent Columns */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">최신 AI 칼럼</CardTitle>
                    <CardDescription>오늘의 교육 인사이트</CardDescription>
                  </div>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/columns">더보기</Link>
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentColumns.map((column) => (
                      <Link
                        key={column.id}
                        href={`/columns/${column.id}`}
                        className="group flex items-start gap-4 rounded-lg p-2 transition-colors hover:bg-muted"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                          <BookOpen className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium group-hover:text-primary transition-colors">
                            {column.title}
                          </h4>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Badge variant="secondary" className="text-xs">
                              {column.category}
                            </Badge>
                            <span>{column.date}</span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Schedule */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">오늘의 일정</CardTitle>
                    <CardDescription>
                      <Calendar className="mr-1 inline h-4 w-4" />
                      2024년 1월 9일 (화)
                    </CardDescription>
                  </div>
                  <Button variant="ghost" size="sm">
                    캘린더
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        09:00
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">1교시 - 국어</p>
                        <p className="text-sm text-muted-foreground">
                          받아쓰기 시험
                        </p>
                      </div>
                      <Badge>예정</Badge>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        10:00
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">2교시 - 수학</p>
                        <p className="text-sm text-muted-foreground">
                          분수의 덧셈
                        </p>
                      </div>
                      <Badge variant="secondary">진행 중</Badge>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        14:00
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">학부모 상담</p>
                        <p className="text-sm text-muted-foreground">
                          김OO 학생 학부모
                        </p>
                      </div>
                      <Badge variant="outline">예정</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-8">
          <Skeleton className="mb-8 h-10 w-64" />
          <div className="grid gap-4 md:grid-cols-4 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        </main>
      </div>
    </div>
  )
}
