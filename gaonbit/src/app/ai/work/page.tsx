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
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  FileText,
  Mail,
  ClipboardList,
  BookOpen,
  Star,
  Sparkles,
  Copy,
  Download,
  RefreshCw,
  Loader2,
  Check,
} from 'lucide-react'

const documentTypes = [
  {
    id: 'notice',
    title: '가정통신문',
    description: '학부모님께 전달할 알림장',
    icon: Mail,
    color: 'from-blue-500 to-cyan-500',
  },
  {
    id: 'newsletter',
    title: '학급 소식지',
    description: '월간/주간 학급 소식',
    icon: BookOpen,
    color: 'from-green-500 to-emerald-500',
  },
  {
    id: 'report',
    title: '생활통지표 소견',
    description: '학생 개별 생활 소견',
    icon: ClipboardList,
    color: 'from-purple-500 to-pink-500',
  },
  {
    id: 'evaluation',
    title: '평가 문항',
    description: '형성평가, 단원평가 문항',
    icon: Star,
    color: 'from-amber-500 to-orange-500',
  },
]

const toneOptions = [
  { value: 'formal', label: '격식체' },
  { value: 'friendly', label: '친근한' },
  { value: 'informative', label: '정보 전달' },
  { value: 'encouraging', label: '격려하는' },
]

