import Link from 'next/link'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  BookOpen,
  GraduationCap,
  Users,
  FileText,
  MessageCircle,
  School,
  Bot,
  Sparkles,
  ArrowRight,
  CheckCircle,
  Star,
  Zap,
  Shield,
  Clock,
} from 'lucide-react'

const features = [
  {
    icon: BookOpen,
    title: 'AI 교육 칼럼',
    description: '매일 AI가 생성하는 최신 교육 트렌드와 교수법 칼럼을 무료로 읽어보세요.',
    href: '/columns',
    badge: '매일 업데이트',
  },
  {
    icon: School,
    title: 'AI 학급 관리',
    description: '학생 정보, 출결 관리, 상담 기록을 한 곳에서 스마트하게 관리하세요.',
    href: '/ai/classroom',
    badge: '인기',
  },
  {
    icon: GraduationCap,
    title: 'AI 수업 생성',
    description: '교과, 학년, 단원만 입력하면 AI가 맞춤형 수업 계획을 만들어 드립니다.',
    href: '/ai/lesson',
    badge: 'NEW',
  },
  {
    icon: FileText,
    title: 'AI 업무 도우미',
    description: '가정통신문, 생활통지표, 보고서 등 각종 문서 작성을 AI가 도와드립니다.',
    href: '/ai/work',
    badge: null,
  },
  {
    icon: MessageCircle,
    title: 'AI 상담 챗봇',
    description: '학급 운영, 학생 지도, 업무 스트레스 등 교사를 위한 전문 상담 서비스.',
    href: '/ai/counseling',
    badge: null,
  },
  {
    icon: Users,
    title: '교사 커뮤니티',
    description: '전국의 초등 선생님들과 수업 노하우와 경험을 나눠보세요.',
    href: '/community',
    badge: null,
  },
]

const benefits = [
  {
    icon: Zap,
    title: '업무 시간 50% 절약',
    description: 'AI가 문서 작성과 수업 계획을 도와 업무 시간을 크게 줄여드립니다.',
  },
  {
    icon: Shield,
    title: '안전한 데이터 관리',
    description: '학생 개인정보는 철저한 보안 시스템으로 안전하게 보호됩니다.',
  },
  {
    icon: Clock,
    title: '24시간 이용 가능',
    description: '언제 어디서나 필요할 때 AI 도우미를 이용할 수 있습니다.',
  },
]

const testimonials = [
  {
    name: '김선생님',
    role: '서울 00초등학교',
    content: '가온빛 덕분에 가정통신문 작성 시간이 10분에서 2분으로 줄었어요. 정말 놀라워요!',
    rating: 5,
  },
  {
    name: '이선생님',
    role: '경기 00초등학교',
    content: 'AI 수업 생성 기능이 특히 좋아요. 아이디어가 막힐 때 큰 도움이 됩니다.',
    rating: 5,
  },
  {
    name: '박선생님',
    role: '부산 00초등학교',
    content: '학급 관리 기능으로 학생들의 상담 기록을 체계적으로 관리할 수 있게 되었어요.',
    rating: 5,
  },
]

