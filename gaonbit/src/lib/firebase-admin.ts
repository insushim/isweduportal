import { initializeApp, getApps, cert, App } from 'firebase-admin/app'
import { getFirestore, Timestamp, FieldValue } from 'firebase-admin/firestore'
import { getAuth } from 'firebase-admin/auth'
import { getStorage } from 'firebase-admin/storage'

// Firebase Admin 인스턴스 (lazy initialization)
let _adminApp: App | null = null
let _adminDb: FirebaseFirestore.Firestore | null = null
let _adminAuth: ReturnType<typeof getAuth> | null = null
let _adminStorage: ReturnType<typeof getStorage> | null = null

// Firebase Admin 앱 초기화 함수
function getAdminApp(): App {
  if (_adminApp) return _adminApp

  if (getApps().length) {
    _adminApp = getApps()[0]
    return _adminApp
  }

  // 서비스 계정 키가 환경변수로 제공되는 경우
  if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
    _adminApp = initializeApp({
      credential: cert(serviceAccount),
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    })
  } else if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY) {
    // 개발 환경에서는 개별 환경변수 사용
    _adminApp = initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      }),
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    })
  } else {
    // 빌드 시에는 더미 앱 생성 (실제 런타임에서는 사용 불가)
    throw new Error('Firebase Admin SDK requires environment variables to be set')
  }

  return _adminApp
}

// Firestore Admin 인스턴스 getter
function getAdminDb(): FirebaseFirestore.Firestore {
  if (!_adminDb) {
    _adminDb = getFirestore(getAdminApp())
  }
  return _adminDb
}

// Auth Admin 인스턴스 getter
function getAdminAuth() {
  if (!_adminAuth) {
    _adminAuth = getAuth(getAdminApp())
  }
  return _adminAuth
}

// Storage Admin 인스턴스 getter
function getAdminStorage() {
  if (!_adminStorage) {
    _adminStorage = getStorage(getAdminApp())
  }
  return _adminStorage
}

// 동적으로 Firestore 인스턴스를 반환하는 프록시 객체
export const adminDb = new Proxy({} as FirebaseFirestore.Firestore, {
  get(_, prop) {
    const db = getAdminDb()
    const value = (db as unknown as Record<string | symbol, unknown>)[prop]
    if (typeof value === 'function') {
      return value.bind(db)
    }
    return value
  },
})

export const adminAuth = new Proxy({} as ReturnType<typeof getAuth>, {
  get(_, prop) {
    const auth = getAdminAuth()
    const value = (auth as unknown as Record<string | symbol, unknown>)[prop]
    if (typeof value === 'function') {
      return value.bind(auth)
    }
    return value
  },
})

export const adminStorage = new Proxy({} as ReturnType<typeof getStorage>, {
  get(_, prop) {
    const storage = getAdminStorage()
    const value = (storage as unknown as Record<string | symbol, unknown>)[prop]
    if (typeof value === 'function') {
      return value.bind(storage)
    }
    return value
  },
})

// 컬렉션 참조 (lazy)
export const adminCollections = {
  get users() { return getAdminDb().collection('users') },
  get columns() { return getAdminDb().collection('columns') },
  get posts() { return getAdminDb().collection('posts') },
  get comments() { return getAdminDb().collection('comments') },
  get resources() { return getAdminDb().collection('resources') },
  get classrooms() { return getAdminDb().collection('classrooms') },
  get students() { return getAdminDb().collection('students') },
  get payments() { return getAdminDb().collection('payments') },
  get pointLogs() { return getAdminDb().collection('pointLogs') },
  get aiUsageLogs() { return getAdminDb().collection('aiUsageLogs') },
  get notifications() { return getAdminDb().collection('notifications') },
  get reports() { return getAdminDb().collection('reports') },
  get banners() { return getAdminDb().collection('banners') },
  get boards() { return getAdminDb().collection('boards') },
  get badges() { return getAdminDb().collection('badges') },
  get userBadges() { return getAdminDb().collection('userBadges') },
  get bookmarks() { return getAdminDb().collection('bookmarks') },
  get likes() { return getAdminDb().collection('likes') },
  get systemSettings() { return getAdminDb().collection('systemSettings') },
}

// 유틸리티 함수
export const adminUtils = {
  // 서버 타임스탬프
  serverTimestamp: () => FieldValue.serverTimestamp(),

  // 숫자 증가
  increment: (n: number) => FieldValue.increment(n),

  // 배열 추가
  arrayUnion: (...elements: unknown[]) => FieldValue.arrayUnion(...elements),

  // 배열 제거
  arrayRemove: (...elements: unknown[]) => FieldValue.arrayRemove(...elements),

  // 문서 삭제 마커
  deleteField: () => FieldValue.delete(),

  // Timestamp 생성
  timestamp: (date: Date) => Timestamp.fromDate(date),

  // 현재 시간 Timestamp
  now: () => Timestamp.now(),

  // 배치 작업
  batch: () => getAdminDb().batch(),

  // 트랜잭션
  runTransaction: <T>(fn: (transaction: FirebaseFirestore.Transaction) => Promise<T>) =>
    getAdminDb().runTransaction(fn),

  // 페이지네이션 쿼리
  paginate: async <T>(
    collectionRef: FirebaseFirestore.CollectionReference,
    options: {
      orderByField: string
      orderDirection?: 'asc' | 'desc'
      limit: number
      startAfterDoc?: FirebaseFirestore.DocumentSnapshot
      where?: Array<{
        field: string
        op: FirebaseFirestore.WhereFilterOp
        value: unknown
      }>
    }
  ) => {
    let query: FirebaseFirestore.Query = collectionRef

    // where 조건 적용
    if (options.where) {
      for (const condition of options.where) {
        query = query.where(condition.field, condition.op, condition.value)
      }
    }

    // 정렬 적용
    query = query.orderBy(options.orderByField, options.orderDirection || 'desc')

    // 페이지네이션
    if (options.startAfterDoc) {
      query = query.startAfter(options.startAfterDoc)
    }

    query = query.limit(options.limit + 1)

    const snapshot = await query.get()
    const docs = snapshot.docs.slice(0, options.limit)
    const hasMore = snapshot.docs.length > options.limit

    return {
      items: docs.map(doc => ({ id: doc.id, ...doc.data() } as T & { id: string })),
      lastDoc: docs[docs.length - 1],
      hasMore,
      nextCursor: hasMore ? docs[docs.length - 1]?.id : undefined,
    }
  },
}

export { Timestamp, FieldValue }

// 기본 export는 앱 getter 함수
export default getAdminApp
