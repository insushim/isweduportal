'use client'

import { useState, useRef, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import { Header } from '@/components/layout/header'
import { Sidebar } from '@/components/layout/sidebar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  MessageCircle,
  Send,
  Sparkles,
  User,
  Bot,
  ThumbsUp,
  ThumbsDown,
  Copy,
  RotateCcw,
  Lightbulb,
  Heart,
  Shield,
  BookOpen,
} from 'lucide-react'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

const suggestedTopics = [
  {
    icon: Heart,
    title: '학급 운영',
    description: '학급 분위기, 규칙 설정',
    prompt: '새 학기 학급 규칙을 어떻게 정하면 좋을까요?',
  },
  {
    icon: Shield,
    title: '학생 지도',
    description: '문제 행동, 상담 방법',
    prompt: '수업 시간에 집중하지 못하는 학생을 어떻게 지도하면 좋을까요?',
  },
  {
    icon: BookOpen,
    title: '수업 고민',
    description: '수업 방법, 평가',
    prompt: '학생들의 참여를 높일 수 있는 수업 방법이 있을까요?',
  },
  {
    icon: Lightbulb,
    title: '업무 스트레스',
    description: '번아웃, 워라밸',
    prompt: '업무 스트레스를 어떻게 관리하면 좋을까요?',
  },
]

const initialMessages: Message[] = [
  {
    id: '1',
    role: 'assistant',
    content: `안녕하세요, 선생님! 👋

저는 가온빛 AI 상담 챗봇입니다. 학급 운영, 학생 지도, 수업 고민, 업무 스트레스 등 교사 생활에서 겪는 다양한 고민을 함께 나눌 수 있습니다.

어떤 이야기를 나눠볼까요? 아래 주제를 선택하시거나 직접 질문해 주세요.`,
    timestamp: new Date(),
  },
]

