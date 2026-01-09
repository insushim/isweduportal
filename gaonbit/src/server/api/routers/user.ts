import { z } from 'zod'
import bcrypt from 'bcryptjs'
import {
  createTRPCRouter,
  publicProcedure,
  protectedProcedure,
} from '../trpc'
import { Timestamp } from '@/lib/firebase-admin'

export const userRouter = createTRPCRouter({
  register: publicProcedure
    .input(
      z.object({
        email: z.string().email('올바른 이메일을 입력해주세요.'),
        password: z.string().min(8, '비밀번호는 8자 이상이어야 합니다.'),
        name: z.string().min(2, '이름은 2자 이상이어야 합니다.'),
        nickname: z.string().min(2, '닉네임은 2자 이상이어야 합니다.').optional(),
        schoolName: z.string().optional(),
        schoolType: z.enum(['ELEMENTARY', 'MIDDLE', 'HIGH', 'OTHER']).optional(),
        grade: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // 이메일 중복 체크
      const emailQuery = await ctx.collections.users
        .where('email', '==', input.email)
        .limit(1)
        .get()

      if (!emailQuery.empty) {
        throw new Error('이미 등록된 이메일입니다.')
      }

      // 닉네임 중복 체크
      if (input.nickname) {
        const nicknameQuery = await ctx.collections.users
          .where('nickname', '==', input.nickname)
          .limit(1)
          .get()

        if (!nicknameQuery.empty) {
          throw new Error('이미 사용 중인 닉네임입니다.')
        }
      }

      const hashedPassword = await bcrypt.hash(input.password, 12)
      const userId = ctx.db.collection('users').doc().id
      const now = ctx.utils.now()

      // 사용자 생성
      await ctx.collections.users.doc(userId).set({
        email: input.email,
        password: hashedPassword,
        name: input.name,
        nickname: input.nickname || null,
        image: null,
        role: 'USER',
        school: input.schoolName || null,
        grade: input.grade || null,
        subject: null,
        region: null,
        career: null,
        introduction: null,
        points: 1000,
        subscriptionTier: 'FREE',
        subscriptionStart: null,
        subscriptionEnd: null,
        createdAt: now,
        updatedAt: now,
      })

      // 포인트 로그 생성
      const pointLogId = ctx.db.collection('pointLogs').doc().id
      await ctx.collections.pointLogs.doc(pointLogId).set({
        userId,
        type: 'EARN_SIGNUP',
        amount: 1000,
        balance: 1000,
        description: '회원가입 축하 포인트',
        referenceId: null,
        createdAt: now,
      })

      return { success: true, userId }
    }),

  getProfile: protectedProcedure.query(async ({ ctx }) => {
    const userDoc = await ctx.collections.users.doc(ctx.session.user.id).get()

    if (!userDoc.exists) {
      throw new Error('사용자를 찾을 수 없습니다.')
    }

    const userData = userDoc.data()!

    // 게시글, 댓글, 리소스 수 집계
    const [postsQuery, commentsQuery, resourcesQuery] = await Promise.all([
      ctx.collections.posts.where('authorId', '==', ctx.session.user.id).count().get(),
      ctx.collections.comments.where('authorId', '==', ctx.session.user.id).count().get(),
      ctx.collections.resources.where('authorId', '==', ctx.session.user.id).count().get(),
    ])

    return {
      id: userDoc.id,
      email: userData.email,
      name: userData.name,
      nickname: userData.nickname,
      image: userData.image,
      role: userData.role,
      points: userData.points,
      school: userData.school,
      grade: userData.grade,
      subject: userData.subject,
      region: userData.region,
      career: userData.career,
      introduction: userData.introduction,
      subscriptionTier: userData.subscriptionTier,
      subscriptionStart: userData.subscriptionStart?.toDate() || null,
      subscriptionEnd: userData.subscriptionEnd?.toDate() || null,
      createdAt: userData.createdAt.toDate(),
      _count: {
        posts: postsQuery.data().count,
        comments: commentsQuery.data().count,
        resources: resourcesQuery.data().count,
        followers: 0,
        following: 0,
      },
    }
  }),

  updateProfile: protectedProcedure
    .input(
      z.object({
        name: z.string().min(2).optional(),
        nickname: z.string().min(2).optional(),
        school: z.string().optional(),
        grade: z.string().optional(),
        subject: z.string().optional(),
        region: z.string().optional(),
        career: z.number().min(0).optional(),
        introduction: z.string().max(500).optional(),
        image: z.string().url().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // 닉네임 중복 체크
      if (input.nickname) {
        const nicknameQuery = await ctx.collections.users
          .where('nickname', '==', input.nickname)
          .limit(1)
          .get()

        if (!nicknameQuery.empty && nicknameQuery.docs[0].id !== ctx.session.user.id) {
          throw new Error('이미 사용 중인 닉네임입니다.')
        }
      }

      await ctx.collections.users.doc(ctx.session.user.id).update({
        ...input,
        updatedAt: ctx.utils.now(),
      })

      const updatedDoc = await ctx.collections.users.doc(ctx.session.user.id).get()
      return { id: updatedDoc.id, ...updatedDoc.data() }
    }),

  getPointHistory: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(20),
        cursor: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      let query = ctx.collections.pointLogs
        .where('userId', '==', ctx.session.user.id)
        .orderBy('createdAt', 'desc')
        .limit(input.limit + 1)

      if (input.cursor) {
        const cursorDoc = await ctx.collections.pointLogs.doc(input.cursor).get()
        if (cursorDoc.exists) {
          query = ctx.collections.pointLogs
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

  getNotifications: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(20),
        cursor: z.string().optional(),
        unreadOnly: z.boolean().default(false),
      })
    )
    .query(async ({ ctx, input }) => {
      let query = ctx.collections.notifications
        .where('userId', '==', ctx.session.user.id)

      if (input.unreadOnly) {
        query = query.where('isRead', '==', false)
      }

      query = query.orderBy('createdAt', 'desc').limit(input.limit + 1)

      if (input.cursor) {
        const cursorDoc = await ctx.collections.notifications.doc(input.cursor).get()
        if (cursorDoc.exists) {
          query = ctx.collections.notifications
            .where('userId', '==', ctx.session.user.id)
          if (input.unreadOnly) {
            query = query.where('isRead', '==', false)
          }
          query = query.orderBy('createdAt', 'desc').startAfter(cursorDoc).limit(input.limit + 1)
        }
      }

      const snapshot = await query.get()
      const items = snapshot.docs.slice(0, input.limit).map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        readAt: doc.data().readAt?.toDate() || null,
      }))

      let nextCursor: string | undefined = undefined
      if (snapshot.docs.length > input.limit) {
        nextCursor = snapshot.docs[input.limit - 1].id
      }

      // 읽지 않은 알림 수
      const unreadQuery = await ctx.collections.notifications
        .where('userId', '==', ctx.session.user.id)
        .where('isRead', '==', false)
        .count()
        .get()

      return { items, nextCursor, unreadCount: unreadQuery.data().count }
    }),

  markNotificationRead: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const notifDoc = await ctx.collections.notifications.doc(input.id).get()

      if (!notifDoc.exists || notifDoc.data()?.userId !== ctx.session.user.id) {
        throw new Error('알림을 찾을 수 없습니다.')
      }

      await ctx.collections.notifications.doc(input.id).update({
        isRead: true,
        readAt: ctx.utils.now(),
      })

      return { success: true }
    }),

  markAllNotificationsRead: protectedProcedure.mutation(async ({ ctx }) => {
    const unreadQuery = await ctx.collections.notifications
      .where('userId', '==', ctx.session.user.id)
      .where('isRead', '==', false)
      .get()

    const batch = ctx.utils.batch()
    const now = ctx.utils.now()

    unreadQuery.docs.forEach(doc => {
      batch.update(doc.ref, { isRead: true, readAt: now })
    })

    await batch.commit()

    return { success: true }
  }),
})
