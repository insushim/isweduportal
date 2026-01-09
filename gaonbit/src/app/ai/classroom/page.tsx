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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  Plus,
  Users,
  Calendar,
  MessageSquare,
  LayoutGrid,
  Settings,
  Search,
  Filter,
  MoreVertical,
  CheckCircle,
  XCircle,
  Clock,
} from 'lucide-react'
import { trpc } from '@/lib/trpc'

const mockStudents = [
  { id: '1', number: 1, name: '김민준', gender: 'MALE', status: 'present' },
  { id: '2', number: 2, name: '이서연', gender: 'FEMALE', status: 'present' },
  { id: '3', number: 3, name: '박지호', gender: 'MALE', status: 'absent' },
  { id: '4', number: 4, name: '최수아', gender: 'FEMALE', status: 'present' },
  { id: '5', number: 5, name: '정하은', gender: 'FEMALE', status: 'late' },
  { id: '6', number: 6, name: '강도윤', gender: 'MALE', status: 'present' },
  { id: '7', number: 7, name: '윤서준', gender: 'MALE', status: 'present' },
  { id: '8', number: 8, name: '장예린', gender: 'FEMALE', status: 'present' },
]

const statusColors = {
  present: 'bg-green-100 text-green-700',
  absent: 'bg-red-100 text-red-700',
  late: 'bg-yellow-100 text-yellow-700',
  early: 'bg-blue-100 text-blue-700',
}

const statusLabels = {
  present: '출석',
  absent: '결석',
  late: '지각',
  early: '조퇴',
}