export default function CounselingPage() {
  const { data: session, status } = useSession()
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  if (status === 'unauthenticated') {
    redirect('/auth/login')
  }

  const handleSend = async (content?: string) => {
    const messageContent = content || input
    if (!messageContent.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: messageContent,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    // Simulate AI response
    setTimeout(() => {
      const aiResponses: Record<string, string> = {
        '새 학기 학급 규칙을 어떻게 정하면 좋을까요?': `좋은 질문이에요! 새 학기 학급 규칙 설정은 1년 학급 운영의 기초가 됩니다.

**효과적인 학급 규칙 설정 방법을 알려드릴게요:**

1️⃣ **학생 참여형 규칙 정하기**
- 학생들이 직접 필요한 규칙을 제안하게 합니다
- 투표나 토론을 통해 함께 결정합니다
- 자신이 정한 규칙이라 더 잘 지키게 됩니다

2️⃣ **긍정적 표현 사용하기**
- "떠들지 않는다" → "경청한다"
- "뛰지 않는다" → "걸어 다닌다"
- 금지보다 행동 지침을 알려주세요

3️⃣ **규칙 수 제한하기**
- 5~7개 이내로 핵심 규칙만 정합니다
- 너무 많으면 기억하기 어렵습니다

4️⃣ **시각화하기**
- 교실에 크게 게시합니다
- 함께 만든 포스터를 활용합니다

5️⃣ **일관성 있게 적용하기**
- 예외 없이 공정하게 적용합니다
- 규칙을 어겼을 때의 결과도 미리 정합니다

**실제 활용 예시:**
- 첫 주에 "우리 반 약속 만들기" 활동을 진행합니다
- 포스트잇에 각자 필요한 규칙을 쓰고 분류합니다
- 비슷한 것끼리 모아 5개 정도로 정리합니다

혹시 특별히 고민되는 부분이 있으신가요? 더 구체적으로 도움드릴 수 있습니다! 😊`,

        '수업 시간에 집중하지 못하는 학생을 어떻게 지도하면 좋을까요?': `수업에 집중하지 못하는 학생 지도, 많은 선생님들이 고민하시는 부분이에요.

**먼저 원인을 파악해 보세요:**

🔍 **집중력 저하 원인 체크리스트**
- 학습 내용이 너무 어렵거나 쉽지 않은지?
- 수면이나 건강 문제는 없는지?
- 가정 환경에 어려움은 없는지?
- ADHD 등 주의력 관련 특성은 없는지?

**효과적인 지도 방법:**

1️⃣ **환경 조성**
- 앞자리 배치로 시선 집중
- 산만한 요소(창문, 친구) 멀리 배치
- 수업 중 자주 이름 불러 참여 유도

2️⃣ **수업 방식 조정**
- 10분 단위로 활동 변화
- 몸을 움직이는 활동 포함
- 학생이 잘하는 역할 부여

3️⃣ **긍정적 강화**
- 조금이라도 집중할 때 즉시 칭찬
- 스티커나 포인트 제도 활용
- 작은 목표부터 성취감 느끼게

4️⃣ **비언어적 신호 활용**
- 눈 마주치기, 어깨 가볍게 터치
- 책상 가까이 다가가기
- 공개적 지적은 피하기

5️⃣ **학부모와 협력**
- 가정에서의 상황 파악
- 일관된 지도 방향 협의

**한 가지 팁:**
"왜 집중 안 해?"보다 "지금 어떤 도움이 필요해?"라고 물어보세요.

더 구체적인 상황을 말씀해 주시면 맞춤 조언을 드릴 수 있어요! 💪`,
      }

      const defaultResponse = `좋은 질문이에요!

${messageContent}에 대해 함께 생각해 볼게요.

교사로서 이런 고민을 하신다는 것 자체가 학생들을 위한 마음이 크시다는 증거입니다.

조금 더 구체적인 상황을 알려주시면 더 맞춤화된 조언을 드릴 수 있어요. 예를 들어:
- 어떤 학년/학급인가요?
- 구체적으로 어떤 상황에서 어려움을 느끼시나요?
- 지금까지 시도해 보신 방법이 있나요?

편하게 말씀해 주세요! 함께 해결 방법을 찾아보아요. 😊`

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiResponses[messageContent] || defaultResponse,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, assistantMessage])
      setIsLoading(false)
    }, 1500)
  }

  const handleTopicClick = (prompt: string) => {
    handleSend(prompt)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 overflow-hidden">
          <div className="flex h-full flex-col">
            {/* Chat Header */}
            <div className="border-b p-4">
              <div className="container flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500">
                    <MessageCircle className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h1 className="font-semibold">AI 상담 챗봇</h1>
                    <p className="text-sm text-muted-foreground">
                      교사를 위한 24시간 상담 서비스
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMessages(initialMessages)}
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  새 대화
                </Button>
              </div>
            </div>

            {/* Chat Messages */}
            <ScrollArea className="flex-1 p-4" ref={scrollRef}>
              <div className="container max-w-3xl space-y-6">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex gap-3 ${
                      message.role === 'user' ? 'flex-row-reverse' : ''
                    }`}
                  >
                    <Avatar className="h-8 w-8 shrink-0">
                      {message.role === 'assistant' ? (
                        <>
                          <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white">
                            <Bot className="h-4 w-4" />
                          </AvatarFallback>
                        </>
                      ) : (
                        <>
                          <AvatarImage src={session?.user?.image || ''} />
                          <AvatarFallback>
                            <User className="h-4 w-4" />
                          </AvatarFallback>
                        </>
                      )}
                    </Avatar>
                    <div
                      className={`flex-1 ${
                        message.role === 'user' ? 'text-right' : ''
                      }`}
                    >
                      <div
                        className={`inline-block rounded-2xl px-4 py-3 ${
                          message.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        }`}
                      >
                        <p className="whitespace-pre-wrap text-sm">
                          {message.content}
                        </p>
                      </div>
                      {message.role === 'assistant' && (
                        <div className="mt-2 flex items-center gap-2">
                          <Button variant="ghost" size="icon" className="h-7 w-7">
                            <ThumbsUp className="h-3 w-3" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7">
                            <ThumbsDown className="h-3 w-3" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7">
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white">
                        <Bot className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="rounded-2xl bg-muted px-4 py-3">
                      <div className="flex gap-1">
                        <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/50 [animation-delay:-0.3s]"></span>
                        <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/50 [animation-delay:-0.15s]"></span>
                        <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/50"></span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Suggested Topics */}
                {messages.length === 1 && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {suggestedTopics.map((topic) => (
                      <Card
                        key={topic.title}
                        className="cursor-pointer transition-all hover:shadow-md"
                        onClick={() => handleTopicClick(topic.prompt)}
                      >
                        <CardContent className="flex items-center gap-3 p-4">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                            <topic.icon className="h-5 w-5 text-muted-foreground" />
                          </div>
                          <div>
                            <p className="font-medium">{topic.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {topic.description}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </ScrollArea>

            {/* Chat Input */}
            <div className="border-t p-4">
              <div className="container max-w-3xl">
                <div className="flex gap-2">
                  <Input
                    ref={inputRef}
                    placeholder="메시지를 입력하세요..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={isLoading}
                    className="flex-1"
                  />
                  <Button
                    onClick={() => handleSend()}
                    disabled={!input.trim() || isLoading}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
                <p className="mt-2 text-center text-xs text-muted-foreground">
                  AI 상담은 참고용이며, 전문 상담이 필요한 경우 전문가와 상담하세요.
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