const pricingPlans = [
  {
    name: '무료',
    price: '0',
    description: '기본 기능을 무료로 이용해보세요',
    features: ['AI 교육 칼럼 읽기', '커뮤니티 참여', '기본 학급 관리', 'AI 기능 월 10회'],
    cta: '무료로 시작하기',
    popular: false,
  },
  {
    name: '프리미엄',
    price: '9,900',
    description: '모든 AI 기능을 무제한으로',
    features: [
      '무료 플랜의 모든 기능',
      'AI 기능 무제한 이용',
      '프리미엄 수업 자료',
      '우선 지원',
      '광고 제거',
    ],
    cta: '프리미엄 시작하기',
    popular: true,
  },
  {
    name: '학교',
    price: '문의',
    description: '학교 단위 단체 구독',
    features: [
      '프리미엄의 모든 기능',
      '학교 맞춤 기능',
      '관리자 대시보드',
      '전담 지원 매니저',
      '교육 연수',
    ],
    cta: '문의하기',
    popular: false,
  },
]

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-amber-50 via-orange-50 to-white py-20 md:py-32">
          <div className="container relative z-10">
            <div className="mx-auto max-w-3xl text-center">
              <Badge className="mb-4" variant="secondary">
                <Sparkles className="mr-1 h-3 w-3" />
                AI 기반 교육 포털
              </Badge>
              <h1 className="mb-6 text-4xl font-bold tracking-tight md:text-6xl">
                선생님의 든든한 파트너,
                <br />
                <span className="bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">
                  가온빛
                </span>
              </h1>
              <p className="mb-8 text-lg text-muted-foreground md:text-xl">
                초등학교 선생님을 위한 AI 기반 교육 포털입니다.
                <br />
                수업 준비, 학급 관리, 업무 처리까지 가온빛이 함께합니다.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
                <Button size="lg" asChild>
                  <Link href="/auth/register">
                    무료로 시작하기
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/columns">AI 칼럼 읽어보기</Link>
                </Button>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                현재 <span className="font-semibold text-foreground">5,000+</span> 선생님이 이용 중
              </p>
            </div>
          </div>

          {/* Background decoration */}
          <div className="absolute -top-40 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-amber-200/30 blur-3xl" />
          <div className="absolute -bottom-20 left-20 h-60 w-60 rounded-full bg-orange-200/30 blur-3xl" />
          <div className="absolute -bottom-20 right-20 h-60 w-60 rounded-full bg-amber-200/30 blur-3xl" />
        </section>

        {/* Features Section */}
        <section className="py-20 md:py-28">
          <div className="container">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-3xl font-bold md:text-4xl">주요 기능</h2>
              <p className="text-lg text-muted-foreground">
                AI 기술로 선생님의 업무를 혁신합니다
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <Card
                  key={feature.title}
                  className="group relative overflow-hidden transition-all hover:shadow-lg"
                >
                  <Link href={feature.href} className="absolute inset-0 z-10" />
                  <CardHeader>
                    <div className="mb-2 flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 text-white">
                        <feature.icon className="h-5 w-5" />
                      </div>
                      {feature.badge && (
                        <Badge variant="secondary">{feature.badge}</Badge>
                      )}
                    </div>
                    <CardTitle className="flex items-center gap-2 group-hover:text-amber-600 transition-colors">
                      {feature.title}
                      <ArrowRight className="h-4 w-4 opacity-0 transition-all group-hover:opacity-100 group-hover:translate-x-1" />
                    </CardTitle>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section className="bg-muted/30 py-20 md:py-28">
          <div className="container">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-3xl font-bold md:text-4xl">가온빛을 선택해야 하는 이유</h2>
              <p className="text-lg text-muted-foreground">
                선생님의 시간과 에너지를 아껴드립니다
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              {benefits.map((benefit) => (
                <div key={benefit.title} className="text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white">
                    <benefit.icon className="h-8 w-8" />
                  </div>
                  <h3 className="mb-2 text-xl font-semibold">{benefit.title}</h3>
                  <p className="text-muted-foreground">{benefit.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-20 md:py-28">
          <div className="container">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-3xl font-bold md:text-4xl">선생님들의 후기</h2>
              <p className="text-lg text-muted-foreground">
                이미 많은 선생님들이 가온빛과 함께하고 있습니다
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {testimonials.map((testimonial) => (
                <Card key={testimonial.name}>
                  <CardHeader>
                    <div className="flex items-center gap-1 mb-2">
                      {Array.from({ length: testimonial.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-4 w-4 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                    <CardDescription className="text-base text-foreground">
                      "{testimonial.content}"
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="font-medium">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {testimonial.role}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="bg-muted/30 py-20 md:py-28">
          <div className="container">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-3xl font-bold md:text-4xl">요금제</h2>
              <p className="text-lg text-muted-foreground">
                필요에 맞는 플랜을 선택하세요
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              {pricingPlans.map((plan) => (
                <Card
                  key={plan.name}
                  className={`relative ${plan.popular ? 'border-amber-500 shadow-lg' : ''}`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge className="bg-gradient-to-r from-amber-500 to-orange-500">
                        인기
                      </Badge>
                    </div>
                  )}
                  <CardHeader className="text-center">
                    <CardTitle>{plan.name}</CardTitle>
                    <div className="my-4">
                      <span className="text-4xl font-bold">
                        {plan.price === '문의' ? '' : '₩'}
                        {plan.price}
                      </span>
                      {plan.price !== '문의' && (
                        <span className="text-muted-foreground">/월</span>
                      )}
                    </div>
                    <CardDescription>{plan.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3 mb-6">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      className="w-full"
                      variant={plan.popular ? 'default' : 'outline'}
                    >
                      {plan.cta}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 md:py-28">
          <div className="container">
            <div className="rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 p-8 md:p-12">
              <div className="mx-auto max-w-2xl text-center text-white">
                <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                  지금 바로 시작하세요
                </h2>
                <p className="mb-8 text-lg opacity-90">
                  가온빛과 함께 더 효율적인 교육 환경을 만들어보세요.
                  <br />
                  첫 달 무료 체험을 제공합니다.
                </p>
                <Button size="lg" variant="secondary" asChild>
                  <Link href="/auth/register">
                    무료 체험 시작하기
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
