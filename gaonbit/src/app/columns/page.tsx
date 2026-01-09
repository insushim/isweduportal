import Link from 'next/link'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  BookOpen,
  Search,
  Calendar,
  Eye,
  Heart,
  MessageSquare,
  TrendingUp,
  Clock,
  Sparkles,
} from 'lucide-react'

const columns = [
  {
    id: 1,
    title: '2024년 교실 환경 구성 트렌드: 학습 효과를 높이는 공간 만들기',
    excerpt: '새 학기를 앞두고 교실 환경을 어떻게 구성해야 할지 고민이시죠? 2024년 교실 환경 트렌드와 함께 학습 효과를 높일 수 있는 공간 구성 방법을 알려드립니다.',
    category: '교실 운영',
    date: '2024-01-09',
    readTime: '5분',
    views: 1234,
    likes: 89,
    comments: 23,
    featured: true,
    image: '/images/classroom.jpg',
  },
  {
    id: 2,
    title: 'AI를 활용한 개별화 학습 지도: 실제 적용 사례와 방법',
    excerpt: 'AI 기술을 활용하여 학생 개개인의 수준에 맞는 맞춤형 학습을 제공하는 방법을 알아봅니다. 실제 현장에서 적용 가능한 구체적인 사례를 소개합니다.',
    category: 'AI 활용',
    date: '2024-01-08',
    readTime: '7분',
    views: 2156,
    likes: 156,
    comments: 45,
    featured: true,
    image: '/images/ai-learning.jpg',
  },
  {
    id: 3,
    title: '학생 참여를 높이는 협동 학습 전략 5가지',
    excerpt: '수업 시간에 학생들의 적극적인 참여를 이끌어내는 협동 학습 전략을 소개합니다. 모둠 활동부터 프로젝트 학습까지 다양한 방법을 알아봅니다.',
    category: '수업 방법',
    date: '2024-01-07',
    readTime: '6분',
    views: 1876,
    likes: 134,
    comments: 38,
    featured: false,
    image: '/images/cooperation.jpg',
  },
  {
    id: 4,
    title: '교사 번아웃 예방: 일과 삶의 균형 찾기',
    excerpt: '교사로서 업무 스트레스와 번아웃을 예방하고, 건강한 교직 생활을 유지하는 방법에 대해 알아봅니다.',
    category: '교사 복지',
    date: '2024-01-06',
    readTime: '8분',
    views: 3421,
    likes: 267,
    comments: 89,
    featured: false,
    image: '/images/wellness.jpg',
  },
  {
    id: 5,
    title: '디지털 리터러시 교육: 초등학생을 위한 미디어 활용 지도',
    excerpt: '디지털 시대를 살아가는 학생들에게 필수적인 디지털 리터러시를 어떻게 가르칠 수 있을지 구체적인 방법을 제시합니다.',
    category: '디지털 교육',
    date: '2024-01-05',
    readTime: '6분',
    views: 1543,
    likes: 98,
    comments: 31,
    featured: false,
    image: '/images/digital.jpg',
  },
  {
    id: 6,
    title: '학부모 상담 노하우: 효과적인 소통을 위한 가이드',
    excerpt: '학부모와의 효과적인 소통을 위한 상담 기술과 노하우를 공유합니다. 어려운 상담 상황에서의 대처 방법도 함께 알아봅니다.',
    category: '학부모 소통',
    date: '2024-01-04',
    readTime: '7분',
    views: 2087,
    likes: 145,
    comments: 52,
    featured: false,
    image: '/images/counseling.jpg',
  },
]

const categories = [
  '전체',
  '교실 운영',
  'AI 활용',
  '수업 방법',
  '교사 복지',
  '디지털 교육',
  '학부모 소통',
  '평가',
  '특수교육',
]

export default function ColumnsPage() {
  const featuredColumns = columns.filter((c) => c.featured)
  const regularColumns = columns.filter((c) => !c.featured)

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-gradient-to-b from-amber-50 to-white py-12">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <Badge className="mb-4" variant="secondary">
                <Sparkles className="mr-1 h-3 w-3" />
                매일 새로운 칼럼
              </Badge>
              <h1 className="mb-4 text-3xl font-bold md:text-4xl">AI 교육 칼럼</h1>
              <p className="mb-8 text-muted-foreground">
                AI가 매일 생성하는 최신 교육 트렌드와 교수법 인사이트를 만나보세요
              </p>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="관심 있는 주제를 검색해보세요"
                  className="pl-9 max-w-md mx-auto"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="border-b py-4">
          <div className="container">
            <div className="flex gap-2 overflow-x-auto pb-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={category === '전체' ? 'default' : 'outline'}
                  size="sm"
                  className="shrink-0"
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Columns */}
        <section className="py-12">
          <div className="container">
            <h2 className="mb-6 flex items-center gap-2 text-xl font-bold">
              <TrendingUp className="h-5 w-5 text-amber-500" />
              오늘의 추천 칼럼
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              {featuredColumns.map((column) => (
                <Link key={column.id} href={`/columns/${column.id}`}>
                  <Card className="group h-full overflow-hidden transition-all hover:shadow-lg">
                    <div className="aspect-[2/1] bg-gradient-to-br from-amber-100 to-orange-100" />
                    <CardHeader>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary">{column.category}</Badge>
                        <Badge variant="outline" className="gap-1">
                          <Sparkles className="h-3 w-3" />
                          AI 생성
                        </Badge>
                      </div>
                      <CardTitle className="line-clamp-2 group-hover:text-amber-600 transition-colors">
                        {column.title}
                      </CardTitle>
                      <CardDescription className="line-clamp-2">
                        {column.excerpt}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {column.date}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {column.readTime}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {column.views.toLocaleString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Heart className="h-3 w-3" />
                            {column.likes}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* All Columns */}
        <section className="py-12 bg-muted/30">
          <div className="container">
            <h2 className="mb-6 flex items-center gap-2 text-xl font-bold">
              <BookOpen className="h-5 w-5" />
              전체 칼럼
            </h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {regularColumns.map((column) => (
                <Link key={column.id} href={`/columns/${column.id}`}>
                  <Card className="group h-full transition-all hover:shadow-md">
                    <div className="aspect-[3/2] bg-gradient-to-br from-slate-100 to-slate-200" />
                    <CardHeader>
                      <Badge variant="secondary" className="w-fit">
                        {column.category}
                      </Badge>
                      <CardTitle className="text-lg line-clamp-2 group-hover:text-amber-600 transition-colors">
                        {column.title}
                      </CardTitle>
                      <CardDescription className="line-clamp-2">
                        {column.excerpt}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {column.date}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {column.views.toLocaleString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Heart className="h-3 w-3" />
                            {column.likes}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>

            {/* Load More */}
            <div className="mt-8 text-center">
              <Button variant="outline" size="lg">
                더 많은 칼럼 보기
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
