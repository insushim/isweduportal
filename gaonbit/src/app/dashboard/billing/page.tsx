'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import { Header } from '@/components/layout/header'
import { Sidebar } from '@/components/layout/sidebar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  CreditCard,
  Plus,
  Crown,
  Zap,
  Check,
  Gift,
  TrendingUp,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
} from 'lucide-react'

const plans = [
  {
    id: 'free',
    name: '무료',
    price: 0,
    description: '기본 기능을 무료로',
    features: [
      'AI 교육 칼럼 읽기',
      '커뮤니티 참여',
      '기본 학급 관리',
      'AI 기능 월 10회',
    ],
    icon: Zap,
    popular: false,
  },
  {
    id: 'premium',
    name: '프리미엄',
    price: 9900,
    description: '모든 기능 무제한',
    features: [
      '무료 플랜의 모든 기능',
      'AI 기능 무제한 이용',
      '프리미엄 수업 자료',
      '우선 고객 지원',
      '광고 제거',
    ],
    icon: Crown,
    popular: true,
  },
]

const pointPackages = [
  { amount: 5000, bonus: 0, price: 5000 },
  { amount: 10000, bonus: 500, price: 10000 },
  { amount: 30000, bonus: 2000, price: 30000 },
  { amount: 50000, bonus: 5000, price: 50000 },
  { amount: 100000, bonus: 15000, price: 100000 },
]

const mockPaymentHistory = [
  { id: 1, date: '2024-01-08', type: '포인트 충전', amount: 10000, status: '완료' },
  { id: 2, date: '2024-01-05', type: 'AI 수업 생성', amount: -100, status: '사용' },
  { id: 3, date: '2024-01-03', type: '가정통신문 작성', amount: -50, status: '사용' },
  { id: 4, date: '2024-01-01', type: '회원가입 보너스', amount: 1000, status: '지급' },
]

