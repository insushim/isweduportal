import { createCallerFactory, createTRPCRouter } from './trpc'
import { userRouter } from './routers/user'
import { columnRouter } from './routers/column'
import { communityRouter } from './routers/community'
import { classroomRouter } from './routers/classroom'
import { aiRouter } from './routers/ai'
import { paymentRouter } from './routers/payment'
import { adminRouter } from './routers/admin'

export const appRouter = createTRPCRouter({
  user: userRouter,
  column: columnRouter,
  community: communityRouter,
  classroom: classroomRouter,
  ai: aiRouter,
  payment: paymentRouter,
  admin: adminRouter,
})

export type AppRouter = typeof appRouter

export const createCaller = createCallerFactory(appRouter)
