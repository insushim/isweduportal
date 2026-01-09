import { type AuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import KakaoProvider from 'next-auth/providers/kakao'
import NaverProvider from 'next-auth/providers/naver'
import bcrypt from 'bcryptjs'
import { adminDb, adminCollections, adminUtils } from '@/lib/firebase-admin'
import type { UserRole, SubscriptionTier } from '@/lib/firebase'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name: string
      nickname?: string
      image?: string
      role: UserRole
      subscriptionTier: SubscriptionTier
      points: number
    }
  }

  interface User {
    id: string
    role: UserRole
    subscriptionTier: SubscriptionTier
    nickname?: string
    points: number
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: UserRole
    subscriptionTier: SubscriptionTier
    nickname?: string
    points: number
  }
}

export const authOptions: AuthOptions = {
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/auth/signin',
    signOut: '/auth/signout',
    error: '/auth/error',
    newUser: '/auth/register',
  },
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: '이메일', type: 'email' },
        password: { label: '비밀번호', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('이메일과 비밀번호를 입력해주세요.')
        }

        // Firestore에서 사용자 조회
        const usersSnapshot = await adminCollections.users
          .where('email', '==', credentials.email)
          .limit(1)
          .get()

        if (usersSnapshot.empty) {
          throw new Error('이메일 또는 비밀번호가 올바르지 않습니다.')
        }

        const userDoc = usersSnapshot.docs[0]
        const user = userDoc.data()

        if (!user.password) {
          throw new Error('이메일 또는 비밀번호가 올바르지 않습니다.')
        }

        const isValid = await bcrypt.compare(credentials.password, user.password)

        if (!isValid) {
          throw new Error('이메일 또는 비밀번호가 올바르지 않습니다.')
        }

        return {
          id: userDoc.id,
          email: user.email,
          name: user.name,
          image: user.image || null,
          role: user.role as UserRole,
          subscriptionTier: user.subscriptionTier as SubscriptionTier,
          nickname: user.nickname || undefined,
          points: user.points || 0,
        }
      },
    }),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
    ...(process.env.KAKAO_CLIENT_ID && process.env.KAKAO_CLIENT_SECRET
      ? [
          KakaoProvider({
            clientId: process.env.KAKAO_CLIENT_ID,
            clientSecret: process.env.KAKAO_CLIENT_SECRET,
          }),
        ]
      : []),
    ...(process.env.NAVER_CLIENT_ID && process.env.NAVER_CLIENT_SECRET
      ? [
          NaverProvider({
            clientId: process.env.NAVER_CLIENT_ID,
            clientSecret: process.env.NAVER_CLIENT_SECRET,
          }),
        ]
      : []),
  ],
  callbacks: {
    async signIn({ user, account }) {
      // OAuth 로그인 시 Firestore에 사용자 생성/업데이트
      if (account?.provider !== 'credentials' && user.email) {
        const usersSnapshot = await adminCollections.users
          .where('email', '==', user.email)
          .limit(1)
          .get()

        if (usersSnapshot.empty) {
          // 새 사용자 생성
          const userId = adminDb.collection('users').doc().id
          const now = adminUtils.now()

          await adminCollections.users.doc(userId).set({
            email: user.email,
            name: user.name || user.email.split('@')[0],
            nickname: null,
            image: user.image || null,
            password: null,
            role: 'USER',
            points: 1000,
            subscriptionTier: 'FREE',
            subscriptionStart: null,
            subscriptionEnd: null,
            school: null,
            grade: null,
            subject: null,
            region: null,
            career: null,
            introduction: null,
            createdAt: now,
            updatedAt: now,
          })

          // 포인트 로그 생성
          const pointLogId = adminDb.collection('pointLogs').doc().id
          await adminCollections.pointLogs.doc(pointLogId).set({
            userId,
            type: 'EARN_SIGNUP',
            amount: 1000,
            balance: 1000,
            description: '회원가입 축하 포인트',
            referenceId: null,
            createdAt: now,
          })

          // user 객체 업데이트
          user.id = userId
          user.role = 'USER' as UserRole
          user.subscriptionTier = 'FREE' as SubscriptionTier
          user.points = 1000
        } else {
          // 기존 사용자 정보 로드
          const existingUser = usersSnapshot.docs[0]
          const userData = existingUser.data()

          user.id = existingUser.id
          user.role = userData.role as UserRole
          user.subscriptionTier = userData.subscriptionTier as SubscriptionTier
          user.nickname = userData.nickname || undefined
          user.points = userData.points || 0

          // 이미지 업데이트 (프로필 사진 변경 시)
          if (user.image && user.image !== userData.image) {
            await adminCollections.users.doc(existingUser.id).update({
              image: user.image,
              updatedAt: adminUtils.now(),
            })
          }
        }
      }

      return true
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id
        token.role = user.role
        token.subscriptionTier = user.subscriptionTier
        token.nickname = user.nickname
        token.points = user.points
      }

      if (trigger === 'update' && session) {
        token.name = session.name ?? token.name
        token.nickname = session.nickname ?? token.nickname
        token.image = session.image ?? token.image
      }

      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id
        session.user.role = token.role
        session.user.subscriptionTier = token.subscriptionTier
        session.user.nickname = token.nickname
        session.user.points = token.points
      }
      return session
    },
  },
}