export default function BillingPage() {
  const { data: session, status } = useSession()
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null)
  const [selectedPoints, setSelectedPoints] = useState<number | null>(null)

  if (status === 'unauthenticated') {
    redirect('/auth/login')
  }

  const currentPoints = 1500 // Mock data
  const currentPlan = 'free' // Mock data

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 overflow-auto">
          <div className="container py-8">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-2xl font-bold">결제 / 구독</h1>
              <p className="text-muted-foreground">
                구독 관리와 포인트 충전을 할 수 있습니다
              </p>
            </div>

            {/* Current Status */}
            <div className="mb-8 grid gap-4 md:grid-cols-3">
              <Card>
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
                    <Gift className="h-6 w-6 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">보유 포인트</p>
                    <p className="text-2xl font-bold">{currentPoints.toLocaleString()}P</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
                    <Crown className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">현재 구독</p>
                    <p className="text-2xl font-bold">
                      {currentPlan === 'free' ? '무료' : '프리미엄'}
                    </p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                    <TrendingUp className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">이번 달 AI 사용</p>
                    <p className="text-2xl font-bold">23회</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Tabs defaultValue="subscription">
              <TabsList className="mb-6">
                <TabsTrigger value="subscription">구독 관리</TabsTrigger>
                <TabsTrigger value="points">포인트 충전</TabsTrigger>
                <TabsTrigger value="history">결제 내역</TabsTrigger>
              </TabsList>

              {/* Subscription Tab */}
              <TabsContent value="subscription">
                <div className="grid gap-6 md:grid-cols-2">
                  {plans.map((plan) => (
                    <Card
                      key={plan.id}
                      className={`relative ${
                        plan.popular ? 'border-amber-500 shadow-lg' : ''
                      } ${currentPlan === plan.id ? 'ring-2 ring-primary' : ''}`}
                    >
                      {plan.popular && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                          <Badge className="bg-gradient-to-r from-amber-500 to-orange-500">
                            추천
                          </Badge>
                        </div>
                      )}
                      {currentPlan === plan.id && (
                        <div className="absolute -top-3 right-4">
                          <Badge variant="secondary">현재 플랜</Badge>
                        </div>
                      )}
                      <CardHeader className="text-center">
                        <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500">
                          <plan.icon className="h-7 w-7 text-white" />
                        </div>
                        <CardTitle>{plan.name}</CardTitle>
                        <div className="my-2">
                          <span className="text-4xl font-bold">
                            ₩{plan.price.toLocaleString()}
                          </span>
                          <span className="text-muted-foreground">/월</span>
                        </div>
                        <CardDescription>{plan.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ul className="mb-6 space-y-3">
                          {plan.features.map((feature) => (
                            <li key={feature} className="flex items-center gap-2">
                              <Check className="h-4 w-4 text-green-500" />
                              <span className="text-sm">{feature}</span>
                            </li>
                          ))}
                        </ul>
                        <Button
                          className="w-full"
                          variant={currentPlan === plan.id ? 'outline' : 'default'}
                          disabled={currentPlan === plan.id}
                        >
                          {currentPlan === plan.id ? '현재 플랜' : '구독하기'}
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              {/* Points Tab */}
              <TabsContent value="points">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-amber-500" />
                      포인트 충전
                    </CardTitle>
                    <CardDescription>
                      포인트를 충전하여 AI 기능을 이용하세요
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
                      {pointPackages.map((pkg) => (
                        <Card
                          key={pkg.amount}
                          className={`cursor-pointer transition-all hover:shadow-md ${
                            selectedPoints === pkg.amount
                              ? 'ring-2 ring-primary'
                              : ''
                          }`}
                          onClick={() => setSelectedPoints(pkg.amount)}
                        >
                          <CardContent className="p-4 text-center">
                            <p className="text-2xl font-bold text-amber-600">
                              {pkg.amount.toLocaleString()}P
                            </p>
                            {pkg.bonus > 0 && (
                              <Badge variant="secondary" className="mt-1">
                                +{pkg.bonus.toLocaleString()}P 보너스
                              </Badge>
                            )}
                            <p className="mt-2 text-sm text-muted-foreground">
                              ₩{pkg.price.toLocaleString()}
                            </p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>

                    <div className="mt-6 rounded-lg bg-muted/50 p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">
                            선택한 금액:{' '}
                            {selectedPoints
                              ? `₩${selectedPoints.toLocaleString()}`
                              : '-'}
                          </p>
                          {selectedPoints && (
                            <p className="text-sm text-muted-foreground">
                              받는 포인트:{' '}
                              {(
                                selectedPoints +
                                (pointPackages.find((p) => p.amount === selectedPoints)
                                  ?.bonus || 0)
                              ).toLocaleString()}
                              P
                            </p>
                          )}
                        </div>
                        <Button disabled={!selectedPoints}>
                          <CreditCard className="mr-2 h-4 w-4" />
                          결제하기
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* History Tab */}
              <TabsContent value="history">
                <Card>
                  <CardHeader>
                    <CardTitle>결제 / 포인트 내역</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>날짜</TableHead>
                          <TableHead>내용</TableHead>
                          <TableHead className="text-right">금액</TableHead>
                          <TableHead>상태</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {mockPaymentHistory.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell>{item.date}</TableCell>
                            <TableCell>{item.type}</TableCell>
                            <TableCell className="text-right">
                              <span
                                className={`flex items-center justify-end gap-1 ${
                                  item.amount > 0
                                    ? 'text-green-600'
                                    : 'text-red-600'
                                }`}
                              >
                                {item.amount > 0 ? (
                                  <ArrowUpRight className="h-3 w-3" />
                                ) : (
                                  <ArrowDownRight className="h-3 w-3" />
                                )}
                                {item.amount > 0 ? '+' : ''}
                                {item.amount.toLocaleString()}P
                              </span>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary">{item.status}</Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  )
}
