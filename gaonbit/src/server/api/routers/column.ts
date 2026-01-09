import { z } from 'zod'
import {
  createTRPCRouter,
  publicProcedure,
  protectedProcedure,
  adminProcedure,
} from '../trpc'

const columnCategorySchema = z.enum([
  'AI_EDUCATION',
  'TEACHING_METHOD',
  'CLASS_MANAGEMENT',
  'STUDENT_GUIDANCE',
  'EDUCATION_POLICY',
  'TECH_TOOLS',
  'SELF_DEVELOPMENT',
  'SPECIAL_EDUCATION',
])

export const columnRouter = createTRPCRouter({
  getAll: publicProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(10),
        cursor: z.string().optional(),
        category: columnCategorySchema.optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      let query = ctx.collections.columns.where('isPublished', '==', true)

      if (input.category) {
        query = query.where('category', '==', input.category)
      }

      query = query.orderBy('publishedAt', 'desc').limit(input.limit + 1)

      if (input.cursor) {
        const cursorDoc = await ctx.collections.columns.doc(input.cursor).get()
        if (cursorDoc.exists) {
          query = ctx.collections.columns.where('isPublished', '==', true)
          if (input.category) {
            query = query.where('category', '==', input.category)
          }
          query = query.orderBy('publishedAt', 'desc').startAfter(cursorDoc).limit(input.limit + 1)
        }
      }

      const snapshot = await query.get()

      const items = await Promise.all(
        snapshot.docs.slice(0, input.limit).map(async (doc) => {
          const data = doc.data()
          const authorDoc = await ctx.collections.users.doc(data.authorId).get()
          const authorData = authorDoc.exists ? authorDoc.data() : null

          return {
            id: doc.id,
            ...data,
            publishedAt: data.publishedAt?.toDate(),
            createdAt: data.createdAt?.toDate(),
            updatedAt: data.updatedAt?.toDate(),
            author: authorData ? {
              id: authorDoc.id,
              name: authorData.name,
              nickname: authorData.nickname,
              image: authorData.image,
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

  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const doc = await ctx.collections.columns.doc(input.id).get()

      if (!doc.exists) {
        throw new Error('칼럼을 찾을 수 없습니다.')
      }

      const data = doc.data()!

      // 조회수 증가
      await ctx.collections.columns.doc(input.id).update({
        viewCount: ctx.utils.increment(1),
      })

      const authorDoc = await ctx.collections.users.doc(data.authorId).get()
      const authorData = authorDoc.exists ? authorDoc.data() : null

      return {
        id: doc.id,
        ...data,
        viewCount: (data.viewCount || 0) + 1,
        publishedAt: data.publishedAt?.toDate(),
        createdAt: data.createdAt?.toDate(),
        updatedAt: data.updatedAt?.toDate(),
        author: authorData ? {
          id: authorDoc.id,
          name: authorData.name,
          nickname: authorData.nickname,
          image: authorData.image,
        } : null,
        _count: {
          likes: data.likeCount || 0,
          bookmarks: data.bookmarkCount || 0,
        },
      }
    }),

  getLatest: publicProcedure
    .input(z.object({ limit: z.number().min(1).max(10).default(5) }))
    .query(async ({ ctx, input }) => {
      const snapshot = await ctx.collections.columns
        .where('isPublished', '==', true)
        .orderBy('publishedAt', 'desc')
        .limit(input.limit)
        .get()

      return Promise.all(
        snapshot.docs.map(async (doc) => {
          const data = doc.data()
          const authorDoc = await ctx.collections.users.doc(data.authorId).get()
          const authorData = authorDoc.exists ? authorDoc.data() : null

          return {
            id: doc.id,
            ...data,
            publishedAt: data.publishedAt?.toDate(),
            createdAt: data.createdAt?.toDate(),
            author: authorData ? {
              id: authorDoc.id,
              name: authorData.name,
              nickname: authorData.nickname,
              image: authorData.image,
            } : null,
          }
        })
      )
    }),

  getPopular: publicProcedure
    .input(z.object({ limit: z.number().min(1).max(10).default(5) }))
    .query(async ({ ctx, input }) => {
      const snapshot = await ctx.collections.columns
        .where('isPublished', '==', true)
        .orderBy('viewCount', 'desc')
        .limit(input.limit)
        .get()

      return Promise.all(
        snapshot.docs.map(async (doc) => {
          const data = doc.data()
          const authorDoc = await ctx.collections.users.doc(data.authorId).get()
          const authorData = authorDoc.exists ? authorDoc.data() : null

          return {
            id: doc.id,
            ...data,
            publishedAt: data.publishedAt?.toDate(),
            createdAt: data.createdAt?.toDate(),
            author: authorData ? {
              id: authorDoc.id,
              name: authorData.name,
              nickname: authorData.nickname,
              image: authorData.image,
            } : null,
          }
        })
      )
    }),

  create: adminProcedure
    .input(
      z.object({
        title: z.string().min(1, '제목을 입력해주세요.'),
        subtitle: z.string().optional(),
        content: z.string().min(1, '내용을 입력해주세요.'),
        excerpt: z.string().optional(),
        coverImage: z.string().url().optional(),
        category: columnCategorySchema,
        tags: z.array(z.string()).default([]),
        isAIGenerated: z.boolean().default(false),
        aiPrompt: z.string().optional(),
        isPublished: z.boolean().default(false),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const columnId = ctx.db.collection('columns').doc().id
      const now = ctx.utils.now()

      const columnData = {
        ...input,
        authorId: ctx.session.user.id,
        viewCount: 0,
        likeCount: 0,
        bookmarkCount: 0,
        publishedAt: input.isPublished ? now : null,
        createdAt: now,
        updatedAt: now,
      }

      await ctx.collections.columns.doc(columnId).set(columnData)

      return { id: columnId, ...columnData }
    }),

  update: adminProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().min(1).optional(),
        subtitle: z.string().optional(),
        content: z.string().min(1).optional(),
        excerpt: z.string().optional(),
        coverImage: z.string().url().optional(),
        category: columnCategorySchema.optional(),
        tags: z.array(z.string()).optional(),
        isPublished: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input

      const existingDoc = await ctx.collections.columns.doc(id).get()
      if (!existingDoc.exists) {
        throw new Error('칼럼을 찾을 수 없습니다.')
      }

      const existingData = existingDoc.data()!
      const updateData: Record<string, unknown> = {
        ...data,
        updatedAt: ctx.utils.now(),
      }

      if (data.isPublished === true && !existingData.isPublished) {
        updateData.publishedAt = ctx.utils.now()
      }

      await ctx.collections.columns.doc(id).update(updateData)

      const updatedDoc = await ctx.collections.columns.doc(id).get()
      return { id: updatedDoc.id, ...updatedDoc.data() }
    }),

  delete: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.collections.columns.doc(input.id).delete()
      return { success: true }
    }),

  like: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const likeId = `${ctx.session.user.id}_column_${input.id}`
      const likeRef = ctx.collections.likes.doc(likeId)
      const likeDoc = await likeRef.get()

      if (likeDoc.exists) {
        await likeRef.delete()
        await ctx.collections.columns.doc(input.id).update({
          likeCount: ctx.utils.increment(-1),
        })
        return { liked: false }
      }

      await likeRef.set({
        userId: ctx.session.user.id,
        columnId: input.id,
        createdAt: ctx.utils.now(),
      })
      await ctx.collections.columns.doc(input.id).update({
        likeCount: ctx.utils.increment(1),
      })
      return { liked: true }
    }),

  bookmark: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const bookmarkId = `${ctx.session.user.id}_column_${input.id}`
      const bookmarkRef = ctx.collections.bookmarks.doc(bookmarkId)
      const bookmarkDoc = await bookmarkRef.get()

      if (bookmarkDoc.exists) {
        await bookmarkRef.delete()
        await ctx.collections.columns.doc(input.id).update({
          bookmarkCount: ctx.utils.increment(-1),
        })
        return { bookmarked: false }
      }

      await bookmarkRef.set({
        userId: ctx.session.user.id,
        columnId: input.id,
        createdAt: ctx.utils.now(),
      })
      await ctx.collections.columns.doc(input.id).update({
        bookmarkCount: ctx.utils.increment(1),
      })
      return { bookmarked: true }
    }),

  isLiked: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const likeId = `${ctx.session.user.id}_column_${input.id}`
      const likeDoc = await ctx.collections.likes.doc(likeId).get()
      return { liked: likeDoc.exists }
    }),

  isBookmarked: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const bookmarkId = `${ctx.session.user.id}_column_${input.id}`
      const bookmarkDoc = await ctx.collections.bookmarks.doc(bookmarkId).get()
      return { bookmarked: bookmarkDoc.exists }
    }),
})
