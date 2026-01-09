'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Users,
  Search,
  PenSquare,
  MessageSquare,
  Eye,
  Heart,
  TrendingUp,
  Clock,
  Pin,
  Filter,
} from 'lucide-react'

const boards = [
  { id: 'free', name: '자유게시판', description: '자유로운 이야기', icon: '💬', color: 'bg-blue-100' },
  { id: 'question', name: '질문/답변', description: '교육 관련 질문', icon: '❓', color: 'bg-green-100' },
  { id: 'share', name: '수업 나눔', description: '수업 노하우 공유', icon: '📚', color: 'bg-purple-100' },
  { id: 'tips', name: '꿀팁 공유', description: '업무 팁 공유', icon: '💡', color: 'bg-amber-100' },
  { id: 'newbie', name: '신규교사', description: '새내기 선생님', icon: '🌱', color: 'bg-emerald-100' },
  { id: 'senior', name: '경력교사', description: '베테랑 선생님', icon: '🎓', color: 'bg-indigo-100' },
]

const popularPosts = [
  {
    id: 1,
    title: '3월 첫 주 학급 운영 팁 공유합니다',
    board: '수업 나눔',
    author: '김교사',
    authorImage: null,
    views: 1523,
    likes: 89,
    comments: 34,
    createdAt: '2시간 전',
    isPinned: true,
  },
  {
    id: 2,
    title: '새 학기 학부모 상담 어떻게 준비하세요?',
    board: '질문/답변',
    author: '이선생',
    authorImage: null,
    views: 876,
    likes: 45,
    comments: 28,
    createdAt: '3시간 전',
    isPinned: false,
  },
  {
    id: 3,
    title: '수학 교구 추천해주세요 (4학년)',
    board: '질문/답변',
    author: '박교사',
    authorImage: null,
    views: 543,
    likes: 23,
    comments: 19,
    createdAt: '5시간 전',
    isPinned: false,
  },
]

const recentPosts = [
  {
    id: 4,
    title: '오늘 있었던 웃긴 일 ㅋㅋㅋ',
    board: '자유게시판',
    author: '최선생',
    views: 234,
    likes: 15,
    comments: 8,
    createdAt: '30분 전',
  },
  {
    id: 5,
    title: '신규교사 1년차 생존기',
    board: '신규교사',
    author: '정교사',
    views: 456,
    likes: 32,
    comments: 14,
    createdAt: '1시간 전',
  },
  {
    id: 6,
    title: '교실 환경 꾸미기 아이디어 공유',
    board: '꿀팁 공유',
    author: '한선생',
    views: 321,
    likes: 28,
    comments: 11,
    createdAt: '2시간 전',
  },
  {
    id: 7,
    title: '국어 독서록 양식 공유합니다',
    board: '수업 나눔',
    author: '송교사',
    views: 567,
    likes: 41,
    comments: 7,
    createdAt: '3시간 전',
  },
  {
    id: 8,
    title: '학급 회의 진행 방법 조언 부탁드려요',
    board: '질문/답변',
    author: '윤선생',
    views: 189,
    likes: 12,
    comments: 23,
    createdAt: '4시간 전',
  },
]

