'use client'

import Link from 'next/link'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Check,
  Sparkles,
  Crown,
  Zap,
  Building2,
  HelpCircle,
} from 'lucide-react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

const plans = [
  {
    id: 'free',
    name: '무료',
    price: 0,
    description: '가온빛을 처음 시작하는 선생님께',
    icon: Zap,
    color: 'from-slate-400 to-slate-600',
    features: [
      'AI 교육 칼럼 읽기',
      '커뮤니티 게시판 이용',
      '기본 학급 관리 기능',
      'AI 기능 월 10회',
      '수업 자료 열람',
    ],
    limitations: [
      '프리미엄 자료 이용 불가',
      'AI 기능 제한',
      '광고 표시',
    ],
    cta: '무료로 시작하기',
    popular: false,
  },
  {
    id: 'premium',
    name: '프리미엄',
    price: 9900,
    description: '더 많은 기능을 원하는 선생님께',
    icon: Crown,
    color: 'from-amber-400 to-orange-500',
    features: [
      '무료 플랜의 모든 기능',
      'AI 기능 무제한 이용',
      '프리미엄 수업 자료 이용',
      '우선 고객 지원',
      '광고 제거',
      'AI 수업계획안 생성 무제한',
      'AI 가정통신문 작성 무제한',
      'AI 상담 챗봇 무제한',
      '자료 다운로드 무제한',
    ],
    limitations: [],
    cta: '프리미엄 시작하기',
    popular: true,
  },
  {
    id: 'school',
    name: '학교/기관',
    price: null,
    description: '학교 또는 교육기관 단체 구독',
    icon: Building2,
    color: 'from-blue-400 to-indigo-500',
    features: [
      '프리미엄의 모든 기능',
      '학교 단위 관리자 계정',
      '교사별 이용 현황 대시보드',
      '맞춤형 연수 지원',
      '전용 고객 매니저',
      'API 연동 지원',
      '학교 맞춤 브랜딩',
      '무제한 사용자',
    ],
    limitations: [],
    cta: '문의하기',
    popular: false,
  },
]

