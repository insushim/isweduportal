'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Header } from '@/components/layout/header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  LayoutDashboard,
  Users,
  FileText,
  MessageSquare,
  CreditCard,
  Settings,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Search,
  MoreHorizontal,
  Eye,
  Ban,
  CheckCircle,
  XCircle,
  Shield,
  Crown,
  Sparkles,
  Activity,
  BarChart3,
  PieChart,
} from 'lucide-react'

// Mock data
const dashboardStats = {
  users: {
    total: 5234,
    newToday: 23,
    newThisWeek: 156,
    premiumUsers: 432,
  },
  content: {
    posts: 12456,
    comments: 45678,
    columns: 234,
    resources: 1876,
  },
  revenue: {
    total: 12500000,
    thisMonth: 1250000,
    lastMonth: 980000,
  },
  ai: {
    usageToday: 1234,
    usageThisMonth: 34567,
  },
}

const recentUsers = [
  { id: '1', name: '김선생', email: 'kim@school.edu', role: 'USER', tier: 'FREE', createdAt: '2024-01-08', posts: 12, comments: 45 },
  { id: '2', name: '이교사', email: 'lee@school.edu', role: 'USER', tier: 'PREMIUM', createdAt: '2024-01-08', posts: 34, comments: 89 },
  { id: '3', name: '박선생', email: 'park@school.edu', role: 'MODERATOR', tier: 'PREMIUM', createdAt: '2024-01-07', posts: 56, comments: 123 },
  { id: '4', name: '최교사', email: 'choi@school.edu', role: 'USER', tier: 'FREE', createdAt: '2024-01-07', posts: 8, comments: 21 },
  { id: '5', name: '정선생', email: 'jung@school.edu', role: 'USER', tier: 'FREE', createdAt: '2024-01-06', posts: 3, comments: 15 },
]

const recentReports = [
  { id: '1', type: '게시글', target: '부적절한 내용의 게시글', reporter: '김선생', status: 'PENDING', createdAt: '2024-01-08' },
  { id: '2', type: '댓글', target: '욕설이 포함된 댓글', reporter: '이교사', status: 'REVIEWED', createdAt: '2024-01-07' },
  { id: '3', type: '사용자', target: '스팸 계정으로 의심됨', reporter: '박선생', status: 'RESOLVED', createdAt: '2024-01-06' },
]

const recentColumns = [
  { id: '1', title: 'AI와 함께하는 수학 교육의 미래', author: '시스템', status: 'PUBLISHED', views: 1234, createdAt: '2024-01-08' },
  { id: '2', title: '디지털 리터러시 교육의 중요성', author: '시스템', status: 'PUBLISHED', views: 987, createdAt: '2024-01-07' },
  { id: '3', title: '게이미피케이션을 활용한 학습', author: '시스템', status: 'DRAFT', views: 0, createdAt: '2024-01-08' },
]

const sidebarItems = [
  { id: 'overview', label: '대시보드', icon: LayoutDashboard },
  { id: 'users', label: '회원 관리', icon: Users },
  { id: 'columns', label: '칼럼 관리', icon: FileText },
  { id: 'community', label: '커뮤니티 관리', icon: MessageSquare },
  { id: 'payments', label: '결제 관리', icon: CreditCard },
  { id: 'reports', label: '신고 관리', icon: AlertTriangle },
  { id: 'analytics', label: '통계', icon: BarChart3 },
  { id: 'settings', label: '설정', icon: Settings },
]

