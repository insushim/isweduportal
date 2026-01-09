'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  FileText,
  Search,
  Upload,
  Download,
  Eye,
  Heart,
  Star,
  Filter,
  Grid3X3,
  List,
  BookOpen,
  Calculator,
  Globe,
  Beaker,
  Music,
  Palette,
  Dumbbell,
} from 'lucide-react'

const subjects = [
  { id: 'all', name: '전체', icon: Grid3X3 },
  { id: 'korean', name: '국어', icon: BookOpen },
  { id: 'math', name: '수학', icon: Calculator },
  { id: 'social', name: '사회', icon: Globe },
  { id: 'science', name: '과학', icon: Beaker },
  { id: 'music', name: '음악', icon: Music },
  { id: 'art', name: '미술', icon: Palette },
  { id: 'pe', name: '체육', icon: Dumbbell },
]

const resourceTypes = [
  { id: 'all', name: '전체' },
  { id: 'worksheet', name: '학습지' },
  { id: 'ppt', name: 'PPT' },
  { id: 'lesson_plan', name: '수업 계획안' },
  { id: 'activity', name: '활동 자료' },
  { id: 'evaluation', name: '평가 자료' },
  { id: 'video', name: '동영상' },
  { id: 'other', name: '기타' },
]

const mockResources = [
  {
    id: 1,
    title: '4학년 수학 - 분수의 덧셈과 뺄셈 학습지',
    description: '분모가 같은 분수의 덧셈과 뺄셈 연습 문제 30문항 포함',
    subject: '수학',
    grade: '4학년',
    type: '학습지',
    format: 'PDF',
    author: '김선생',
    authorImage: null,
    downloads: 1234,
    likes: 89,
    rating: 4.8,
    reviews: 23,
    price: 0,
    isPremium: false,
    createdAt: '2024-01-08',
  },
  {
    id: 2,
    title: '과학 실험 - 자석의 성질 PPT',
    description: '자석의 극, 인력과 척력, 자기장에 대한 수업 자료',
    subject: '과학',
    grade: '3학년',
    type: 'PPT',
    format: 'PPTX',
    author: '이교사',
    authorImage: null,
    downloads: 876,
    likes: 56,
    rating: 4.6,
    reviews: 15,
    price: 1000,
    isPremium: true,
    createdAt: '2024-01-07',
  },
  {
    id: 3,
    title: '국어 독서록 양식 (1~6학년)',
    description: '학년별 맞춤 독서록 양식 세트, 총 12종',
    subject: '국어',
    grade: '전체',
    type: '활동 자료',
    format: 'HWP',
    author: '박선생',
    authorImage: null,
    downloads: 2345,
    likes: 167,
    rating: 4.9,
    reviews: 45,
    price: 0,
    isPremium: false,
    createdAt: '2024-01-06',
  },
  {
    id: 4,
    title: '사회 - 우리 지역의 역사 수업 계획안',
    description: '10차시 분량의 상세 수업 계획안과 활동지 포함',
    subject: '사회',
    grade: '4학년',
    type: '수업 계획안',
    format: 'PDF',
    author: '최교사',
    authorImage: null,
    downloads: 543,
    likes: 34,
    rating: 4.5,
    reviews: 12,
    price: 2000,
    isPremium: true,
    createdAt: '2024-01-05',
  },
  {
    id: 5,
    title: '음악 - 리코더 연주 기초 악보집',
    description: '초등학생용 리코더 기초 악보 20곡 수록',
    subject: '음악',
    grade: '3학년',
    type: '활동 자료',
    format: 'PDF',
    author: '정선생',
    authorImage: null,
    downloads: 432,
    likes: 28,
    rating: 4.7,
    reviews: 9,
    price: 0,
    isPremium: false,
    createdAt: '2024-01-04',
  },
  {
    id: 6,
    title: '체육 - 축구 기초 동작 지도안',
    description: '축구 기초 기술 지도를 위한 10차시 수업 자료',
    subject: '체육',
    grade: '5학년',
    type: '수업 계획안',
    format: 'PDF',
    author: '한교사',
    authorImage: null,
    downloads: 321,
    likes: 21,
    rating: 4.4,
    reviews: 7,
    price: 0,
    isPremium: false,
    createdAt: '2024-01-03',
  },
]

