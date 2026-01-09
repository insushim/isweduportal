import { z } from 'zod'
import {
  createTRPCRouter,
  publicProcedure,
  protectedProcedure,
  adminProcedure,
} from '../trpc'

export const communityRouter = createTRPCRouter({
  // Boards
  getBoards: publicProcedure.query(async ({ ctx }) => {
    const snapshot = await ctx.collections.boards
      .where('isActive', '==', true)
      .orderBy('order', 'asc')
      .get()

    return Promise.all(
      snapshot.docs.map(async doc => {
        const data = doc.data()

        // 게시글 수 집계
        const postsCount = await ctx.collections.posts
          .where('boardId', '==', doc.id)
          .count()
          .get()

        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate(),
          _count: {
            posts: postsCount.data().count,
          },
        }
      })
    )
  }),

  getBoardBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ ctx, input }) => {
      const snapshot = await ctx.collections.boards
        .where('slug', '==', input.slug)
        .where('isActive', '==', true)
        .limit(1)
        .get()

      if (snapshot.empty) {
        throw new Error('게시판을 찾을 수 없습니다.')
      }

      const doc = snapshot.docs[0]
      return { id: doc.id, ...doc.data() }
    }),

  // Posts
  getPosts: publicProcedure
    .input(
      z.object({
        boardSlug: z.string().optional(),
        limit: z.number().min(1).max(50).default(20),
        cursor: z.string().optional(),
        search: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      let boardId: string | null = null

      if (input.boardSlug) {
        const boardSnapshot = await ctx.collections.boards
          .where('slug', '==', input.boardSlug)
          .limit(1)
          .get()

        if (!boardSnapshot.empty) {
          boardId = boardSnapshot.docs[0].id
        }
      }

      let query: FirebaseFirestore.Query = ctx.collections.posts

      if (boardId) {
        query = query.where('boardId', '==', boardId)
      }

      query = query.orderBy('isPinned', 'desc').orderBy('createdAt', 'desc').limit(input.limit + 1)

      if (input.cursor) {
        const cursorDoc = await ctx.collections.posts.doc(input.cursor).get()
        if (cursorDoc.exists) {
          query = ctx.collections.posts
          if (boardId) {
            query = query.where('boardId', '==', boardId)
          }
          query = query.orderBy('isPinned', 'desc').orderBy('createdAt', 'desc').startAfter(cursorDoc).limit(input.limit + 1)
        }
      }

      const snapshot = await query.get()
      let items = await Promise.all(
        snapshot.docs.slice(0, input.limit).map(async doc => {
          const data = doc.data()

          // 작성자 정보
          const authorDoc = await ctx.collections.users.doc(data.authorId).get()
          const authorData = authorDoc.exists ? authorDoc.data() : null

          // 게시판 정보
          const boardDoc = await ctx.collections.boards.doc(data.boardId).get()
          const boardData = boardDoc.exists ? boardDoc.data() : null

          // 댓글, 좋아요 수
          const [commentsCount, likesCount] = await Promise.all([
            ctx.collections.comments.where('postId', '==', doc.id).count().get(),
            ctx.collections.likes.where('postId', '==', doc.id).count().get(),
          ])

          return {
            id: doc.id,
            title: data.title as string,
            content: data.content as string,
            isPinned: data.isPinned as boolean,
            viewCount: data.viewCount as number,
            likeCount: data.likeCount as number,
            authorId: data.authorId as string,
            boardId: data.boardId as string,
            createdAt: data.createdAt?.toDate(),
            updatedAt: data.updatedAt?.toDate(),
            author: authorData ? {
              id: authorDoc.id,
              name: authorData.name,
              nickname: authorData.nickname,
              image: authorData.image,
            } : null,
            board: boardData ? {
              id: boardDoc.id,
              name: boardData.name,
              slug: boardData.slug,
            } : null,
            _count: {
              comments: commentsCount.data().count,
              likes: likesCount.data().count,
            },
          }
        })
      )

      // 검색 필터 (Firestore는 contains 검색 불가)
      if (input.search) {
        const searchLower = input.search.toLowerCase()
        items = items.filter(item =>
          item.title?.toLowerCase().includes(searchLower) ||
          item.content?.toLowerCase().includes(searchLower)
        )
      }

      let nextCursor: string | undefined = undefined
      if (snapshot.docs.length > input.limit) {
        nextCursor = snapshot.docs[input.limit - 1].id
      }

      return { items, nextCursor }
    }),

  getPostById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const doc = await ctx.collections.posts.doc(input.id).get()

      if (!doc.exists) {
        throw new Error('게시글을 찾을 수 없습니다.')
      }

      const data = doc.data()!

      // 조회수 증가
      await ctx.collections.posts.doc(input.id).update({
        viewCount: ctx.utils.increment(1),
      })

      // 작성자 정보
      const authorDoc = await ctx.collections.users.doc(data.authorId).get()
      const authorData = authorDoc.exists ? authorDoc.data() : null

      // 게시판 정보
      const boardDoc = await ctx.collections.boards.doc(data.boardId).get()
      const boardData = boardDoc.exists ? boardDoc.data() : null

      // 댓글, 좋아요 수
      const [commentsCount, likesCount] = await Promise.all([
        ctx.collections.comments.where('postId', '==', doc.id).count().get(),
        ctx.collections.likes.where('postId', '==', doc.id).count().get(),
      ])

      return {
        id: doc.id,
        ...data,
        viewCount: (data.viewCount || 0) + 1,
        createdAt: data.createdAt?.toDate(),
        updatedAt: data.updatedAt?.toDate(),
        author: authorData ? {
          id: authorDoc.id,
          name: authorData.name,
          nickname: authorData.nickname,
          image: authorData.image,
        } : null,
        board: boardData ? {
          id: boardDoc.id,
          name: boardData.name,
          slug: boardData.slug,
        } : null,
        _count: {
          comments: commentsCount.data().count,
          likes: likesCount.data().count,
        },
      }
    }),

  createPost: protectedProcedure
    .input(
      z.object({
        boardId: z.string(),
        title: z.string().min(1, '제목을 입력해주세요.').max(200),
        content: z.string().min(1, '내용을 입력해주세요.'),
        tags: z.array(z.string()).default([]),
        attachments: z.array(z.string()).default([]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const postId = ctx.db.collection('posts').doc().id
      const now = ctx.utils.now()

      const postData = {
        boardId: input.boardId,
        title: input.title,
        content: input.content,
        tags: input.tags,
        attachments: input.attachments,
        authorId: ctx.session.user.id,
        viewCount: 0,
        likeCount: 0,
        commentCount: 0,
        isPinned: false,
        isNotice: false,
        createdAt: now,
        updatedAt: now,
      }

      await ctx.collections.posts.doc(postId).set(postData)

      // 현재 포인트 조회
      const userDoc = await ctx.collections.users.doc(ctx.session.user.id).get()
      const currentPoints = userDoc.data()?.points || 0
      const newBalance = currentPoints + 10

      // 포인트 로그 생성
      const pointLogId = ctx.db.collection('pointLogs').doc().id
      await ctx.collections.pointLogs.doc(pointLogId).set({
        userId: ctx.session.user.id,
        type: 'EARN_POST',
        amount: 10,
        balance: newBalance,
        description: '게시글 작성 포인트',
        referenceId: postId,
        createdAt: now,
      })

      // 포인트 추가
      await ctx.collections.users.doc(ctx.session.user.id).update({
        points: ctx.utils.increment(10),
        updatedAt: now,
      })

      return { id: postId, ...postData }
    }),

  updatePost: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().min(1).max(200).optional(),
        content: z.string().min(1).optional(),
        tags: z.array(z.string()).optional(),
        attachments: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input

      const doc = await ctx.collections.posts.doc(id).get()
      if (!doc.exists) {
        throw new Error('게시글을 찾을 수 없습니다.')
      }

      const postData = doc.data()!
      if (postData.authorId !== ctx.session.user.id) {
        throw new Error('수정 권한이 없습니다.')
      }

      await ctx.collections.posts.doc(id).update({
        ...data,
        updatedAt: ctx.utils.now(),
      })

      const updatedDoc = await ctx.collections.posts.doc(id).get()
      return { id: updatedDoc.id, ...updatedDoc.data() }
    }),

  deletePost: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const doc = await ctx.collections.posts.doc(input.id).get()
      if (!doc.exists) {
        throw new Error('게시글을 찾을 수 없습니다.')
      }

      const postData = doc.data()!
      if (
        postData.authorId !== ctx.session.user.id &&
        ctx.session.user.role !== 'ADMIN' &&
        ctx.session.user.role !== 'SUPER_ADMIN'
      ) {
        throw new Error('삭제 권한이 없습니다.')
      }

      // 관련 댓글 삭제
      const commentsSnapshot = await ctx.collections.comments
        .where('postId', '==', input.id)
        .get()

      const batch = ctx.utils.batch()
      commentsSnapshot.docs.forEach(doc => batch.delete(doc.ref))
      batch.delete(ctx.collections.posts.doc(input.id))
      await batch.commit()

      return { success: true }
    }),

  pinPost: adminProcedure
    .input(z.object({ id: z.string(), isPinned: z.boolean() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.collections.posts.doc(input.id).update({
        isPinned: input.isPinned,
        updatedAt: ctx.utils.now(),
      })

      const updatedDoc = await ctx.collections.posts.doc(input.id).get()
      return { id: updatedDoc.id, ...updatedDoc.data() }
    }),

  likePost: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const likeId = `${ctx.session.user.id}_post_${input.id}`
      const likeRef = ctx.collections.likes.doc(likeId)
      const likeDoc = await likeRef.get()

      if (likeDoc.exists) {
        await likeRef.delete()
        await ctx.collections.posts.doc(input.id).update({
          likeCount: ctx.utils.increment(-1),
        })
        return { liked: false }
      }

      await likeRef.set({
        userId: ctx.session.user.id,
        postId: input.id,
        createdAt: ctx.utils.now(),
      })
      await ctx.collections.posts.doc(input.id).update({
        likeCount: ctx.utils.increment(1),
      })
      return { liked: true }
    }),

  // Comments
  getComments: publicProcedure
    .input(
      z.object({
        postId: z.string(),
        limit: z.number().min(1).max(100).default(50),
        cursor: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      let query = ctx.collections.comments
        .where('postId', '==', input.postId)
        .where('parentId', '==', null)
        .orderBy('createdAt', 'asc')
        .limit(input.limit + 1)

      if (input.cursor) {
        const cursorDoc = await ctx.collections.comments.doc(input.cursor).get()
        if (cursorDoc.exists) {
          query = ctx.collections.comments
            .where('postId', '==', input.postId)
            .where('parentId', '==', null)
            .orderBy('createdAt', 'asc')
            .startAfter(cursorDoc)
            .limit(input.limit + 1)
        }
      }

      const snapshot = await query.get()
      const items = await Promise.all(
        snapshot.docs.slice(0, input.limit).map(async doc => {
          const data = doc.data()

          // 작성자 정보
          const authorDoc = await ctx.collections.users.doc(data.authorId).get()
          const authorData = authorDoc.exists ? authorDoc.data() : null

          // 답글 조회
          const repliesSnapshot = await ctx.collections.comments
            .where('parentId', '==', doc.id)
            .orderBy('createdAt', 'asc')
            .get()

          const replies = await Promise.all(
            repliesSnapshot.docs.map(async replyDoc => {
              const replyData = replyDoc.data()
              const replyAuthorDoc = await ctx.collections.users.doc(replyData.authorId).get()
              const replyAuthorData = replyAuthorDoc.exists ? replyAuthorDoc.data() : null

              return {
                id: replyDoc.id,
                ...replyData,
                createdAt: replyData.createdAt?.toDate(),
                author: replyAuthorData ? {
                  id: replyAuthorDoc.id,
                  name: replyAuthorData.name,
                  nickname: replyAuthorData.nickname,
                  image: replyAuthorData.image,
                } : null,
              }
            })
          )

          return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate(),
            author: authorData ? {
              id: authorDoc.id,
              name: authorData.name,
              nickname: authorData.nickname,
              image: authorData.image,
            } : null,
            replies,
          }
        })
      )

      let nextCursor: string | undefined = undefined
      if (snapshot.docs.length > input.limit) {
        nextCursor = snapshot.docs[input.limit - 1].id
      }

      return { items, nextCursor }
    }),

  createComment: protectedProcedure
    .input(
      z.object({
        postId: z.string(),
        content: z.string().min(1, '내용을 입력해주세요.'),
        parentId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const commentId = ctx.db.collection('comments').doc().id
      const now = ctx.utils.now()

      const commentData = {
        postId: input.postId,
        content: input.content,
        authorId: ctx.session.user.id,
        parentId: input.parentId || null,
        likeCount: 0,
        createdAt: now,
        updatedAt: now,
      }

      await ctx.collections.comments.doc(commentId).set(commentData)

      // 게시글 댓글 수 증가
      await ctx.collections.posts.doc(input.postId).update({
        commentCount: ctx.utils.increment(1),
      })

      // 현재 포인트 조회
      const userDoc = await ctx.collections.users.doc(ctx.session.user.id).get()
      const currentPoints = userDoc.data()?.points || 0
      const newBalance = currentPoints + 3

      // 포인트 로그 생성
      const pointLogId = ctx.db.collection('pointLogs').doc().id
      await ctx.collections.pointLogs.doc(pointLogId).set({
        userId: ctx.session.user.id,
        type: 'EARN_COMMENT',
        amount: 3,
        balance: newBalance,
        description: '댓글 작성 포인트',
        referenceId: commentId,
        createdAt: now,
      })

      // 포인트 추가
      await ctx.collections.users.doc(ctx.session.user.id).update({
        points: ctx.utils.increment(3),
        updatedAt: now,
      })

      // 작성자 정보 조회
      const authorDoc = await ctx.collections.users.doc(ctx.session.user.id).get()
      const authorData = authorDoc.data()

      return {
        id: commentId,
        ...commentData,
        author: authorData ? {
          id: authorDoc.id,
          name: authorData.name,
          nickname: authorData.nickname,
          image: authorData.image,
        } : null,
      }
    }),

  updateComment: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        content: z.string().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const doc = await ctx.collections.comments.doc(input.id).get()
      if (!doc.exists) {
        throw new Error('댓글을 찾을 수 없습니다.')
      }

      const commentData = doc.data()!
      if (commentData.authorId !== ctx.session.user.id) {
        throw new Error('수정 권한이 없습니다.')
      }

      await ctx.collections.comments.doc(input.id).update({
        content: input.content,
        updatedAt: ctx.utils.now(),
      })

      const updatedDoc = await ctx.collections.comments.doc(input.id).get()
      return { id: updatedDoc.id, ...updatedDoc.data() }
    }),

  deleteComment: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const doc = await ctx.collections.comments.doc(input.id).get()
      if (!doc.exists) {
        throw new Error('댓글을 찾을 수 없습니다.')
      }

      const commentData = doc.data()!
      if (
        commentData.authorId !== ctx.session.user.id &&
        ctx.session.user.role !== 'ADMIN' &&
        ctx.session.user.role !== 'SUPER_ADMIN'
      ) {
        throw new Error('삭제 권한이 없습니다.')
      }

      // 게시글 댓글 수 감소
      await ctx.collections.posts.doc(commentData.postId).update({
        commentCount: ctx.utils.increment(-1),
      })

      // 답글도 함께 삭제
      const repliesSnapshot = await ctx.collections.comments
        .where('parentId', '==', input.id)
        .get()

      const batch = ctx.utils.batch()
      repliesSnapshot.docs.forEach(doc => {
        batch.delete(doc.ref)
      })
      batch.delete(ctx.collections.comments.doc(input.id))
      await batch.commit()

      return { success: true }
    }),
})