export default function CommunityPage() {
  const [activeBoard, setActiveBoard] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-gradient-to-b from-blue-50 to-white py-12">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <Badge className="mb-4" variant="secondary">
                <Users className="mr-1 h-3 w-3" />
                전국 5,000+ 선생님이 함께합니다
              </Badge>
              <h1 className="mb-4 text-3xl font-bold md:text-4xl">교사 커뮤니티</h1>
              <p className="mb-8 text-muted-foreground">
                전국의 선생님들과 수업 노하우, 학급 운영 팁을 나눠보세요
              </p>
              <div className="flex gap-2 max-w-md mx-auto">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="게시글 검색..."
                    className="pl-9"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button>
                  <PenSquare className="mr-2 h-4 w-4" />
                  글쓰기
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Boards */}
        <section className="border-b py-6">
          <div className="container">
            <div className="flex gap-3 overflow-x-auto pb-2">
              <Button
                variant={activeBoard === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveBoard('all')}
                className="shrink-0"
              >
                전체
              </Button>
              {boards.map((board) => (
                <Button
                  key={board.id}
                  variant={activeBoard === board.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setActiveBoard(board.id)}
                  className="shrink-0"
                >
                  <span className="mr-1">{board.icon}</span>
                  {board.name}
                </Button>
              ))}
            </div>
          </div>
        </section>

        {/* Content */}
        <section className="py-8">
          <div className="container">
            <div className="grid gap-8 lg:grid-cols-3">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Popular Posts */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-amber-500" />
                      <CardTitle className="text-lg">인기 게시글</CardTitle>
                    </div>
                    <Button variant="ghost" size="sm">
                      더보기
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {popularPosts.map((post) => (
                        <Link
                          key={post.id}
                          href={`/community/posts/${post.id}`}
                          className="group flex items-start gap-4 rounded-lg p-3 transition-colors hover:bg-muted"
                        >
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={post.authorImage || undefined} />
                            <AvatarFallback>{post.author.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              {post.isPinned && (
                                <Pin className="h-3 w-3 text-amber-500" />
                              )}
                              <Badge variant="secondary" className="text-xs">
                                {post.board}
                              </Badge>
                            </div>
                            <h3 className="mt-1 font-medium group-hover:text-primary transition-colors truncate">
                              {post.title}
                            </h3>
                            <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                              <span>{post.author}</span>
                              <span className="flex items-center gap-1">
                                <Eye className="h-3 w-3" />
                                {post.views}
                              </span>
                              <span className="flex items-center gap-1">
                                <Heart className="h-3 w-3" />
                                {post.likes}
                              </span>
                              <span className="flex items-center gap-1">
                                <MessageSquare className="h-3 w-3" />
                                {post.comments}
                              </span>
                            </div>
                          </div>
                          <span className="text-xs text-muted-foreground shrink-0">
                            {post.createdAt}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Recent Posts */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="h-5 w-5" />
                      <CardTitle className="text-lg">최신 게시글</CardTitle>
                    </div>
                    <Button variant="ghost" size="icon">
                      <Filter className="h-4 w-4" />
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {recentPosts.map((post) => (
                        <Link
                          key={post.id}
                          href={`/community/posts/${post.id}`}
                          className="group flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs shrink-0">
                                {post.board}
                              </Badge>
                              <h3 className="font-medium group-hover:text-primary transition-colors truncate">
                                {post.title}
                              </h3>
                            </div>
                            <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                              <span>{post.author}</span>
                              <span>{post.createdAt}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground shrink-0 ml-4">
                            <span className="flex items-center gap-1">
                              <Eye className="h-3 w-3" />
                              {post.views}
                            </span>
                            <span className="flex items-center gap-1">
                              <MessageSquare className="h-3 w-3" />
                              {post.comments}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>

                    <Button variant="outline" className="w-full mt-4">
                      더 많은 게시글 보기
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Board List */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">게시판 목록</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {boards.map((board) => (
                        <Link
                          key={board.id}
                          href={`/community?board=${board.id}`}
                          className={`flex items-center gap-3 rounded-lg p-3 transition-colors hover:bg-muted ${board.color}`}
                        >
                          <span className="text-xl">{board.icon}</span>
                          <div>
                            <p className="font-medium">{board.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {board.description}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Community Stats */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">커뮤니티 현황</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">전체 회원</span>
                        <span className="font-semibold">5,234명</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">오늘 가입</span>
                        <span className="font-semibold text-green-600">+23명</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">전체 게시글</span>
                        <span className="font-semibold">12,456개</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">오늘 게시글</span>
                        <span className="font-semibold text-amber-600">+156개</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Active Users */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">활발한 멤버</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {['김교사', '이선생', '박선생', '최교사', '정선생'].map(
                        (name, i) => (
                          <div key={name} className="flex items-center gap-3">
                            <span className="text-sm font-medium text-muted-foreground w-4">
                              {i + 1}
                            </span>
                            <Avatar className="h-8 w-8">
                              <AvatarFallback>{name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{name}</span>
                          </div>
                        )
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