const faqs = [
  {
    question: '무료 플랜에서 프리미엄으로 업그레이드하면 기존 데이터는 어떻게 되나요?',
    answer: '모든 데이터는 그대로 유지됩니다. 업그레이드 시 추가 기능만 활성화되며, 기존에 작성하신 학급 정보, 수업 자료 등은 모두 보존됩니다.',
  },
  {
    question: '결제는 어떻게 이루어지나요?',
    answer: '신용카드, 체크카드, 계좌이체 등 다양한 결제 방식을 지원합니다. 월간 구독은 매월 자동 결제되며, 연간 구독 시 20% 할인 혜택을 받으실 수 있습니다.',
  },
  {
    question: '환불 정책은 어떻게 되나요?',
    answer: '결제 후 7일 이내에 환불을 요청하시면 전액 환불해 드립니다. 7일 이후에는 남은 기간에 대한 비례 환불이 적용됩니다.',
  },
  {
    question: 'AI 기능은 어떤 것들이 있나요?',
    answer: 'AI 수업계획안 생성, 가정통신문 작성, 학생 소견문 작성, 평가 문항 생성, 교사 상담 챗봇 등 다양한 AI 기능을 제공합니다. 프리미엄 회원은 이 모든 기능을 무제한으로 이용할 수 있습니다.',
  },
  {
    question: '학교 단체 구독은 어떻게 신청하나요?',
    answer: '하단의 "문의하기" 버튼을 통해 연락 주시면, 학교 규모와 요구사항에 맞는 맞춤 견적을 제공해 드립니다. 교육청 예산 결제도 가능합니다.',
  },
  {
    question: '다른 선생님을 초대하면 혜택이 있나요?',
    answer: '네! 친구 초대 시 초대한 분과 초대받은 분 모두 1,000 포인트를 지급해 드립니다. 포인트는 프리미엄 자료 구매에 사용할 수 있습니다.',
  },
]

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-gradient-to-b from-amber-50 to-white py-16">
          <div className="container">
            <div className="mx-auto max-w-3xl text-center">
              <Badge className="mb-4" variant="secondary">
                <Sparkles className="mr-1 h-3 w-3" />
                합리적인 요금제
              </Badge>
              <h1 className="mb-4 text-4xl font-bold md:text-5xl">
                선생님께 딱 맞는 플랜을 선택하세요
              </h1>
              <p className="mb-8 text-lg text-muted-foreground">
                가온빛의 모든 기능을 무료로 체험해보세요.
                <br />
                더 많은 기능이 필요하시다면 언제든 업그레이드할 수 있습니다.
              </p>
            </div>
          </div>
        </section>

        {/* Pricing Cards */}
        <section className="py-16">
          <div className="container">
            <div className="grid gap-8 md:grid-cols-3">
              {plans.map((plan) => (
                <Card
                  key={plan.id}
                  className={`relative ${
                    plan.popular ? 'border-amber-500 shadow-xl scale-105' : ''
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                      <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-1">
                        가장 인기
                      </Badge>
                    </div>
                  )}
                  <CardHeader className="text-center pb-2">
                    <div className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br ${plan.color}`}>
                      <plan.icon className="h-8 w-8 text-white" />
                    </div>
                    <CardTitle className="text-2xl">{plan.name}</CardTitle>
                    <div className="my-4">
                      {plan.price !== null ? (
                        <>
                          <span className="text-4xl font-bold">
                            ₩{plan.price.toLocaleString()}
                          </span>
                          <span className="text-muted-foreground">/월</span>
                        </>
                      ) : (
                        <span className="text-2xl font-bold">문의</span>
                      )}
                    </div>
                    <CardDescription>{plan.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="mb-6 space-y-3">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2">
                          <Check className="h-5 w-5 shrink-0 text-green-500" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                      {plan.limitations.map((limitation) => (
                        <li key={limitation} className="flex items-start gap-2 text-muted-foreground">
                          <span className="h-5 w-5 shrink-0 text-center">-</span>
                          <span className="text-sm line-through">{limitation}</span>
                        </li>
                      ))}
                    </ul>
                    <Link href={plan.id === 'school' ? '/contact' : '/auth/register'}>
                      <Button
                        className="w-full"
                        variant={plan.popular ? 'default' : 'outline'}
                        size="lg"
                      >
                        {plan.cta}
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Feature Comparison */}
        <section className="border-t bg-muted/30 py-16">
          <div className="container">
            <div className="mx-auto max-w-4xl">
              <h2 className="mb-8 text-center text-2xl font-bold">
                상세 기능 비교
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="px-4 py-3 text-left">기능</th>
                      <th className="px-4 py-3 text-center">무료</th>
                      <th className="px-4 py-3 text-center bg-amber-50">프리미엄</th>
                      <th className="px-4 py-3 text-center">학교/기관</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b">
                      <td className="px-4 py-3">AI 교육 칼럼</td>
                      <td className="px-4 py-3 text-center">✓</td>
                      <td className="px-4 py-3 text-center bg-amber-50">✓</td>
                      <td className="px-4 py-3 text-center">✓</td>
                    </tr>
                    <tr className="border-b">
                      <td className="px-4 py-3">커뮤니티 이용</td>
                      <td className="px-4 py-3 text-center">✓</td>
                      <td className="px-4 py-3 text-center bg-amber-50">✓</td>
                      <td className="px-4 py-3 text-center">✓</td>
                    </tr>
                    <tr className="border-b">
                      <td className="px-4 py-3">학급 관리</td>
                      <td className="px-4 py-3 text-center">기본</td>
                      <td className="px-4 py-3 text-center bg-amber-50">무제한</td>
                      <td className="px-4 py-3 text-center">무제한</td>
                    </tr>
                    <tr className="border-b">
                      <td className="px-4 py-3">AI 기능 사용</td>
                      <td className="px-4 py-3 text-center">월 10회</td>
                      <td className="px-4 py-3 text-center bg-amber-50">무제한</td>
                      <td className="px-4 py-3 text-center">무제한</td>
                    </tr>
                    <tr className="border-b">
                      <td className="px-4 py-3">프리미엄 자료</td>
                      <td className="px-4 py-3 text-center">-</td>
                      <td className="px-4 py-3 text-center bg-amber-50">✓</td>
                      <td className="px-4 py-3 text-center">✓</td>
                    </tr>
                    <tr className="border-b">
                      <td className="px-4 py-3">광고 제거</td>
                      <td className="px-4 py-3 text-center">-</td>
                      <td className="px-4 py-3 text-center bg-amber-50">✓</td>
                      <td className="px-4 py-3 text-center">✓</td>
                    </tr>
                    <tr className="border-b">
                      <td className="px-4 py-3">우선 고객 지원</td>
                      <td className="px-4 py-3 text-center">-</td>
                      <td className="px-4 py-3 text-center bg-amber-50">✓</td>
                      <td className="px-4 py-3 text-center">✓</td>
                    </tr>
                    <tr className="border-b">
                      <td className="px-4 py-3">관리자 대시보드</td>
                      <td className="px-4 py-3 text-center">-</td>
                      <td className="px-4 py-3 text-center bg-amber-50">-</td>
                      <td className="px-4 py-3 text-center">✓</td>
                    </tr>
                    <tr className="border-b">
                      <td className="px-4 py-3">맞춤형 연수</td>
                      <td className="px-4 py-3 text-center">-</td>
                      <td className="px-4 py-3 text-center bg-amber-50">-</td>
                      <td className="px-4 py-3 text-center">✓</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-16">
          <div className="container">
            <div className="mx-auto max-w-3xl">
              <h2 className="mb-8 text-center text-2xl font-bold flex items-center justify-center gap-2">
                <HelpCircle className="h-6 w-6" />
                자주 묻는 질문
              </h2>
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((faq, index) => (
                  <AccordionItem key={index} value={`item-${index}`}>
                    <AccordionTrigger className="text-left">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t bg-gradient-to-r from-amber-500 to-orange-500 py-16 text-white">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="mb-4 text-3xl font-bold">
                지금 바로 시작하세요
              </h2>
              <p className="mb-8 text-white/90">
                무료로 가온빛의 모든 기능을 체험해보세요.
                <br />
                선생님의 수업과 업무가 더 쉬워집니다.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
                <Link href="/auth/register">
                  <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                    무료로 시작하기
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto border-white text-white hover:bg-white/10">
                    문의하기
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
