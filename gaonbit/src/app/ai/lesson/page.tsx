'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import { Header } from '@/components/layout/header'
import { Sidebar } from '@/components/layout/sidebar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Sparkles,
  BookOpen,
  Clock,
  Target,
  ListChecks,
  FileText,
  Copy,
  Download,
  RefreshCw,
  History,
  Loader2,
  CheckCircle,
} from 'lucide-react'
import { trpc } from '@/lib/trpc'

const subjects = [
  { value: 'korean', label: '국어' },
  { value: 'math', label: '수학' },
  { value: 'social', label: '사회' },
  { value: 'science', label: '과학' },
  { value: 'english', label: '영어' },
  { value: 'moral', label: '도덕' },
  { value: 'music', label: '음악' },
  { value: 'art', label: '미술' },
  { value: 'pe', label: '체육' },
  { value: 'practical', label: '실과' },
]

const recentLessons = [
  {
    id: 1,
    title: '분수의 덧셈과 뺄셈',
    subject: '수학',
    grade: '4학년',
    date: '2024-01-08',
  },
  {
    id: 2,
    title: '글의 짜임 이해하기',
    subject: '국어',
    grade: '4학년',
    date: '2024-01-07',
  },
  {
    id: 3,
    title: '우리 지역의 역사',
    subject: '사회',
    grade: '4학년',
    date: '2024-01-05',
  },
]