export default function AdminPage() {
  const { data: session, status } = useSession()
  const [activeTab, setActiveTab] = useState('overview')
  const [searchTerm, setSearchTerm] = useState('')

  // In real app, check admin role
  if (status === 'unauthenticated') {
    redirect('/auth/login')
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="flex flex-1">
        {/* Admin Sidebar */}
        <aside className="hidden w-64 border-r bg-muted/30 lg:block">
          <div className="flex h-full flex-col">
            <div className="border-b p-4">
              <div className="flex items-center gap-2">
                <Shield className="h-6 w-6 text-primary" />
                <span className="font-bold">관리자 패널</span>
              </div>
            </div>
            <nav className="flex-1 p-4">
              <ul className="space-y-1">
                {sidebarItems.map((item) => (
                  <li key={item.id}>
                    <button
                      onClick={() => setActiveTab(item.id)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                        activeTab === item.id
                          ? 'bg-primary text-primary-foreground'
                          : 'hover:bg-muted'
                      }`}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          <div className="container py-8">
            {activeTab === 'overview' && (
              <>
                {/* Stats Overview */}
                <div className="mb-8">
                  <h1 className="text-2xl font-bold">관리자 대시보드</h1>
                  <p className="text-muted-foreground">가온빛 플랫폼 현황을 한눈에 확인하세요</p>
                </div>

                <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">전체 회원</p>
                          <p className="text-3xl font-bold">{dashboardStats.users.total.toLocaleString()}</p>
                          <p className="text-sm text-green-600 flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" />
                            +{dashboardStats.users.newToday} 오늘
                          </p>
                        </div>
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                          <Users className="h-6 w-6 text-blue-600" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">프리미엄 회원</p>
                          <p className="text-3xl font-bold">{dashboardStats.users.premiumUsers.toLocaleString()}</p>
                          <p className="text-sm text-muted-foreground">
                            전체의 {((dashboardStats.users.premiumUsers / dashboardStats.users.total) * 100).toFixed(1)}%
                          </p>
                        </div>
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
                          <Crown className="h-6 w-6 text-amber-600" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">이번 달 수익</p>
                          <p className="text-3xl font-bold">₩{(dashboardStats.revenue.thisMonth / 10000).toFixed(0)}만</p>
                          <p className="text-sm text-green-600 flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" />
                            +{(((dashboardStats.revenue.thisMonth - dashboardStats.revenue.lastMonth) / dashboardStats.revenue.lastMonth) * 100).toFixed(0)}% 증가
                          </p>
                        </div>
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                          <CreditCard className="h-6 w-6 text-green-600" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">오늘 AI 사용</p>
                          <p className="text-3xl font-bold">{dashboardStats.ai.usageToday.toLocaleString()}</p>
                          <p className="text-sm text-muted-foreground">
                            이번 달 {dashboardStats.ai.usageThisMonth.toLocaleString()}회
                          </p>
                        </div>
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
                          <Sparkles className="h-6 w-6 text-purple-600" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Content Stats */}
                <div className="mb-8 grid gap-4 md:grid-cols-4">
                  <Card>
                    <CardContent className="flex items-center gap-4 p-4">
                      <FileText className="h-8 w-8 text-muted-foreground" />
                      <div>
                        <p className="text-2xl font-bold">{dashboardStats.content.posts.toLocaleString()}</p>
                        <p className="text-sm text-muted-foreground">게시글</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="flex items-center gap-4 p-4">
                      <MessageSquare className="h-8 w-8 text-muted-foreground" />
                      <div>
                        <p className="text-2xl font-bold">{dashboardStats.content.comments.toLocaleString()}</p>
                        <p className="text-sm text-muted-foreground">댓글</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="flex items-center gap-4 p-4">
                      <Sparkles className="h-8 w-8 text-muted-foreground" />
                      <div>
                        <p className="text-2xl font-bold">{dashboardStats.content.columns}</p>
                        <p className="text-sm text-muted-foreground">AI 칼럼</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="flex items-center gap-4 p-4">
                      <Activity className="h-8 w-8 text-muted-foreground" />
                      <div>
                        <p className="text-2xl font-bold">{dashboardStats.content.resources.toLocaleString()}</p>
                        <p className="text-sm text-muted-foreground">수업 자료</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Recent Activity */}
                <div className="grid gap-6 lg:grid-cols-2">
                  {/* Recent Users */}
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle className="text-lg">최근 가입 회원</CardTitle>
                      <Button variant="ghost" size="sm" onClick={() => setActiveTab('users')}>
                        전체 보기
                      </Button>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {recentUsers.slice(0, 5).map((user) => (
                          <div key={user.id} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-sm font-medium">{user.name}</p>
                                <p className="text-xs text-muted-foreground">{user.email}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant={user.tier === 'PREMIUM' ? 'default' : 'secondary'} className="text-xs">
                                {user.tier === 'PREMIUM' ? '프리미엄' : '무료'}
                              </Badge>
                              <span className="text-xs text-muted-foreground">{user.createdAt}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Recent Reports */}
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle className="text-lg">최근 신고</CardTitle>
                      <Button variant="ghost" size="sm" onClick={() => setActiveTab('reports')}>
                        전체 보기
                      </Button>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {recentReports.map((report) => (
                          <div key={report.id} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`flex h-8 w-8 items-center justify-center rounded-full ${
                                report.status === 'PENDING' ? 'bg-amber-100' :
                                report.status === 'REVIEWED' ? 'bg-blue-100' : 'bg-green-100'
                              }`}>
                                <AlertTriangle className={`h-4 w-4 ${
                                  report.status === 'PENDING' ? 'text-amber-600' :
                                  report.status === 'REVIEWED' ? 'text-blue-600' : 'text-green-600'
                                }`} />
                              </div>
                              <div>
                                <p className="text-sm font-medium">{report.target}</p>
                                <p className="text-xs text-muted-foreground">{report.type} | {report.reporter}</p>
                              </div>
                            </div>
                            <Badge variant={
                              report.status === 'PENDING' ? 'outline' :
                              report.status === 'REVIEWED' ? 'secondary' : 'default'
                            } className="text-xs">
                              {report.status === 'PENDING' ? '대기중' :
                               report.status === 'REVIEWED' ? '검토중' : '처리완료'}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Recent Columns */}
                <Card className="mt-6">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-lg">최근 AI 칼럼</CardTitle>
                    <Button variant="ghost" size="sm" onClick={() => setActiveTab('columns')}>
                      전체 보기
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>제목</TableHead>
                          <TableHead>작성자</TableHead>
                          <TableHead>상태</TableHead>
                          <TableHead>조회수</TableHead>
                          <TableHead>작성일</TableHead>
                          <TableHead></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {recentColumns.map((column) => (
                          <TableRow key={column.id}>
                            <TableCell className="font-medium">{column.title}</TableCell>
                            <TableCell>{column.author}</TableCell>
                            <TableCell>
                              <Badge variant={column.status === 'PUBLISHED' ? 'default' : 'secondary'}>
                                {column.status === 'PUBLISHED' ? '게시됨' : '임시저장'}
                              </Badge>
                            </TableCell>
                            <TableCell>{column.views.toLocaleString()}</TableCell>
                            <TableCell>{column.createdAt}</TableCell>
                            <TableCell>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </>
            )}

            {activeTab === 'users' && (
              <>
                <div className="mb-8 flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-bold">회원 관리</h1>
                    <p className="text-muted-foreground">전체 회원 목록 및 관리</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        placeholder="회원 검색..."
                        className="pl-9 w-[250px]"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                    <Select defaultValue="all">
                      <SelectTrigger className="w-[120px]">
                        <SelectValue placeholder="역할" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">전체</SelectItem>
                        <SelectItem value="USER">일반</SelectItem>
                        <SelectItem value="MODERATOR">모더레이터</SelectItem>
                        <SelectItem value="ADMIN">관리자</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select defaultValue="all">
                      <SelectTrigger className="w-[120px]">
                        <SelectValue placeholder="구독" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">전체</SelectItem>
                        <SelectItem value="FREE">무료</SelectItem>
                        <SelectItem value="PREMIUM">프리미엄</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Card>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>회원</TableHead>
                          <TableHead>역할</TableHead>
                          <TableHead>구독</TableHead>
                          <TableHead>게시글</TableHead>
                          <TableHead>댓글</TableHead>
                          <TableHead>가입일</TableHead>
                          <TableHead>관리</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {recentUsers.map((user) => (
                          <TableRow key={user.id}>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <Avatar className="h-8 w-8">
                                  <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="font-medium">{user.name}</p>
                                  <p className="text-sm text-muted-foreground">{user.email}</p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={
                                user.role === 'ADMIN' ? 'destructive' :
                                user.role === 'MODERATOR' ? 'default' : 'secondary'
                              }>
                                {user.role === 'ADMIN' ? '관리자' :
                                 user.role === 'MODERATOR' ? '모더레이터' : '일반'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant={user.tier === 'PREMIUM' ? 'default' : 'outline'}>
                                {user.tier === 'PREMIUM' ? '프리미엄' : '무료'}
                              </Badge>
                            </TableCell>
                            <TableCell>{user.posts}</TableCell>
                            <TableCell>{user.comments}</TableCell>
                            <TableCell>{user.createdAt}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Button variant="ghost" size="icon" title="상세보기">
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" title="차단">
                                  <Ban className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </>
            )}

            {activeTab === 'reports' && (
              <>
                <div className="mb-8">
                  <h1 className="text-2xl font-bold">신고 관리</h1>
                  <p className="text-muted-foreground">사용자 신고 내역 및 처리</p>
                </div>

                <Tabs defaultValue="pending">
                  <TabsList className="mb-4">
                    <TabsTrigger value="pending">
                      대기중 <Badge variant="secondary" className="ml-2">3</Badge>
                    </TabsTrigger>
                    <TabsTrigger value="reviewed">검토중</TabsTrigger>
                    <TabsTrigger value="resolved">처리완료</TabsTrigger>
                  </TabsList>

                  <TabsContent value="pending">
                    <Card>
                      <CardContent className="p-0">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>유형</TableHead>
                              <TableHead>내용</TableHead>
                              <TableHead>신고자</TableHead>
                              <TableHead>신고일</TableHead>
                              <TableHead>처리</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {recentReports.filter(r => r.status === 'PENDING').map((report) => (
                              <TableRow key={report.id}>
                                <TableCell>
                                  <Badge variant="outline">{report.type}</Badge>
                                </TableCell>
                                <TableCell className="font-medium">{report.target}</TableCell>
                                <TableCell>{report.reporter}</TableCell>
                                <TableCell>{report.createdAt}</TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-1">
                                    <Button size="sm" variant="outline">
                                      <CheckCircle className="mr-1 h-3 w-3" />
                                      승인
                                    </Button>
                                    <Button size="sm" variant="ghost">
                                      <XCircle className="mr-1 h-3 w-3" />
                                      반려
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
              </>
            )}

            {activeTab === 'analytics' && (
              <>
                <div className="mb-8">
                  <h1 className="text-2xl font-bold">통계</h1>
                  <p className="text-muted-foreground">플랫폼 사용 통계 및 분석</p>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <BarChart3 className="h-5 w-5" />
                        일별 방문자 수
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                        차트 영역 (실제 구현 시 recharts 등 사용)
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <PieChart className="h-5 w-5" />
                        AI 기능 사용 현황
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                        차트 영역 (실제 구현 시 recharts 등 사용)
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        월별 수익
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                        차트 영역 (실제 구현 시 recharts 등 사용)
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        회원 가입 추이
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                        차트 영역 (실제 구현 시 recharts 등 사용)
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}

            {(activeTab === 'columns' || activeTab === 'community' || activeTab === 'payments' || activeTab === 'settings') && (
              <div className="flex h-[400px] items-center justify-center">
                <div className="text-center">
                  <Settings className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h2 className="mt-4 text-xl font-semibold">{
                    sidebarItems.find(i => i.id === activeTab)?.label
                  }</h2>
                  <p className="mt-2 text-muted-foreground">
                    해당 기능은 개발 중입니다.
                  </p>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
