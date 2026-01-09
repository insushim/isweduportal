import { z } from 'zod'
import {
  createTRPCRouter,
  protectedProcedure,
  adminProcedure,
} from '../trpc'

const subscriptionTierSchema = z.enum(['FREE', 'BASIC', 'PREMIUM', 'ENTERPRISE'])

export const paymentRouter = createTRPCRouter({
  // 구독 정보 조회
  getSubscription: protectedProcedure.query(async ({ ctx }) => {
    const userDoc = await ctx.collections.users.doc(ctx.session.user.id).get()

    if (!userDoc.exists) {
      throw new Error('사용자를 찾을 수 없습니다.')
    }

    const data = userDoc.data()!
    return {
      subscriptionTier: data.subscriptionTier,
      subscriptionStart: data.subscriptionStart?.toDate() || null,
      subscriptionEnd: data.subscriptionEnd?.toDate() || null,
      points: data.points,
    }
  }),

  // 포인트 충전
  chargePoints: protectedProcedure
    .input(
      z.object({
        amount: z.number().min(1000, '최소 1,000원부터 충전 가능합니다.'),
        paymentMethod: z.enum(['CARD', 'BANK', 'KAKAO', 'NAVER']),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const pointsToAdd = input.amount
      const now = ctx.utils.now()

      // 결제 기록 생성
      const paymentId = ctx.db.collection('payments').doc().id
      await ctx.collections.payments.doc(paymentId).set({
        userId: ctx.session.user.id,
        type: 'POINT_PURCHASE',
        amount: input.amount,
        status: 'COMPLETED',
        paymentMethod: input.paymentMethod,
        createdAt: now,
        updatedAt: now,
      })

      // 현재 포인트 조회
      const userDoc = await ctx.collections.users.doc(ctx.session.user.id).get()
      const currentPoints = userDoc.data()?.points || 0
      const newBalance = currentPoints + pointsToAdd

      // 포인트 추가
      await ctx.collections.users.doc(ctx.session.user.id).update({
        points: ctx.utils.increment(pointsToAdd),
        updatedAt: now,
      })

      // 포인트 로그 생성
      const pointLogId = ctx.db.collection('pointLogs').doc().id
      await ctx.collections.pointLogs.doc(pointLogId).set({
        userId: ctx.session.user.id,
        type: 'EARN_PURCHASE',
        amount: pointsToAdd,
        balance: newBalance,
        description: `포인트 충전 (${input.amount.toLocaleString()}원)`,
        referenceId: paymentId,
        createdAt: now,
      })

      return { success: true, points: newBalance }
    }),

  // 구독 시작/변경
  subscribe: protectedProcedure
    .input(
      z.object({
        tier: subscriptionTierSchema,
        months: z.number().min(1).max(12).default(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const prices: Record<string, number> = {
        FREE: 0,
        BASIC: 4900,
        PREMIUM: 9900,
        ENTERPRISE: 0,
      }

      const totalPrice = prices[input.tier] * input.months

      if (input.tier === 'ENTERPRISE') {
        throw new Error('기업 구독은 별도 문의가 필요합니다.')
      }

      const userDoc = await ctx.collections.users.doc(ctx.session.user.id).get()
      if (!userDoc.exists) {
        throw new Error('사용자를 찾을 수 없습니다.')
      }

      const userData = userDoc.data()!
      if (userData.points < totalPrice) {
        throw new Error(`포인트가 부족합니다. 필요: ${totalPrice}P, 보유: ${userData.points}P`)
      }

      const now = ctx.utils.now()
      const startDate = new Date()
      const endDate = new Date()
      endDate.setMonth(endDate.getMonth() + input.months)

      const newBalance = userData.points - totalPrice

      // 포인트 차감 및 구독 업데이트
      await ctx.collections.users.doc(ctx.session.user.id).update({
        points: ctx.utils.increment(-totalPrice),
        subscriptionTier: input.tier,
        subscriptionStart: ctx.utils.timestamp(startDate),
        subscriptionEnd: ctx.utils.timestamp(endDate),
        updatedAt: now,
      })

      // 결제 기록
      const paymentId = ctx.db.collection('payments').doc().id
      await ctx.collections.payments.doc(paymentId).set({
        userId: ctx.session.user.id,
        type: 'SUBSCRIPTION',
        amount: totalPrice,
        status: 'COMPLETED',
        subscriptionTier: input.tier,
        subscriptionMonths: input.months,
        createdAt: now,
        updatedAt: now,
      })

      // 포인트 로그
      const pointLogId = ctx.db.collection('pointLogs').doc().id
      await ctx.collections.pointLogs.doc(pointLogId).set({
        userId: ctx.session.user.id,
        type: 'USE_AI_FEATURE',
        amount: -totalPrice,
        balance: newBalance,
        description: `${input.tier} 구독 결제`,
        referenceId: paymentId,
        createdAt: now,
      })

      return {
        success: true,
        subscription: {
          tier: input.tier,
          startDate,
          endDate,
        },
      }
    }),

  // 구독 취소
  cancelSubscription: protectedProcedure.mutation(async ({ ctx }) => {
    await ctx.collections.users.doc(ctx.session.user.id).update({
      subscriptionTier: 'FREE',
      subscriptionEnd: ctx.utils.now(),
      updatedAt: ctx.utils.now(),
    })

    return { success: true }
  }),

  // 결제 내역 조회
  getPaymentHistory: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(20),
        cursor: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      let query = ctx.collections.payments
        .where('userId', '==', ctx.session.user.id)
        .orderBy('createdAt', 'desc')
        .limit(input.limit + 1)

      if (input.cursor) {
        const cursorDoc = await ctx.collections.payments.doc(input.cursor).get()
        if (cursorDoc.exists) {
          query = ctx.collections.payments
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
      }))

      let nextCursor: string | undefined = undefined
      if (snapshot.docs.length > input.limit) {
        nextCursor = snapshot.docs[input.limit - 1].id
      }

      return { items, nextCursor }
    }),

  // 포인트 사용 (AI 기능 이용)
  usePoints: protectedProcedure
    .input(
      z.object({
        amount: z.number().min(1),
        feature: z.string(),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userDoc = await ctx.collections.users.doc(ctx.session.user.id).get()
      if (!userDoc.exists) {
        throw new Error('사용자를 찾을 수 없습니다.')
      }

      const userData = userDoc.data()!

      // 프리미엄 사용자는 무제한
      if (userData.subscriptionTier === 'PREMIUM' || userData.subscriptionTier === 'ENTERPRISE') {
        return { success: true, points: userData.points, unlimited: true }
      }

      if (userData.points < input.amount) {
        throw new Error(`포인트가 부족합니다. 필요: ${input.amount}P, 보유: ${userData.points}P`)
      }

      const newBalance = userData.points - input.amount
      const now = ctx.utils.now()

      await ctx.collections.users.doc(ctx.session.user.id).update({
        points: ctx.utils.increment(-input.amount),
        updatedAt: now,
      })

      const pointLogId = ctx.db.collection('pointLogs').doc().id
      await ctx.collections.pointLogs.doc(pointLogId).set({
        userId: ctx.session.user.id,
        type: 'USE_AI_FEATURE',
        amount: -input.amount,
        balance: newBalance,
        description: input.description || `${input.feature} 사용`,
        createdAt: now,
      })

      return { success: true, points: newBalance }
    }),

  // 관리자: 전체 결제 통계
  getPaymentStats: adminProcedure.query(async ({ ctx }) => {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    // 전체 매출
    const allPaymentsSnapshot = await ctx.collections.payments
      .where('status', '==', 'COMPLETED')
      .get()

    let totalRevenue = 0
    let monthlyRevenue = 0
    let dailyRevenue = 0

    allPaymentsSnapshot.docs.forEach(doc => {
      const data = doc.data()
      const amount = data.amount || 0
      const createdAt = data.createdAt?.toDate()

      totalRevenue += amount

      if (createdAt && createdAt >= thisMonth) {
        monthlyRevenue += amount
      }
      if (createdAt && createdAt >= today) {
        dailyRevenue += amount
      }
    })

    // 구독 현황
    const usersSnapshot = await ctx.collections.users.get()
    const subscriptionCounts: Record<string, number> = {
      FREE: 0,
      BASIC: 0,
      PREMIUM: 0,
      ENTERPRISE: 0,
    }

    usersSnapshot.docs.forEach(doc => {
      const tier = doc.data().subscriptionTier || 'FREE'
      subscriptionCounts[tier] = (subscriptionCounts[tier] || 0) + 1
    })

    return {
      totalRevenue,
      monthlyRevenue,
      dailyRevenue,
      subscriptionCounts: Object.entries(subscriptionCounts).map(([tier, count]) => ({
        subscriptionTier: tier,
        _count: count,
      })),
    }
  }),
})