export default function ResourcesPage() {
  const [selectedSubject, setSelectedSubject] = useState('all')
  const [selectedType, setSelectedType] = useState('all')
  const [selectedGrade, setSelectedGrade] = useState('all')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [searchTerm, setSearchTerm] = useState('')

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-gradient-to-b from-green-50 to-white py-12">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <Badge className="mb-4" variant="secondary">
                <FileText className="mr-1 h-3 w-3" />
                12,000+ 수업 자료
              </Badge>
              <h1 className="mb-4 text-3xl font-bold md:text-4xl">수업 자료실</h1>
              <p className="mb-8 text-muted-foreground">
                선생님들이 직접 만든 양질의 수업 자료를 공유하고 다운로드하세요
              </p>
              <div className="flex gap-2 max-w-lg mx-auto">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="자료 검색..."
                    className="pl-9"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button>
                  <Upload className="mr-2 h-4 w-4" />
                  자료 올리기
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Subject Tabs */}
        <section className="border-b py-4">
          <div className="container">
            <div className="flex gap-2 overflow-x-auto pb-2">
              {subjects.map((subject) => (
                <Button
                  key={subject.id}
                  variant={selectedSubject === subject.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedSubject(subject.id)}
                  className="shrink-0"
                >
                  <subject.icon className="mr-1 h-4 w-4" />
                  {subject.name}
                </Button>
              ))}
            </div>
          </div>
        </section>

        {/* Filters & Content */}
        <section className="py-8">
          <div className="container">
            {/* Filters */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <Select value={selectedGrade} onValueChange={setSelectedGrade}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder="학년" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">전체 학년</SelectItem>
                    {[1, 2, 3, 4, 5, 6].map((grade) => (
                      <SelectItem key={grade} value={String(grade)}>
                        {grade}학년
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={selectedType} onValueChange={setSelectedType}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="자료 유형" />
                  </SelectTrigger>
                  <SelectContent>
                    {resourceTypes.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        {type.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button variant="outline" size="icon">
                  <Filter className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="icon"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'ghost'}
                  size="icon"
                  onClick={() => setViewMode('list')}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Resources Grid */}
            <div
              className={
                viewMode === 'grid'
                  ? 'grid gap-6 md:grid-cols-2 lg:grid-cols-3'
                  : 'space-y-4'
              }
            >
              {mockResources.map((resource) => (
                <Link key={resource.id} href={`/resources/${resource.id}`}>
                  <Card className="group h-full transition-all hover:shadow-lg">
                    {viewMode === 'grid' ? (
                      <>
                        <div className="aspect-[4/3] bg-gradient-to-br from-slate-100 to-slate-200 relative">
                          <div className="absolute inset-0 flex items-center justify-center">
                            <FileText className="h-16 w-16 text-slate-400" />
                          </div>
                          {resource.isPremium && (
                            <Badge className="absolute top-2 right-2 bg-gradient-to-r from-amber-500 to-orange-500">
                              프리미엄
                            </Badge>
                          )}
                        </div>
                        <CardHeader className="pb-2">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="secondary" className="text-xs">
                              {resource.subject}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {resource.grade}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {resource.type}
                            </Badge>
                          </div>
                          <CardTitle className="text-base line-clamp-2 group-hover:text-primary transition-colors">
                            {resource.title}
                          </CardTitle>
                          <CardDescription className="line-clamp-2 text-sm">
                            {resource.description}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Avatar className="h-6 w-6">
                                <AvatarImage src={resource.authorImage || undefined} />
                                <AvatarFallback className="text-xs">
                                  {resource.author.charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-sm text-muted-foreground">
                                {resource.author}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 text-amber-500">
                              <Star className="h-4 w-4 fill-current" />
                              <span className="text-sm font-medium">
                                {resource.rating}
                              </span>
                            </div>
                          </div>
                          <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
                            <div className="flex items-center gap-3">
                              <span className="flex items-center gap-1">
                                <Download className="h-3 w-3" />
                                {resource.downloads.toLocaleString()}
                              </span>
                              <span className="flex items-center gap-1">
                                <Heart className="h-3 w-3" />
                                {resource.likes}
                              </span>
                            </div>
                            <span className="font-medium text-foreground">
                              {resource.price === 0
                                ? '무료'
                                : `${resource.price.toLocaleString()}P`}
                            </span>
                          </div>
                        </CardContent>
                      </>
                    ) : (
                      <CardContent className="flex items-center gap-4 p-4">
                        <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-muted">
                          <FileText className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="secondary" className="text-xs">
                              {resource.subject}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {resource.grade}
                            </Badge>
                            {resource.isPremium && (
                              <Badge className="text-xs bg-gradient-to-r from-amber-500 to-orange-500">
                                프리미엄
                              </Badge>
                            )}
                          </div>
                          <h3 className="font-medium group-hover:text-primary transition-colors truncate">
                            {resource.title}
                          </h3>
                          <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                            <span>{resource.author}</span>
                            <span className="flex items-center gap-1">
                              <Star className="h-3 w-3 text-amber-500 fill-current" />
                              {resource.rating}
                            </span>
                            <span className="flex items-center gap-1">
                              <Download className="h-3 w-3" />
                              {resource.downloads.toLocaleString()}
                            </span>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-semibold">
                            {resource.price === 0
                              ? '무료'
                              : `${resource.price.toLocaleString()}P`}
                          </span>
                        </div>
                      </CardContent>
                    )}
                  </Card>
                </Link>
              ))}
            </div>

            {/* Load More */}
            <div className="mt-8 text-center">
              <Button variant="outline" size="lg">
                더 많은 자료 보기
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
