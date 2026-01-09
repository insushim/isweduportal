import { initializeApp, getApps, FirebaseApp } from 'firebase/app'
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  Timestamp,
  DocumentData,
  QueryDocumentSnapshot,
  serverTimestamp,
  increment,
  arrayUnion,
  arrayRemove,
  writeBatch,
} from 'firebase/firestore'
import { getAuth } from 'firebase/auth'
import { getStorage } from 'firebase/storage'

// Firebase 클라이언트 설정
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

// Firebase 앱 초기화 (싱글톤)
let app: FirebaseApp
if (!getApps().length) {
  app = initializeApp(firebaseConfig)
} else {
  app = getApps()[0]
}

// Firestore 인스턴스
export const db = getFirestore(app)
export const auth = getAuth(app)
export const storage = getStorage(app)

// 컬렉션 참조
export const collections = {
  users: collection(db, 'users'),
  columns: collection(db, 'columns'),
  posts: collection(db, 'posts'),
  comments: collection(db, 'comments'),
  resources: collection(db, 'resources'),
  classrooms: collection(db, 'classrooms'),
  students: collection(db, 'students'),
  payments: collection(db, 'payments'),
  pointLogs: collection(db, 'pointLogs'),
  aiUsageLogs: collection(db, 'aiUsageLogs'),
  notifications: collection(db, 'notifications'),
  reports: collection(db, 'reports'),
  banners: collection(db, 'banners'),
  boards: collection(db, 'boards'),
  badges: collection(db, 'badges'),
  userBadges: collection(db, 'userBadges'),
  bookmarks: collection(db, 'bookmarks'),
  likes: collection(db, 'likes'),
  systemSettings: collection(db, 'systemSettings'),
}

// 유틸리티 함수들
export const firestoreUtils = {
  // 문서 ID 생성
  generateId: () => doc(collection(db, '_')).id,

  // Timestamp 변환
  toDate: (timestamp: Timestamp) => timestamp.toDate(),

  // 현재 서버 시간
  serverTimestamp,

  // 숫자 증감
  increment,

  // 배열 추가/삭제
  arrayUnion,
  arrayRemove,

  // 페이지네이션 헬퍼
  getPaginatedDocs: async <T extends DocumentData>(
    collectionRef: ReturnType<typeof collection>,
    constraints: Parameters<typeof query>[1][],
    pageSize: number,
    lastDoc?: QueryDocumentSnapshot<DocumentData>
  ) => {
    let q = query(collectionRef, ...constraints, limit(pageSize + 1))

    if (lastDoc) {
      q = query(collectionRef, ...constraints, startAfter(lastDoc), limit(pageSize + 1))
    }

    const snapshot = await getDocs(q)
    const docs = snapshot.docs.slice(0, pageSize)
    const hasMore = snapshot.docs.length > pageSize

    return {
      docs: docs.map(doc => ({ id: doc.id, ...doc.data() } as T & { id: string })),
      lastDoc: docs[docs.length - 1],
      hasMore,
    }
  },

  // 배치 작업
  batch: () => writeBatch(db),
}

// Re-export Firestore 함수들
export {
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  Timestamp,
  collection,
}

// 타입 정의
export type UserRole = 'USER' | 'TEACHER' | 'PREMIUM' | 'ADMIN' | 'SUPER_ADMIN'
export type SubscriptionTier = 'FREE' | 'BASIC' | 'PREMIUM' | 'ENTERPRISE'
export type PaymentType = 'POINT_PURCHASE' | 'SUBSCRIPTION' | 'RESOURCE_PURCHASE'
export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED'
export type PointType = 'EARN_SIGNUP' | 'EARN_REFERRAL' | 'EARN_ACTIVITY' | 'EARN_PURCHASE' | 'USE_AI_FEATURE' | 'USE_RESOURCE' | 'ADMIN_ADJUST' | 'EXPIRE'
export type ReportStatus = 'PENDING' | 'REVIEWING' | 'RESOLVED' | 'DISMISSED'
export type AIFeature = 'LESSON_PLAN' | 'NEWSLETTER' | 'COMMENT' | 'COUNSELING' | 'QUIZ' | 'MATERIAL'

// Firestore 문서 타입
export interface FirestoreUser {
  id: string
  email: string
  name: string | null
  nickname: string | null
  image: string | null
  role: UserRole
  points: number
  subscriptionTier: SubscriptionTier
  subscriptionStart: Timestamp | null
  subscriptionEnd: Timestamp | null
  school: string | null
  grade: string | null
  bio: string | null
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface FirestoreColumn {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string
  thumbnail: string | null
  authorId: string
  category: string
  tags: string[]
  viewCount: number
  likeCount: number
  bookmarkCount: number
  isPublished: boolean
  isPremium: boolean
  publishedAt: Timestamp | null
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface FirestorePost {
  id: string
  title: string
  content: string
  authorId: string
  boardId: string
  viewCount: number
  likeCount: number
  commentCount: number
  isPinned: boolean
  isNotice: boolean
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface FirestoreResource {
  id: string
  title: string
  description: string
  fileUrl: string
  fileType: string
  fileSize: number
  thumbnailUrl: string | null
  authorId: string
  category: string
  subject: string
  grade: string
  tags: string[]
  downloadCount: number
  likeCount: number
  price: number
  isApproved: boolean
  isPremium: boolean
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface FirestoreClassroom {
  id: string
  name: string
  grade: string
  year: number
  teacherId: string
  studentCount: number
  isActive: boolean
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface FirestoreStudent {
  id: string
  classroomId: string
  studentNumber: number
  name: string
  gender: 'MALE' | 'FEMALE'
  birthDate: Timestamp | null
  parentContact: string | null
  notes: string | null
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface FirestorePayment {
  id: string
  userId: string
  type: PaymentType
  amount: number
  status: PaymentStatus
  paymentMethod: string | null
  subscriptionTier: SubscriptionTier | null
  subscriptionMonths: number | null
  resourceId: string | null
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface FirestoreAIUsageLog {
  id: string
  userId: string
  feature: AIFeature
  inputTokens: number
  outputTokens: number
  totalTokens: number
  cost: number
  createdAt: Timestamp
}

export default app