export default function LessonPage() {
  const { status } = useSession()
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedLesson, setGeneratedLesson] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    subject: '',
    grade: '',
    unit: '',
    topic: '',
    duration: '40',
    objectives: '',
    materials: '',
    additionalNotes: '',
  })

  if (status === 'unauthenticated') {
    redirect('/auth/login')
  }

  const handleGenerate = async () => {
    setIsGenerating(true)
    // Simulate AI generation
    setTimeout(() => {
      setGeneratedLesson(`# ${formData.topic || '분수의 덧셈'} 수업 계획안

## 📚 기본 정보
- **교과**: ${formData.subject || '수학'}
- **학년**: ${formData.grade || '4'}학년
- **단원**: ${formData.unit || '분수'}
- **차시**: 1/4 차시
- **수업 시간**: ${formData.duration}분

## 🎯 학습 목표
1. 분모가 같은 분수의 덧셈 원리를 이해할 수 있다.
2. 분모가 같은 분수의 덧셈을 계산할 수 있다.
3. 실생활에서 분수의 덧셈이 필요한 상황을 찾을 수 있다.

## 📋 수업 흐름

### 도입 (5분)
- 전시 학습 확인: 분수의 개념 복습
- 동기 유발: 피자 나누기 상황 제시
- 학습 문제 안내

### 전개 (30분)

#### 활동 1: 분수의 덧셈 원리 탐구 (10분)
- 분수 모델을 활용하여 덧셈 원리 발견
- 분모가 같을 때 분자끼리 더하는 원리 이해
- 교사 시범 및 안내

#### 활동 2: 다양한 문제 해결 (15분)
- 기본 문제 연습
- 짝 활동을 통한 문제 해결
- 실생활 문제 적용

#### 활동 3: 발표 및 정리 (5분)
- 모둠별 문제 해결 과정 발표
- 오개념 수정 및 보충

### 정리 (5분)
- 학습 내용 정리
- 형성 평가 (3문제)
- 차시 예고: 분모가 같은 분수의 뺄셈

## 📝 평가 계획
| 평가 영역 | 평가 기준 | 평가 방법 |
|---------|---------|---------|
| 이해 | 분수 덧셈의 원리를 설명할 수 있는가? | 관찰평가 |
| 적용 | 분수의 덧셈을 정확하게 계산할 수 있는가? | 형성평가 |
| 태도 | 적극적으로 활동에 참여하는가? | 관찰평가 |

## 🛠️ 준비물
- 분수 모델 (원형, 직사각형)
- 학습지
- PPT 자료
- 조작 교구

## 💡 지도상의 유의점
- 분수 개념이 부족한 학생을 위한 개별 지도 준비
- 구체물 조작을 충분히 활용하여 원리 이해 유도
- 실생활 맥락을 통해 학습의 필요성 인식 유도

## 📌 참고 자료
- 교과서 pp. 52-55
- 교사용 지도서 pp. 78-82
- 에듀넷 분수 학습 자료`)
      setIsGenerating(false)
    }, 3000)
  }

  const handleCopy = () => {
    if (generatedLesson) {
      navigator.clipboard.writeText(generatedLesson)
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 overflow-auto">
          <div className="container py-8">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-2xl font-bold">AI 수업 생성</h1>
              <p className="text-muted-foreground">
                AI가 맞춤형 수업 계획을 만들어 드립니다
              </p>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
              {/* Input Form */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-amber-500" />
                      수업 정보 입력
                    </CardTitle>
                    <CardDescription>
                      수업 정보를 입력하면 AI가 수업 계획을 생성합니다
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>교과</Label>
                        <Select
                          value={formData.subject}
                          onValueChange={(v) =>
                            setFormData({ ...formData, subject: v })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="교과 선택" />
                          </SelectTrigger>
                          <SelectContent>
                            {subjects.map((subject) => (
                              <SelectItem key={subject.value} value={subject.value}>
                                {subject.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>학년</Label>
                        <Select
                          value={formData.grade}
                          onValueChange={(v) =>
                            setFormData({ ...formData, grade: v })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="학년 선택" />
                          </SelectTrigger>
                          <SelectContent>
                            {[1, 2, 3, 4, 5, 6].map((grade) => (
                              <SelectItem key={grade} value={String(grade)}>
                                {grade}학년
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>단원</Label>
                      <Input
                        placeholder="예: 3. 분수의 덧셈과 뺄셈"
                        value={formData.unit}
                        onChange={(e) =>
                          setFormData({ ...formData, unit: e.target.value })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>학습 주제</Label>
                      <Input
                        placeholder="예: 분모가 같은 분수의 덧셈"
                        value={formData.topic}
                        onChange={(e) =>
                          setFormData({ ...formData, topic: e.target.value })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>수업 시간 (분)</Label>
                      <Select
                        value={formData.duration}
                        onValueChange={(v) =>
                          setFormData({ ...formData, duration: v })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="40">40분 (1차시)</SelectItem>
                          <SelectItem value="80">80분 (블록타임)</SelectItem>
                          <SelectItem value="120">120분 (프로젝트)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>학습 목표 (선택)</Label>
                      <Textarea
                        placeholder="달성하고자 하는 학습 목표를 입력하세요"
                        value={formData.objectives}
                        onChange={(e) =>
                          setFormData({ ...formData, objectives: e.target.value })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>추가 요청사항 (선택)</Label>
                      <Textarea
                        placeholder="특별히 포함하고 싶은 활동이나 요청사항을 입력하세요"
                        value={formData.additionalNotes}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            additionalNotes: e.target.value,
                          })
                        }
                      />
                    </div>

                    <Button
                      className="w-full"
                      size="lg"
                      onClick={handleGenerate}
                      disabled={isGenerating}
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          수업 계획 생성 중...
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-4 w-4" />
                          AI 수업 생성하기
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>

                {/* Recent Lessons */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <History className="h-4 w-4" />
                      최근 생성한 수업
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {recentLessons.map((lesson) => (
                        <div
                          key={lesson.id}
                          className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 cursor-pointer"
                        >
                          <div>
                            <p className="font-medium">{lesson.title}</p>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Badge variant="secondary" className="text-xs">
                                {lesson.subject}
                              </Badge>
                              <span>{lesson.grade}</span>
                              <span>·</span>
                              <span>{lesson.date}</span>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm">
                            불러오기
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Generated Lesson */}
              <div>
                <Card className="sticky top-4">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        생성된 수업 계획
                      </CardTitle>
                      {generatedLesson && (
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="icon" onClick={handleCopy}>
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={handleGenerate}
                          >
                            <RefreshCw className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    {isGenerating ? (
                      <div className="flex flex-col items-center justify-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
                        <p className="mt-4 text-muted-foreground">
                          AI가 수업 계획을 생성하고 있습니다...
                        </p>
                        <p className="text-sm text-muted-foreground">
                          잠시만 기다려주세요
                        </p>
                      </div>
                    ) : generatedLesson ? (
                      <ScrollArea className="h-[600px]">
                        <div className="prose prose-sm max-w-none dark:prose-invert">
                          <pre className="whitespace-pre-wrap font-sans text-sm">
                            {generatedLesson}
                          </pre>
                        </div>
                      </ScrollArea>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="mb-4 rounded-full bg-muted p-4">
                          <BookOpen className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <p className="text-muted-foreground">
                          수업 정보를 입력하고
                          <br />
                          AI 수업 생성하기 버튼을 클릭하세요
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