export default function ClassroomPage() {
  const { status } = useSession()
  const [activeTab, setActiveTab] = useState('students')
  const [searchTerm, setSearchTerm] = useState('')

  if (status === 'unauthenticated') {
    redirect('/auth/login')
  }

  const filteredStudents = mockStudents.filter((student) =>
    student.name.includes(searchTerm)
  )

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 overflow-auto">
          <div className="container py-8">
            {/* Header */}
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold">AI 학급 관리</h1>
                <p className="text-muted-foreground">
                  학생 정보와 출결을 스마트하게 관리하세요
                </p>
              </div>
              <Dialog>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    학급 추가
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>새 학급 추가</DialogTitle>
                    <DialogDescription>
                      새로운 학급 정보를 입력하세요
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>학급명</Label>
                      <Input placeholder="예: 3학년 2반" />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>학년</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="선택" />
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
                      <div className="space-y-2">
                        <Label>반</Label>
                        <Input type="number" placeholder="1" />
                      </div>
                      <div className="space-y-2">
                        <Label>연도</Label>
                        <Input type="number" defaultValue={2024} />
                      </div>
                    </div>
                    <Button className="w-full">학급 생성</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* Current Classroom Card */}
            <Card className="mb-8">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>3학년 2반</CardTitle>
                  <CardDescription>2024학년도 · 담임: 홍길동</CardDescription>
                </div>
                <div className="flex items-center gap-4">
                  <Badge variant="secondary">학생 28명</Badge>
                  <Button variant="ghost" size="icon">
                    <Settings className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
            </Card>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-6">
                <TabsTrigger value="students">
                  <Users className="mr-2 h-4 w-4" />
                  학생 목록
                </TabsTrigger>
                <TabsTrigger value="attendance">
                  <Calendar className="mr-2 h-4 w-4" />
                  출결 관리
                </TabsTrigger>
                <TabsTrigger value="counseling">
                  <MessageSquare className="mr-2 h-4 w-4" />
                  상담 기록
                </TabsTrigger>
                <TabsTrigger value="seating">
                  <LayoutGrid className="mr-2 h-4 w-4" />
                  자리 배치
                </TabsTrigger>
              </TabsList>

              <TabsContent value="students">
                {/* Search & Filter */}
                <div className="mb-6 flex items-center gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="학생 검색..."
                      className="pl-9"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <Button variant="outline" size="icon">
                    <Filter className="h-4 w-4" />
                  </Button>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        학생 추가
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>학생 추가</DialogTitle>
                        <DialogDescription>
                          새 학생 정보를 입력하세요
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>번호</Label>
                            <Input type="number" placeholder="1" />
                          </div>
                          <div className="space-y-2">
                            <Label>이름</Label>
                            <Input placeholder="홍길동" />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>성별</Label>
                          <Select>
                            <SelectTrigger>
                              <SelectValue placeholder="선택" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="MALE">남</SelectItem>
                              <SelectItem value="FEMALE">여</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>학부모 연락처</Label>
                          <Input placeholder="010-0000-0000" />
                        </div>
                        <Button className="w-full">학생 추가</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>

                {/* Students Table */}
                <Card>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-16">번호</TableHead>
                        <TableHead>이름</TableHead>
                        <TableHead>성별</TableHead>
                        <TableHead>오늘 출석</TableHead>
                        <TableHead>상담 기록</TableHead>
                        <TableHead className="w-16"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredStudents.map((student) => (
                        <TableRow key={student.id}>
                          <TableCell className="font-medium">
                            {student.number}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback>
                                  {student.name.charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                              {student.name}
                            </div>
                          </TableCell>
                          <TableCell>
                            {student.gender === 'MALE' ? '남' : '여'}
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={
                                statusColors[
                                  student.status as keyof typeof statusColors
                                ]
                              }
                            >
                              {
                                statusLabels[
                                  student.status as keyof typeof statusLabels
                                ]
                              }
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button variant="ghost" size="sm">
                              <MessageSquare className="mr-1 h-3 w-3" />
                              기록 보기
                            </Button>
                          </TableCell>
                          <TableCell>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>
              </TabsContent>

              <TabsContent value="attendance">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>오늘의 출결</CardTitle>
                        <CardDescription>2024년 1월 9일 (화)</CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="gap-1">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          출석 25
                        </Badge>
                        <Badge variant="outline" className="gap-1">
                          <XCircle className="h-3 w-3 text-red-500" />
                          결석 2
                        </Badge>
                        <Badge variant="outline" className="gap-1">
                          <Clock className="h-3 w-3 text-yellow-500" />
                          지각 1
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-7 gap-2">
                      {mockStudents.map((student) => (
                        <div
                          key={student.id}
                          className={`flex flex-col items-center rounded-lg border p-3 ${
                            student.status === 'present'
                              ? 'border-green-200 bg-green-50'
                              : student.status === 'absent'
                              ? 'border-red-200 bg-red-50'
                              : 'border-yellow-200 bg-yellow-50'
                          }`}
                        >
                          <span className="text-xs text-muted-foreground">
                            {student.number}번
                          </span>
                          <Avatar className="my-1 h-10 w-10">
                            <AvatarFallback className="text-sm">
                              {student.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm font-medium">
                            {student.name}
                          </span>
                          <Select defaultValue={student.status}>
                            <SelectTrigger className="mt-1 h-7 w-full text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="present">출석</SelectItem>
                              <SelectItem value="absent">결석</SelectItem>
                              <SelectItem value="late">지각</SelectItem>
                              <SelectItem value="early">조퇴</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      ))}
                    </div>
                    <div className="mt-6 flex justify-end">
                      <Button>출결 저장</Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="counseling">
                <Card>
                  <CardHeader>
                    <CardTitle>학생 상담 기록</CardTitle>
                    <CardDescription>
                      학생별 상담 내용을 기록하고 관리하세요
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-12 text-muted-foreground">
                      학생을 선택하여 상담 기록을 확인하세요
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="seating">
                <Card>
                  <CardHeader>
                    <CardTitle>자리 배치도</CardTitle>
                    <CardDescription>
                      드래그 앤 드롭으로 자리를 배치하세요
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-6 gap-4">
                      {mockStudents.map((student) => (
                        <div
                          key={student.id}
                          className="flex flex-col items-center rounded-lg border bg-muted/50 p-4"
                        >
                          <Avatar className="h-12 w-12">
                            <AvatarFallback>
                              {student.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="mt-2 text-sm font-medium">
                            {student.name}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {student.number}번
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-6 flex justify-end gap-2">
                      <Button variant="outline">초기화</Button>
                      <Button>저장</Button>
                    </div>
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
