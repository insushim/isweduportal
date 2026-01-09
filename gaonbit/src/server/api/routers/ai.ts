import { z } from 'zod'
import {
  createTRPCRouter,
  protectedProcedure,
} from '../trpc'
import {
  generateLessonPlan,
  generateNewsletter,
  generateStudentComment,
  generateQuiz,
  getCounselingResponse,
  generateContent,
} from '@/lib/gemini'

const documentTypeSchema = z.enum([
  'NOTICE',
  'NEWSLETTER',
  'REPORT',
  'EVALUATION',
  'PLAN',
  'OFFICIAL',
  'OTHER',
])

const counselingCategorySchema = z.enum([
  'STRESS',
  'STUDENT_ISSUE',
  'PARENT_ISSUE',
  'COLLEAGUE_ISSUE',
  'CAREER',
  'WORK_LIFE_BALANCE',
  'TEACHING_METHOD',
  'OTHER',
])

async function logAIUsage(
  ctx: { collections: { aiUsageLogs: FirebaseFirestore.CollectionReference }; utils: { now: () => FirebaseFirestore.Timestamp }; db: FirebaseFirestore.Firestore },
  userId: string,
  feature: string,
  usage: { inputTokens: number; outputTokens: number; totalTokens: number }
) {
  const logId = ctx.db.collection('aiUsageLogs').doc().id
  await ctx.collections.aiUsageLogs.doc(logId).set({
    userId,
    feature,
    model: 'gemini-1.5-flash',
    inputTokens: usage.inputTokens,
    outputTokens: usage.outputTokens,
    totalTokens: usage.totalTokens,
    cost: (usage.totalTokens * 0.0001) / 1000, // 대략적인 비용 추정
    createdAt: ctx.utils.now(),
  })
}

