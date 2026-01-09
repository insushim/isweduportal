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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  User,
  Bell,
  Shield,
  Palette,
  Upload,
  Save,
  Mail,
  MessageSquare,
  Sparkles,
  Moon,
  Sun,
  Monitor,
  Trash2,
  AlertTriangle,
} from 'lucide-react'

export default function SettingsPage() {
  const { data: session, status } = useSession()
  const [theme, setTheme] = useState('system')
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    marketing: false,
    newColumn: true,
    comment: true,
    like: false,
  })

  if (status === 'unauthenticated') {
    redirect('/auth/login')
  }

  // Mock user data
  const user = {
    name: session?.user?.name || '사용자',
    email: session?.user?.email || 'user@example.com',
    image: session?.user?.image,
    nickname: '열정쌤',
    school: '서울초등학교',
    grade: '4학년',
    bio: '아이들과 함께 성장하는 교사입니다.',
    createdAt: '2024-01-01',
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 overflow-auto">
          <div className="container max-w-4xl py-8">
            <div className="mb-8">
              <h1 className="text-2xl font-bold">설정</h1>
              <p className="text-muted-foreground">
                계정 및 앱 설정을 관리합니다
              </p>
            </div>

            <Tabs defaultValue="profile" className="space-y-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="profile" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span className="hidden sm:inline">프로필</span>
                </TabsTrigger>
                <TabsTrigger value="notifications" className="flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  <span className="hidden sm:inline">알림</span>
                </TabsTrigger>
                <TabsTrigger value="appearance" className="flex items-center gap-2">
                  <Palette className="h-4 w-4" />
                  <span className="hidden sm:inline">테마</span>
                </TabsTrigger>
                <TabsTrigger value="security" className="flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  <span className="hidden sm:inline">보안</span>
                </TabsTrigger>
              </TabsList>

              {/* Profile Tab */}
              <TabsContent value="profile">
                <Card>
                  <CardHeader>
                    <CardTitle>프로필 정보</CardTitle>
                    <CardDescription>
                      다른 사용자에게 보여지는 정보를 관리합니다
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Avatar */}
                    <div className="flex items-center gap-6">
                      <Avatar className="h-24 w-24">
                        <AvatarImage src={user.image || undefined} />
                        <AvatarFallback className="text-2xl">
                          {user.name?.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="space-y-2">
                        <Button variant="outline">
                          <Upload className="mr-2 h-4 w-4" />
                          사진 변경
                        </Button>
                        <p className="text-sm text-muted-foreground">
                          JPG, PNG, GIF 최대 2MB
                        </p>
                      </div>
                    </div>

                    {/* Form */}
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="name">이름</Label>
                        <Input id="name" defaultValue={user.name} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="nickname">닉네임</Label>
                        <Input id="nickname" defaultValue={user.nickname} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">이메일</Label>
                        <Input id="email" type="email" defaultValue={user.email} disabled />
                        <p className="text-xs text-muted-foreground">
                          이메일은 변경할 수 없습니다
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="school">소속 학교</Label>
                        <Input id="school" defaultValue={user.school} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="grade">담당 학년</Label>
                        <Select defaultValue="4">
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
                      <Label htmlFor="bio">자기소개</Label>
                      <Textarea
                        id="bio"
                        defaultValue={user.bio}
                        placeholder="간단한 자기소개를 입력해주세요"
                        rows={3}
                      />
                    </div>

                    <div className="flex justify-end">
                      <Button>
                        <Save className="mr-2 h-4 w-4" />
                        저장하기
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Notifications Tab */}
              <TabsContent value="notifications">
                <Card>
                  <CardHeader>
                    <CardTitle>알림 설정</CardTitle>
                    <CardDescription>
                      알림을 받을 방법과 종류를 선택합니다
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Notification Methods */}
                    <div className="space-y-4">
                      <h3 className="text-sm font-medium">알림 수신 방법</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Mail className="h-5 w-5 text-muted-foreground" />
                            <div>
                              <p className="font-medium">이메일 알림</p>
                              <p className="text-sm text-muted-foreground">
                                중요한 알림을 이메일로 받습니다
                              </p>
                            </div>
                          </div>
                          <Switch
                            checked={notifications.email}
                            onCheckedChange={(checked: boolean) =>
                              setNotifications({ ...notifications, email: checked })
                            }
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Bell className="h-5 w-5 text-muted-foreground" />
                            <div>
                              <p className="font-medium">푸시 알림</p>
                              <p className="text-sm text-muted-foreground">
                                브라우저 푸시 알림을 받습니다
                              </p>
                            </div>
                          </div>
                          <Switch
                            checked={notifications.push}
                            onCheckedChange={(checked: boolean) =>
                              setNotifications({ ...notifications, push: checked })
                            }
                          />
                        </div>
                      </div>
                    </div>

                    {/* Notification Types */}
                    <div className="space-y-4">
                      <h3 className="text-sm font-medium">알림 종류</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Sparkles className="h-5 w-5 text-muted-foreground" />
                            <div>
                              <p className="font-medium">새 AI 칼럼</p>
                              <p className="text-sm text-muted-foreground">
                                새로운 AI 교육 칼럼이 발행되면 알림
                              </p>
                            </div>
                          </div>
                          <Switch
                            checked={notifications.newColumn}
                            onCheckedChange={(checked: boolean) =>
                              setNotifications({ ...notifications, newColumn: checked })
                            }
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <MessageSquare className="h-5 w-5 text-muted-foreground" />
                            <div>
                              <p className="font-medium">댓글 알림</p>
                              <p className="text-sm text-muted-foreground">
                                내 게시글에 댓글이 달리면 알림
                              </p>
                            </div>
                          </div>
                          <Switch
                            checked={notifications.comment}
                            onCheckedChange={(checked: boolean) =>
                              setNotifications({ ...notifications, comment: checked })
                            }
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Mail className="h-5 w-5 text-muted-foreground" />
                            <div>
                              <p className="font-medium">마케팅 정보</p>
                              <p className="text-sm text-muted-foreground">
                                이벤트 및 프로모션 정보 수신
                              </p>
                            </div>
                          </div>
                          <Switch
                            checked={notifications.marketing}
                            onCheckedChange={(checked: boolean) =>
                              setNotifications({ ...notifications, marketing: checked })
                            }
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Button>
                        <Save className="mr-2 h-4 w-4" />
                        저장하기
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Appearance Tab */}
              <TabsContent value="appearance">
                <Card>
                  <CardHeader>
                    <CardTitle>테마 설정</CardTitle>
                    <CardDescription>
                      앱의 외관을 취향에 맞게 설정합니다
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <h3 className="text-sm font-medium">테마</h3>
                      <div className="grid grid-cols-3 gap-4">
                        <button
                          onClick={() => setTheme('light')}
                          className={`flex flex-col items-center gap-2 rounded-lg border p-4 transition-colors ${
                            theme === 'light' ? 'border-primary bg-primary/5' : 'hover:bg-muted'
                          }`}
                        >
                          <Sun className="h-6 w-6" />
                          <span className="text-sm font-medium">라이트</span>
                        </button>
                        <button
                          onClick={() => setTheme('dark')}
                          className={`flex flex-col items-center gap-2 rounded-lg border p-4 transition-colors ${
                            theme === 'dark' ? 'border-primary bg-primary/5' : 'hover:bg-muted'
                          }`}
                        >
                          <Moon className="h-6 w-6" />
                          <span className="text-sm font-medium">다크</span>
                        </button>
                        <button
                          onClick={() => setTheme('system')}
                          className={`flex flex-col items-center gap-2 rounded-lg border p-4 transition-colors ${
                            theme === 'system' ? 'border-primary bg-primary/5' : 'hover:bg-muted'
                          }`}
                        >
                          <Monitor className="h-6 w-6" />
                          <span className="text-sm font-medium">시스템</span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-sm font-medium">폰트 크기</h3>
                      <Select defaultValue="medium">
                        <SelectTrigger className="w-[200px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="small">작게</SelectItem>
                          <SelectItem value="medium">보통</SelectItem>
                          <SelectItem value="large">크게</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex justify-end">
                      <Button>
                        <Save className="mr-2 h-4 w-4" />
                        저장하기
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Security Tab */}
              <TabsContent value="security">
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>비밀번호 변경</CardTitle>
                      <CardDescription>
                        계정 보안을 위해 주기적으로 비밀번호를 변경해주세요
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="current-password">현재 비밀번호</Label>
                        <Input id="current-password" type="password" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="new-password">새 비밀번호</Label>
                        <Input id="new-password" type="password" />
                        <p className="text-xs text-muted-foreground">
                          8자 이상, 영문/숫자/특수문자 포함
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirm-password">새 비밀번호 확인</Label>
                        <Input id="confirm-password" type="password" />
                      </div>
                      <div className="flex justify-end">
                        <Button>비밀번호 변경</Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>연결된 계정</CardTitle>
                      <CardDescription>
                        소셜 로그인으로 연결된 계정을 관리합니다
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                            <svg className="h-5 w-5" viewBox="0 0 24 24">
                              <path
                                fill="currentColor"
                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                              />
                              <path
                                fill="currentColor"
                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                              />
                              <path
                                fill="currentColor"
                                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                              />
                              <path
                                fill="currentColor"
                                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                              />
                            </svg>
                          </div>
                          <div>
                            <p className="font-medium">Google</p>
                            <p className="text-sm text-muted-foreground">연결됨</p>
                          </div>
                        </div>
                        <Button variant="outline" size="sm">
                          연결 해제
                        </Button>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                            </svg>
                          </div>
                          <div>
                            <p className="font-medium">GitHub</p>
                            <p className="text-sm text-muted-foreground">연결 안됨</p>
                          </div>
                        </div>
                        <Button variant="outline" size="sm">
                          연결하기
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-destructive">
                    <CardHeader>
                      <CardTitle className="text-destructive flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5" />
                        위험 구역
                      </CardTitle>
                      <CardDescription>
                        아래 작업은 되돌릴 수 없습니다
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">계정 삭제</p>
                          <p className="text-sm text-muted-foreground">
                            모든 데이터가 영구적으로 삭제됩니다
                          </p>
                        </div>
                        <Button variant="destructive">
                          <Trash2 className="mr-2 h-4 w-4" />
                          계정 삭제
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  )
}
