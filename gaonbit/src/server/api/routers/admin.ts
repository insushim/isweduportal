import { z } from 'zod'
import {
  createTRPCRouter,
  adminProcedure,
} from '../trpc'

export const adminRouter = createTRPCRouter({
  // 대시보드 통계
  getDashboardStats: adminProcedure.query(async ({ ctx }) => {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const thisWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    // 총 사용자 수
    const usersSnapshot = await ctx.collections.users.get()
    const totalUsers = usersSnapshot.size

    // 오늘 신규 사용자
    const newUsersTodaySnapshot = await ctx.collections.users
      .where('createdAt', '>=', ctx.utils.timestamp(today))
      .get()
    const newUsersToday = newUsersTodaySnapshot.size

    // 이번 주 신규 사용자
    const newUsersThisWeekSnapshot = await ctx.collections.users
      .where('createdAt', '>=', ctx.utils.timestamp(thisWeek))
      .get()
    const newUsersThisWeek = newUsersThisWeekSnapshot.size

    // 게시글 수
    const postsSnapshot = await ctx.collections.posts.get()
    const totalPosts = postsSnapshot.size

    // 댓글 수
    const commentsSnapshot = await ctx.collections.comments.get()
    const totalComments = commentsSnapshot.size

    // 발행된 칼럼 수
    const columnsSnapshot = await ctx.collections.columns
      .where('isPublished', '==', true)
      .get()
    const totalColumns = columnsSnapshot.size

    // 승인된 자료 수
    const resourcesSnapshot = await ctx.collections.resources
      .where('isApproved', '==', true)
      .get()
    const totalResources = resourcesSnapshot.size

    // 활성 학급 수
    const classroomsSnapshot = await ctx.collections.classrooms
      .where('isActive', '==', true)
      .get()
    const activeClassrooms = classroomsSnapshot.size

    // 오늘 AI 사용량
    const aiUsageTodaySnapshot = await ctx.collections.aiUsageLogs
      .where('createdAt', '>=', ctx.utils.timestamp(today))
      .get()
    const aiUsageToday = aiUsageTodaySnapshot.size

    // 총 매출
    const paymentsSnapshot = await ctx.collections.payments
      .where('status', '==', 'COMPLETED')
      .get()
    let totalRevenue = 0
    paymentsSnapshot.docs.forEach(doc => {
      totalRevenue += doc.data().amount || 0
    })

    return {
      users: {
        total: totalUsers,
        newToday: newUsersToday,
        newThisWeek: newUsersThisWeek,
      },
      content: {
        posts: totalPosts,
        comments: totalComments,
        columns: totalColumns,
        resources: totalResources,
      },
      classrooms: activeClassrooms,
      aiUsageToday,
      totalRevenue,
    }
  }),

  // 사용자 목록
  getUsers: adminProcedure
    .input(
      z.object({
        search: z.string().optional(),
        role: z.enum(['USER', 'TEACHER', 'PREMIUM', 'ADMIN', 'SUPER_ADMIN']).optional(),
        subscriptionTier: z.enum(['FREE', 'BASIC', 'PREMIUM', 'ENTERPRISE']).optional(),
        limit: z.number().min(1).max(100).default(20),
        cursor: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      let query: FirebaseFirestore.Query = ctx.collections.users

      if (input.role) {
        query = query.where('role', '==', input.role)
      }

      if (input.subscriptionTier) {
        query = query.where('subscriptionTier', '==', input.subscriptionTier)
      }

      query = query.orderBy('createdAt', 'desc').limit(input.limit + 1)

      if (input.cursor) {
        const cursorDoc = await ctx.collections.users.doc(input.cursor).get()
        if (cursorDoc.exists) {
          query = ctx.collections.users
          if (input.role) {
            query = query.where('role', '==', input.role)
          }
          if (input.subscriptionTier) {
            query = query.where('subscriptionTier', '==', input.subscriptionTier)
          }
          query = query.orderBy('createdAt', 'desc').startAfter(cursorDoc).limit(input.limit + 1)
        }
      }

      const snapshot = await query.get()
      let items = await Promise.all(
        snapshot.docs.slice(0, input.limit).map(async doc => {
          const data = doc.data()

          // 게시글, 댓글 수 집계
          const [postsCount, commentsCount] = await Promise.all([
            ctx.collections.posts.where('authorId', '==', doc.id).count().get(),
            ctx.collections.comments.where('authorId', '==', doc.id).count().get(),
          ])

          return {
            id: doc.id,
            email: data.email,
            name: data.name,
            nickname: data.nickname,
            image: data.image,
            role: data.role,
            points: data.points,
            subscriptionTier: data.subscriptionTier,
            createdAt: data.createdAt?.toDate(),
            _count: {
              posts: postsCount.data().count,
              comments: commentsCount.data().count,
            },
          }
        })
      )

      // 검색 필터 (Firestore에서는 contains 검색 불가, 클라이언트에서 필터링)
      if (input.search) {
        const searchLower = input.search.toLowerCase()
        items = items.filter(item =>
          item.name?.toLowerCase().includes(searchLower) ||
          item.email?.toLowerCase().includes(searchLower) ||
          item.nickname?.toLowerCase().includes(searchLower)
        )
      }

      let nextCursor: string | undefined = undefined
      if (snapshot.docs.length > input.limit) {
        nextCursor = snapshot.docs[input.limit - 1].id
      }

      return { items, nextCursor }
    }),

  // 사용자 역할 변경
  updateUserRole: adminProcedure
    .input(
      z.object({
        userId: z.string(),
        role: z.enum(['USER', 'TEACHER', 'PREMIUM', 'ADMIN', 'SUPER_ADMIN']),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await ctx.collections.users.doc(input.userId).update({
        role: input.role,
        updatedAt: ctx.utils.now(),
      })
      return { success: true }
    }),

  // 사용자 포인트 지급
  grantPoints: adminProcedure
    .input(
      z.object({
        userId: z.string(),
        amount: z.number().min(1),
        reason: z.string().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userDoc = await ctx.collections.users.doc(input.userId).get()
      if (!userDoc.exists) {
        throw new Error('사용자를 찾을 수 없습니다.')
      }

      const currentPoints = userDoc.data()?.points || 0
      const newBalance = currentPoints + input.amount
      const now = ctx.utils.now()

      await ctx.collections.users.doc(input.userId).update({
        points: ctx.utils.increment(input.amount),
        updatedAt: now,
      })

      const pointLogId = ctx.db.collection('pointLogs').doc().id
      await ctx.collections.pointLogs.doc(pointLogId).set({
        userId: input.userId,
        type: 'ADMIN_ADJUST',
        amount: input.amount,
        balance: newBalance,
        description: `관리자 지급: ${input.reason}`,
        referenceId: null,
        createdAt: now,
      })

      return { success: true }
    }),

  // 칼럼 관리
  getColumns: adminProcedure
    .input(
      z.object({
        isPublished: z.boolean().optional(),
        limit: z.number().min(1).max(50).default(20),
        cursor: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      let query: FirebaseFirestore.Query = ctx.collections.columns

      if (input.isPublished !== undefined) {
        query = query.where('isPublished', '==', input.isPublished)
      }

      query = query.orderBy('createdAt', 'desc').limit(input.limit + 1)

      if (input.cursor) {
        const cursorDoc = await ctx.collections.columns.doc(input.cursor).get()
        if (cursorDoc.exists) {
          query = ctx.collections.columns
          if (input.isPublished !== undefined) {
            query = query.where('isPublished', '==', input.isPublished)
          }
          query = query.orderBy('createdAt', 'desc').startAfter(cursorDoc).limit(input.limit + 1)
        }
      }

      const snapshot = await query.get()
      const items = await Promise.all(
        snapshot.docs.slice(0, input.limit).map(async doc => {
          const data = doc.data()

          // 작성자 정보 조회
          const authorDoc = await ctx.collections.users.doc(data.authorId).get()
          const authorData = authorDoc.exists ? authorDoc.data() : null

          return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate(),
            updatedAt: data.updatedAt?.toDate(),
            publishedAt: data.publishedAt?.toDate(),
            author: authorData ? {
              id: authorDoc.id,
              name: authorData.name,
              nickname: authorData.nickname,
            } : null,
            _count: {
              likes: data.likeCount || 0,
              bookmarks: data.bookmarkCount || 0,
            },
          }
        })
      )

      let nextCursor: string | undefined = undefined
      if (snapshot.docs.length > input.limit) {
        nextCursor = snapshot.docs[input.limit - 1].id
      }

      return { items, nextCursor }
    }),

  // 칼럼 상태 변경
  updateColumnStatus: adminProcedure
    .input(
      z.object({
        columnId: z.string(),
        isPublished: z.boolean(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const updateData: Record<string, unknown> = {
        isPublished: input.isPublished,
        updatedAt: ctx.utils.now(),
      }

      if (input.isPublished) {
        updateData.publishedAt = ctx.utils.now()
      }

      await ctx.collections.columns.doc(input.columnId).update(updateData)
      return { success: true }
    }),

  // 신고 목록
  getReports: adminProcedure
    .input(
      z.object({
        status: z.enum(['PENDING', 'REVIEWING', 'RESOLVED', 'DISMISSED']).optional(),
        limit: z.number().min(1).max(50).default(20),
        cursor: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      let query: FirebaseFirestore.Query = ctx.collections.reports

      if (input.status) {
        query = query.where('status', '==', input.status)
      }

      query = query.orderBy('createdAt', 'desc').limit(input.limit + 1)

      if (input.cursor) {
        const cursorDoc = await ctx.collections.reports.doc(input.cursor).get()
        if (cursorDoc.exists) {
          query = ctx.collections.reports
          if (input.status) {
            query = query.where('status', '==', input.status)
          }
          query = query.orderBy('createdAt', 'desc').startAfter(cursorDoc).limit(input.limit + 1)
        }
      }

      const snapshot = await query.get()
      const items = await Promise.all(
        snapshot.docs.slice(0, input.limit).map(async doc => {
          const data = doc.data()

          // 신고자 정보 조회
          const reporterDoc = await ctx.collections.users.doc(data.reporterId).get()
          const reporterData = reporterDoc.exists ? reporterDoc.data() : null

          return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate(),
            resolvedAt: data.resolvedAt?.toDate() || null,
            reporter: reporterData ? {
              id: reporterDoc.id,
              name: reporterData.name,
              nickname: reporterData.nickname,
            } : null,
          }
        })
      )

      let nextCursor: string | undefined = undefined
      if (snapshot.docs.length > input.limit) {
        nextCursor = snapshot.docs[input.limit - 1].id
      }

      return { items, nextCursor }
    }),

  // 신고 처리
  resolveReport: adminProcedure
    .input(
      z.object({
        reportId: z.string(),
        status: z.enum(['REVIEWING', 'RESOLVED', 'DISMISSED']),
        adminNote: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const updateData: Record<string, unknown> = {
        status: input.status,
        updatedAt: ctx.utils.now(),
      }

      if (input.adminNote) {
        updateData.adminNote = input.adminNote
      }

      if (input.status === 'RESOLVED') {
        updateData.resolvedAt = ctx.utils.now()
      }

      await ctx.collections.reports.doc(input.reportId).update(updateData)
      return { success: true }
    }),

  // 배너 관리
  getBanners: adminProcedure.query(async ({ ctx }) => {
    const snapshot = await ctx.collections.banners
      .orderBy('order', 'asc')
      .get()

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      startDate: doc.data().startDate?.toDate() || null,
      endDate: doc.data().endDate?.toDate() || null,
      createdAt: doc.data().createdAt?.toDate(),
    }))
  }),

  createBanner: adminProcedure
    .input(
      z.object({
        title: z.string().min(1),
        imageUrl: z.string().url(),
        linkUrl: z.string().url().optional(),
        position: z.string(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // 현재 최대 order 값 찾기
      const maxOrderSnapshot = await ctx.collections.banners
        .orderBy('order', 'desc')
        .limit(1)
        .get()

      let maxOrder = 0
      if (!maxOrderSnapshot.empty) {
        maxOrder = maxOrderSnapshot.docs[0].data().order || 0
      }

      const bannerId = ctx.db.collection('banners').doc().id
      const now = ctx.utils.now()

      const bannerData = {
        title: input.title,
        imageUrl: input.imageUrl,
        linkUrl: input.linkUrl || null,
        position: input.position,
        startDate: input.startDate ? ctx.utils.timestamp(input.startDate) : null,
        endDate: input.endDate ? ctx.utils.timestamp(input.endDate) : null,
        order: maxOrder + 1,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      }

      await ctx.collections.banners.doc(bannerId).set(bannerData)

      return { id: bannerId, ...bannerData }
    }),

  updateBanner: adminProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().min(1).optional(),
        imageUrl: z.string().url().optional(),
        linkUrl: z.string().url().optional(),
        isActive: z.boolean().optional(),
        order: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input

      const updateData: Record<string, unknown> = {
        ...data,
        updatedAt: ctx.utils.now(),
      }

      await ctx.collections.banners.doc(id).update(updateData)

      const updatedDoc = await ctx.collections.banners.doc(id).get()
      return { id: updatedDoc.id, ...updatedDoc.data() }
    }),

  deleteBanner: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.collections.banners.doc(input.id).delete()
      return { success: true }
    }),

  // 시스템 설정
  getSettings: adminProcedure.query(async ({ ctx }) => {
    const snapshot = await ctx.collections.systemSettings.get()
    return snapshot.docs.map(doc => ({
      id: doc.id,
      key: doc.data().key,
      value: doc.data().value,
      ...doc.data(),
    }))
  }),

  updateSetting: adminProcedure
    .input(
      z.object({
        key: z.string(),
        value: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // key를 문서 ID로 사용하여 upsert
      const settingRef = ctx.collections.systemSettings.doc(input.key)
      const existingDoc = await settingRef.get()

      if (existingDoc.exists) {
        await settingRef.update({
          value: input.value,
          updatedAt: ctx.utils.now(),
        })
      } else {
        await settingRef.set({
          key: input.key,
          value: input.value,
          createdAt: ctx.utils.now(),
          updatedAt: ctx.utils.now(),
        })
      }

      const updatedDoc = await settingRef.get()
      return { id: updatedDoc.id, ...updatedDoc.data() }
    }),

  // AI 사용량 통계
  getAIUsageStats: adminProcedure
    .input(
      z.object({
        days: z.number().min(1).max(90).default(30),
      })
    )
    .query(async ({ ctx, input }) => {
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - input.days)

      const usageSnapshot = await ctx.collections.aiUsageLogs
        .where('createdAt', '>=', ctx.utils.timestamp(startDate))
        .get()

      // 기능별 사용량 집계
      const usageByTypeMap: Record<string, { count: number; totalTokens: number }> = {}
      // 일별 사용량 집계
      const dailyUsageMap: Record<string, number> = {}

      usageSnapshot.docs.forEach(doc => {
        const data = doc.data()
        const feature = data.feature || 'UNKNOWN'
        const tokens = data.totalTokens || 0
        const createdAt = data.createdAt?.toDate()

        // 기능별 집계
        if (!usageByTypeMap[feature]) {
          usageByTypeMap[feature] = { count: 0, totalTokens: 0 }
        }
        usageByTypeMap[feature].count++
        usageByTypeMap[feature].totalTokens += tokens

        // 일별 집계
        if (createdAt) {
          const dateKey = createdAt.toISOString().split('T')[0]
          dailyUsageMap[dateKey] = (dailyUsageMap[dateKey] || 0) + 1
        }
      })

      const usageByType = Object.entries(usageByTypeMap).map(([feature, stats]) => ({
        feature,
        _count: stats.count,
        _sum: { totalTokens: stats.totalTokens },
      }))

      const dailyUsage = Object.entries(dailyUsageMap)
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => a.date.localeCompare(b.date))

      return {
        usageByType,
        dailyUsage,
      }
    }),
})