export const aiRouter = createTRPCRouter({
  // Lesson Generation
  generateLesson: protectedProcedure
    .input(
      z.object({
        grade: z.string(),
        subject: z.string(),
        unit: z.string().optional(),
        topic: z.string(),
        duration: z.number().min(10).max(120).default(40),
        objectives: z.array(z.string()).optional(),
        specialRequirements: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const result = await generateLessonPlan({
        subject: input.subject,
        grade: input.grade,
        topic: input.topic,
        duration: `${input.duration}분`,
        objectives: input.objectives?.join(', '),
      })

      let lessonContent
      try {
        const jsonMatch = result.text.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
          lessonContent = JSON.parse(jsonMatch[0])
        } else {
          lessonContent = { raw: result.text }
        }
      } catch {
        lessonContent = { raw: result.text }
      }

      await logAIUsage(ctx, ctx.session.user.id, 'LESSON_PLAN', result)

      // Firestore에 저장
      const lessonId = ctx.db.collection('lessons').doc().id
      const lessonData = {
        title: lessonContent.title || `${input.topic} 수업`,
        userId: ctx.session.user.id,
        grade: input.grade,
        subject: input.subject,
        unit: input.unit || null,
        topic: input.topic,
        objectives: lessonContent.objectives || input.objectives || [],
        duration: input.duration,
        content: lessonContent,
        aiGenerated: true,
        aiModel: 'gemini-1.5-pro',
        materials: lessonContent.materials || [],
        createdAt: ctx.utils.now(),
        updatedAt: ctx.utils.now(),
      }

      await ctx.db.collection('lessons').doc(lessonId).set(lessonData)

      return { id: lessonId, ...lessonData }
    }),

  // Document Generation
  generateDocument: protectedProcedure
    .input(
      z.object({
        type: documentTypeSchema,
        title: z.string(),
        context: z.string(),
        additionalInfo: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const result = await generateNewsletter({
        title: input.title,
        content: input.context,
      })

      await logAIUsage(ctx, ctx.session.user.id, 'NEWSLETTER', result)

      // Firestore에 저장
      const docId = ctx.db.collection('documents').doc().id
      const docData = {
        title: input.title,
        userId: ctx.session.user.id,
        type: input.type,
        content: result.text,
        aiGenerated: true,
        aiModel: 'gemini-1.5-flash',
        createdAt: ctx.utils.now(),
        updatedAt: ctx.utils.now(),
      }

      await ctx.db.collection('documents').doc(docId).set(docData)

      return { id: docId, ...docData }
    }),

  // Student Comment Generation
  generateStudentComment: protectedProcedure
    .input(
      z.object({
        studentName: z.string(),
        grade: z.string(),
        characteristics: z.string(),
        academicPerformance: z.string().optional(),
        socialSkills: z.string().optional(),
        improvements: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const result = await generateStudentComment(input)

      await logAIUsage(ctx, ctx.session.user.id, 'COMMENT', result)

      return { comment: result.text }
    }),

  // Quiz Generation
  generateQuiz: protectedProcedure
    .input(
      z.object({
        subject: z.string(),
        grade: z.string(),
        topic: z.string(),
        questionCount: z.number().min(1).max(20).default(5),
        difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
        questionTypes: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const result = await generateQuiz(input)

      await logAIUsage(ctx, ctx.session.user.id, 'QUIZ', result)

      return { quiz: result.text }
    }),

  // Teacher Counseling Chat
  sendCounselingMessage: protectedProcedure
    .input(
      z.object({
        sessionId: z.string().optional(),
        category: counselingCategorySchema,
        message: z.string().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      let sessionRef
      let messages: Array<{ role: string; content: string }> = []

      if (input.sessionId) {
        sessionRef = ctx.db.collection('counselingSessions').doc(input.sessionId)
        const sessionDoc = await sessionRef.get()
        if (sessionDoc.exists) {
          const sessionData = sessionDoc.data()
          if (sessionData?.userId === ctx.session.user.id) {
            messages = sessionData.messages || []
          }
        }
      }

      // 이전 대화 컨텍스트 구성
      const contextMessages = messages.slice(-6).map(m =>
        `${m.role === 'user' ? '교사' : '상담사'}: ${m.content}`
      ).join('\n')

      const result = await getCounselingResponse({
        question: input.message,
        context: contextMessages || undefined,
      })

      messages.push({ role: 'user', content: input.message })
      messages.push({ role: 'assistant', content: result.text })

      await logAIUsage(ctx, ctx.session.user.id, 'COUNSELING', result)

      let sessionId: string
      if (sessionRef) {
        await sessionRef.update({
          messages,
          updatedAt: ctx.utils.now(),
        })
        sessionId = input.sessionId!
      } else {
        sessionId = ctx.db.collection('counselingSessions').doc().id
        await ctx.db.collection('counselingSessions').doc(sessionId).set({
          userId: ctx.session.user.id,
          category: input.category,
          messages,
          createdAt: ctx.utils.now(),
          updatedAt: ctx.utils.now(),
        })
      }

      return {
        sessionId,
        response: result.text,
      }
    }),

  getCounselingSessions: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(20),
        cursor: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      let query = ctx.db.collection('counselingSessions')
        .where('userId', '==', ctx.session.user.id)
        .orderBy('updatedAt', 'desc')
        .limit(input.limit + 1)

      if (input.cursor) {
        const cursorDoc = await ctx.db.collection('counselingSessions').doc(input.cursor).get()
        if (cursorDoc.exists) {
          query = ctx.db.collection('counselingSessions')
            .where('userId', '==', ctx.session.user.id)
            .orderBy('updatedAt', 'desc')
            .startAfter(cursorDoc)
            .limit(input.limit + 1)
        }
      }

      const snapshot = await query.get()
      const items = snapshot.docs.slice(0, input.limit).map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
      }))

      let nextCursor: string | undefined = undefined
      if (snapshot.docs.length > input.limit) {
        nextCursor = snapshot.docs[input.limit - 1].id
      }

      return { items, nextCursor }
    }),

  getCounselingSession: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const sessionDoc = await ctx.db.collection('counselingSessions').doc(input.id).get()

      if (!sessionDoc.exists) {
        throw new Error('상담 세션을 찾을 수 없습니다.')
      }

      const data = sessionDoc.data()
      if (data?.userId !== ctx.session.user.id) {
        throw new Error('접근 권한이 없습니다.')
      }

      return {
        id: sessionDoc.id,
        ...data,
        createdAt: data?.createdAt?.toDate(),
        updatedAt: data?.updatedAt?.toDate(),
      }
    }),

  // Column Generation (Admin only)
  generateColumn: protectedProcedure
    .input(
      z.object({
        category: z.string(),
        topic: z.string(),
        targetAudience: z.string().default('초등학교 교사'),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (
        ctx.session.user.role !== 'ADMIN' &&
        ctx.session.user.role !== 'SUPER_ADMIN'
      ) {
        throw new Error('관리자 권한이 필요합니다.')
      }

      const prompt = `당신은 교육 전문 칼럼니스트입니다.

다음 주제로 ${input.targetAudience}를 위한 교육 칼럼을 작성해주세요:

카테고리: ${input.category}
주제: ${input.topic}

요구사항:
1. 제목: 흥미를 끄는 매력적인 제목
2. 부제목: 핵심 내용을 요약
3. 본문:
   - 서론: 문제 제기 또는 관심 유도
   - 본론: 구체적인 정보, 사례, 연구 결과 등
   - 결론: 실천 가능한 제안 또는 인사이트
4. 분량: 1500-2000자
5. 문체: 전문적이면서도 친근한 어투

JSON 형식으로 응답해주세요:
{
  "title": "제목",
  "subtitle": "부제목",
  "content": "본문 내용 (마크다운 형식)",
  "excerpt": "요약 (100자 내외)",
  "tags": ["태그1", "태그2"]
}`

      const result = await generateContent(prompt, { model: 'gemini-1.5-pro' })

      let columnData
      try {
        const jsonMatch = result.text.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
          columnData = JSON.parse(jsonMatch[0])
        } else {
          columnData = {
            title: input.topic,
            content: result.text,
            excerpt: result.text.slice(0, 100),
            tags: [],
          }
        }
      } catch {
        columnData = {
          title: input.topic,
          content: result.text,
          excerpt: result.text.slice(0, 100),
          tags: [],
        }
      }

      await logAIUsage(ctx, ctx.session.user.id, 'MATERIAL', result)

      return columnData
    }),

  // Get My Lessons
  getMyLessons: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(20),
        cursor: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      let query = ctx.db.collection('lessons')
        .where('userId', '==', ctx.session.user.id)
        .orderBy('createdAt', 'desc')
        .limit(input.limit + 1)

      if (input.cursor) {
        const cursorDoc = await ctx.db.collection('lessons').doc(input.cursor).get()
        if (cursorDoc.exists) {
          query = ctx.db.collection('lessons')
            .where('userId', '==', ctx.session.user.id)
            .orderBy('createdAt', 'desc')
            .startAfter(cursorDoc)
            .limit(input.limit + 1)
        }
      }

      const snapshot = await query.get()
      const items = snapshot.docs.slice(0, input.limit).map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
      }))

      let nextCursor: string | undefined = undefined
      if (snapshot.docs.length > input.limit) {
        nextCursor = snapshot.docs[input.limit - 1].id
      }

      return { items, nextCursor }
    }),

  // Get My Documents
  getMyDocuments: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(20),
        cursor: z.string().optional(),
        type: documentTypeSchema.optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      let query: FirebaseFirestore.Query = ctx.db.collection('documents')
        .where('userId', '==', ctx.session.user.id)

      if (input.type) {
        query = query.where('type', '==', input.type)
      }

      query = query.orderBy('createdAt', 'desc').limit(input.limit + 1)

      if (input.cursor) {
        const cursorDoc = await ctx.db.collection('documents').doc(input.cursor).get()
        if (cursorDoc.exists) {
          let newQuery: FirebaseFirestore.Query = ctx.db.collection('documents')
            .where('userId', '==', ctx.session.user.id)
          if (input.type) {
            newQuery = newQuery.where('type', '==', input.type)
          }
          query = newQuery.orderBy('createdAt', 'desc').startAfter(cursorDoc).limit(input.limit + 1)
        }
      }

      const snapshot = await query.get()
      const items = snapshot.docs.slice(0, input.limit).map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
      }))

      let nextCursor: string | undefined = undefined
      if (snapshot.docs.length > input.limit) {
        nextCursor = snapshot.docs[input.limit - 1].id
      }

      return { items, nextCursor }
    }),
})