export default function WorkPage() {
  const { status } = useSession()
  const [selectedType, setSelectedType] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedContent, setGeneratedContent] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    tone: 'formal',
    additionalInfo: '',
  })

  if (status === 'unauthenticated') {
    redirect('/auth/login')
  }

  const handleGenerate = async () => {
    if (!selectedType) return

    setIsGenerating(true)
    // Simulate AI generation
    setTimeout(() => {
      if (selectedType === 'notice') {
        setGeneratedContent(`가정통신문 제 2024-15호

${formData.title || '겨울 방학 안내'}

학부모님, 안녕하십니까?

차가운 겨울 날씨에도 항상 학교 교육 활동에 관심을 가져주시고 협조해 주시는 학부모님께 깊은 감사의 말씀을 드립니다.

${formData.content || '다가오는 겨울 방학 일정을 다음과 같이 안내해 드립니다.'}

▣ 겨울 방학 기간
- 기간: 2024년 1월 15일(월) ~ 2024년 2월 28일(수)
- 개학일: 2024년 2월 29일(목)

▣ 방학 중 유의사항
1. 규칙적인 생활 습관 유지
2. 안전사고 예방 (교통안전, 화재 예방 등)
3. 독서 습관 기르기
4. 개인 위생 관리 철저

▣ 방학 과제
- 독서록 3편 작성
- 일기 주 2회 이상 작성
- 체험활동 보고서 1편

방학 기간 동안 가정에서 자녀들이 안전하고 건강하게 지낼 수 있도록 지도 부탁드립니다. 새 학기에 건강한 모습으로 만나기를 바랍니다.

감사합니다.

2024년 1월 9일
OO초등학교장`)
      } else if (selectedType === 'report') {
        setGeneratedContent(`[생활통지표 소견]

${formData.title || '김민준 학생 (4학년 2반 1번)'}

학습 태도 및 능력:
민준이는 수업 시간에 적극적으로 참여하며, 특히 수학 교과에서 뛰어난 이해력을 보여줍니다. 문제 해결 과정에서 논리적인 사고력이 돋보이며, 어려운 문제도 끈기 있게 도전하는 모습이 인상적입니다.

교우 관계:
친구들과의 관계가 원만하고, 모둠 활동 시 협동심을 발휘합니다. 특히 친구들이 어려움을 겪을 때 먼저 다가가 도움을 주는 따뜻한 마음씨를 가지고 있습니다.

생활 습관:
정리정돈을 잘하고, 준비물을 빠뜨리지 않습니다. 급식 시간에도 골고루 음식을 먹으며, 식사 예절이 바릅니다.

발전 가능성:
민준이의 수학적 재능을 더욱 발전시킬 수 있도록 심화 학습 기회를 제공하면 좋겠습니다. 발표력을 조금 더 기르면 리더십도 함께 성장할 것으로 기대됩니다.

담임 의견:
밝고 긍정적인 성격으로 학급 분위기를 활기차게 만드는 민준이가 앞으로도 즐겁게 학교생활을 할 수 있도록 가정에서의 따뜻한 관심과 격려를 부탁드립니다.`)
      } else {
        setGeneratedContent(`[${documentTypes.find(d => d.id === selectedType)?.title}]

${formData.title || '제목 없음'}

${formData.content || '내용이 여기에 생성됩니다.'}

---
AI가 생성한 문서입니다. 필요에 따라 수정하여 사용해 주세요.`)
      }
      setIsGenerating(false)
    }, 2500)
  }

  const handleCopy = async () => {
    if (generatedContent) {
      await navigator.clipboard.writeText(generatedContent)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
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
              <h1 className="text-2xl font-bold">AI 업무 도우미</h1>
              <p className="text-muted-foreground">
                가정통신문, 소견문 등 각종 문서를 AI가 작성해 드립니다
              </p>
            </div>

            {/* Document Type Selection */}
            <div className="mb-8">
              <h2 className="mb-4 text-lg font-semibold">문서 유형 선택</h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {documentTypes.map((type) => (
                  <Card
                    key={type.id}
                    className={`cursor-pointer transition-all ${
                      selectedType === type.id
                        ? 'ring-2 ring-primary'
                        : 'hover:shadow-md'
                    }`}
                    onClick={() => setSelectedType(type.id)}
                  >
                    <CardContent className="flex flex-col items-center p-6 text-center">
                      <div
                        className={`mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br ${type.color} text-white`}
                      >
                        <type.icon className="h-7 w-7" />
                      </div>
                      <h3 className="font-semibold">{type.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {type.description}
                      </p>
                      {selectedType === type.id && (
                        <Badge className="mt-2" variant="secondary">
                          선택됨
                        </Badge>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {selectedType && (
              <div className="grid gap-8 lg:grid-cols-2">
                {/* Input Form */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-amber-500" />
                      문서 정보 입력
                    </CardTitle>
                    <CardDescription>
                      문서에 포함될 내용을 입력하세요
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>제목 / 주제</Label>
                      <Input
                        placeholder={
                          selectedType === 'notice'
                            ? '예: 겨울 방학 안내'
                            : selectedType === 'report'
                            ? '예: 김민준 학생 소견'
                            : '문서 제목을 입력하세요'
                        }
                        value={formData.title}
                        onChange={(e) =>
                          setFormData({ ...formData, title: e.target.value })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>주요 내용</Label>
                      <Textarea
                        placeholder={
                          selectedType === 'notice'
                            ? '전달할 주요 내용을 입력하세요 (행사 일정, 준비물 등)'
                            : selectedType === 'report'
                            ? '학생의 특징, 장점, 발전 방향 등을 입력하세요'
                            : '포함할 내용을 입력하세요'
                        }
                        rows={5}
                        value={formData.content}
                        onChange={(e) =>
                          setFormData({ ...formData, content: e.target.value })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>문체</Label>
                      <Select
                        value={formData.tone}
                        onValueChange={(v) =>
                          setFormData({ ...formData, tone: v })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {toneOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>추가 요청사항 (선택)</Label>
                      <Textarea
                        placeholder="특별히 포함하거나 강조할 내용을 입력하세요"
                        rows={3}
                        value={formData.additionalInfo}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            additionalInfo: e.target.value,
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
                          문서 생성 중...
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-4 w-4" />
                          AI로 문서 생성하기
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>

                {/* Generated Content */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        생성된 문서
                      </CardTitle>
                      {generatedContent && (
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={handleCopy}
                          >
                            {copied ? (
                              <Check className="h-4 w-4 text-green-500" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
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
                      <div className="flex flex-col items-center justify-center py-16">
                        <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
                        <p className="mt-4 text-muted-foreground">
                          AI가 문서를 작성하고 있습니다...
                        </p>
                      </div>
                    ) : generatedContent ? (
                      <ScrollArea className="h-[500px]">
                        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
                          {generatedContent}
                        </pre>
                      </ScrollArea>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="mb-4 rounded-full bg-muted p-4">
                          <FileText className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <p className="text-muted-foreground">
                          문서 정보를 입력하고
                          <br />
                          AI로 문서 생성하기 버튼을 클릭하세요
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
