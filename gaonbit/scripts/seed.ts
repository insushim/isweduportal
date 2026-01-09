import * as admin from 'firebase-admin'
import bcrypt from 'bcryptjs'

// Firebase Admin 초기화
const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
  : {
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  })
}

const db = admin.firestore()

// 컬렉션 참조
const collections = {
  users: db.collection('users'),
  columns: db.collection('columns'),
  posts: db.collection('posts'),
  comments: db.collection('comments'),
  resources: db.collection('resources'),
  classrooms: db.collection('classrooms'),
  students: db.collection('students'),
  payments: db.collection('payments'),
  pointLogs: db.collection('pointLogs'),
  aiUsageLogs: db.collection('aiUsageLogs'),
  notifications: db.collection('notifications'),
  reports: db.collection('reports'),
  banners: db.collection('banners'),
  boards: db.collection('boards'),
  badges: db.collection('badges'),
  userBadges: db.collection('userBadges'),
  bookmarks: db.collection('bookmarks'),
  likes: db.collection('likes'),
  systemSettings: db.collection('systemSettings'),
}

// 컬렉션 삭제 함수
async function deleteCollection(collectionRef: admin.firestore.CollectionReference) {
  const snapshot = await collectionRef.get()
  const batch = db.batch()
  snapshot.docs.forEach((doc) => batch.delete(doc.ref))
  if (snapshot.docs.length > 0) {
    await batch.commit()
  }
}

async function main() {
  console.log('🌱 Seeding Firestore database...')

  // Clean up existing data
  console.log('🧹 Cleaning existing data...')
  const collectionNames = [
    'aiUsageLogs', 'userBadges', 'badges', 'reports', 'notifications',
    'bookmarks', 'likes', 'pointLogs', 'payments', 'comments',
    'posts', 'boards', 'columns', 'students', 'classrooms',
    'resources', 'banners', 'systemSettings', 'users',
  ]

  for (const collectionName of collectionNames) {
    const collectionRef = db.collection(collectionName)
    await deleteCollection(collectionRef)
    console.log(`   Deleted ${collectionName}`)
  }

  // Create admin user
  console.log('👤 Creating users...')
  const hashedPassword = await bcrypt.hash('admin123!', 12)
  const now = admin.firestore.Timestamp.now()

  const adminId = db.collection('users').doc().id
  await collections.users.doc(adminId).set({
    email: 'admin@gaonbit.com',
    password: hashedPassword,
    name: '관리자',
    nickname: '가온빛관리자',
    image: null,
    role: 'ADMIN',
    points: 100000,
    subscriptionTier: 'PREMIUM',
    subscriptionStart: now,
    subscriptionEnd: null,
    school: '가온빛 본부',
    grade: '전체',
    subject: null,
    region: '전국',
    career: null,
    introduction: '가온빛 관리자 계정입니다.',
    createdAt: now,
    updatedAt: now,
  })

  // Create sample teachers
  const teacherData = [
    {
      email: 'kim@school.edu',
      name: '김선생',
      nickname: '열정쌤',
      points: 5000,
      subscriptionTier: 'PREMIUM',
      school: '서울초등학교',
      grade: '4학년',
      career: 10,
      introduction: '아이들과 함께 성장하는 10년차 교사입니다.',
    },
    {
      email: 'lee@school.edu',
      name: '이교사',
      nickname: '수학왕',
      points: 3000,
      subscriptionTier: 'FREE',
      school: '부산초등학교',
      grade: '3학년',
      career: 5,
      introduction: '수학을 쉽고 재미있게 가르치고 싶습니다.',
    },
    {
      email: 'park@school.edu',
      name: '박선생',
      nickname: '국어사랑',
      points: 8000,
      subscriptionTier: 'PREMIUM',
      school: '대구초등학교',
      grade: '5학년',
      career: 15,
      introduction: '독서교육 전문 교사입니다.',
    },
    {
      email: 'choi@school.edu',
      name: '최교사',
      nickname: '과학탐험가',
      points: 2000,
      subscriptionTier: 'FREE',
      school: '인천초등학교',
      grade: '6학년',
      career: 3,
      introduction: '실험과 탐구를 좋아하는 신규 교사입니다.',
    },
    {
      email: 'jung@school.edu',
      name: '정선생',
      nickname: '영어친구',
      points: 6000,
      subscriptionTier: 'PREMIUM',
      school: '광주초등학교',
      grade: '2학년',
      career: 8,
      introduction: '영어를 놀이처럼 가르칩니다.',
    },
  ]

  const teacherIds: string[] = []
  for (const teacher of teacherData) {
    const teacherId = db.collection('users').doc().id
    teacherIds.push(teacherId)
    await collections.users.doc(teacherId).set({
      ...teacher,
      password: hashedPassword,
      image: null,
      role: 'USER',
      subscriptionStart: teacher.subscriptionTier === 'PREMIUM' ? now : null,
      subscriptionEnd: null,
      subject: null,
      region: null,
      createdAt: now,
      updatedAt: now,
    })
  }

  // Create boards
  console.log('📋 Creating boards...')
  const boardData = [
    { name: '자유게시판', slug: 'free', description: '자유로운 이야기를 나눠보세요', icon: '💬', order: 1 },
    { name: '질문/답변', slug: 'question', description: '교육 관련 질문과 답변', icon: '❓', order: 2 },
    { name: '수업 나눔', slug: 'share', description: '수업 노하우를 공유해요', icon: '📚', order: 3 },
    { name: '꿀팁 공유', slug: 'tips', description: '업무 팁을 공유해요', icon: '💡', order: 4 },
    { name: '신규교사', slug: 'newbie', description: '새내기 선생님들의 공간', icon: '🌱', order: 5 },
  ]

  const boardIds: string[] = []
  for (const board of boardData) {
    const boardId = db.collection('boards').doc().id
    boardIds.push(boardId)
    await collections.boards.doc(boardId).set({
      ...board,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    })
  }

  // Create AI columns
  console.log('📰 Creating AI columns...')
  const columnTitles = [
    { title: 'AI와 함께하는 수학 교육의 미래', subtitle: '인공지능이 바꾸는 수학 수업의 모습', category: 'AI_EDUCATION' },
    { title: '디지털 리터러시 교육의 중요성', subtitle: '미래 세대를 위한 필수 역량', category: 'AI_EDUCATION' },
    { title: '게이미피케이션을 활용한 학습 동기 부여', subtitle: '게임 요소로 수업을 즐겁게', category: 'TEACHING_METHOD' },
    { title: '프로젝트 기반 학습(PBL)의 효과적인 적용', subtitle: '실제 문제 해결 능력 키우기', category: 'TEACHING_METHOD' },
    { title: '긍정적 학급 분위기 만들기', subtitle: '학생들이 행복한 교실 환경 조성', category: 'CLASS_MANAGEMENT' },
    { title: '효과적인 학급 규칙 세우기', subtitle: '민주적인 학급 운영의 첫걸음', category: 'CLASS_MANAGEMENT' },
    { title: '학습 부진아 지도의 새로운 접근법', subtitle: '모든 학생의 성장을 위한 맞춤 지도', category: 'STUDENT_GUIDANCE' },
    { title: '학생 상담의 기본 원칙과 기술', subtitle: '마음을 여는 대화의 기술', category: 'STUDENT_GUIDANCE' },
    { title: '2024 교육과정 개정의 핵심 포인트', subtitle: '달라지는 교육과정 완벽 정리', category: 'EDUCATION_POLICY' },
    { title: '학교 현장에서 활용하는 AI 도구 10선', subtitle: '수업을 풍성하게 만드는 테크놀로지', category: 'TECH_TOOLS' },
    { title: 'ChatGPT를 교육에 활용하는 방법', subtitle: '생성형 AI의 교육적 활용', category: 'AI_EDUCATION' },
    { title: '하브루타 토론 수업의 실제', subtitle: '질문하고 토론하는 유대인 교육법', category: 'TEACHING_METHOD' },
    { title: '초등학생 코딩 교육의 시작', subtitle: '컴퓨팅 사고력 기르기', category: 'TECH_TOOLS' },
    { title: '다문화 학생 지도 가이드', subtitle: '다양성을 존중하는 교실 만들기', category: 'STUDENT_GUIDANCE' },
    { title: '효과적인 학부모 상담 전략', subtitle: '교사와 학부모의 협력적 관계 구축', category: 'CLASS_MANAGEMENT' },
  ]

  const columnIds: string[] = []
  for (let i = 0; i < columnTitles.length; i++) {
    const col = columnTitles[i]
    const columnId = db.collection('columns').doc().id
    columnIds.push(columnId)

    const publishedAt = admin.firestore.Timestamp.fromDate(
      new Date(Date.now() - (i * 24 * 60 * 60 * 1000))
    )

    await collections.columns.doc(columnId).set({
      title: col.title,
      subtitle: col.subtitle,
      content: `<h2>서론</h2>
<p>${col.title}에 대해 알아보겠습니다. 현대 교육에서 이 주제는 매우 중요한 의미를 가지고 있습니다.</p>

<h2>본론</h2>
<p>첫째, 교육 현장에서의 적용 방안에 대해 살펴보겠습니다. 교사들은 다양한 방법을 통해 이를 실천할 수 있습니다.</p>
<p>둘째, 학생들에게 미치는 긍정적인 영향을 분석해 보겠습니다. 연구에 따르면 이러한 접근법은 학습 효과를 크게 향상시킵니다.</p>
<p>셋째, 실제 사례를 통해 효과를 검증해 보겠습니다. 여러 학교에서 성공적인 결과를 보고하고 있습니다.</p>

<h2>결론</h2>
<p>${col.title}은(는) 앞으로 교육 발전에 핵심적인 역할을 할 것입니다. 선생님들의 적극적인 관심과 참여가 필요합니다.</p>`,
      excerpt: `${col.title}에 대한 심층 분석과 교육 현장 적용 방안을 살펴봅니다.`,
      coverImage: null,
      category: col.category,
      tags: ['AI교육', '교수법', '미래교육'],
      authorId: adminId,
      isAIGenerated: true,
      aiPrompt: null,
      viewCount: Math.floor(Math.random() * 2000) + 100,
      likeCount: Math.floor(Math.random() * 100) + 10,
      bookmarkCount: Math.floor(Math.random() * 50) + 5,
      isPublished: true,
      publishedAt,
      createdAt: publishedAt,
      updatedAt: now,
    })
  }

  // Create posts
  console.log('📝 Creating posts...')
  const postTitles = [
    { title: '3월 첫 주 학급 운영 팁 공유합니다', board: 0, author: 0 },
    { title: '새 학기 학부모 상담 어떻게 준비하세요?', board: 1, author: 1 },
    { title: '수학 교구 추천해주세요 (4학년)', board: 1, author: 2 },
    { title: '오늘 있었던 웃긴 일 ㅋㅋㅋ', board: 0, author: 3 },
    { title: '신규교사 1년차 생존기', board: 4, author: 4 },
    { title: '교실 환경 꾸미기 아이디어 공유', board: 3, author: 0 },
    { title: '국어 독서록 양식 공유합니다', board: 2, author: 1 },
    { title: '학급 회의 진행 방법 조언 부탁드려요', board: 1, author: 2 },
    { title: '과학 실험 수업 노하우', board: 2, author: 3 },
    { title: '체육 시간 실내 활동 추천', board: 3, author: 4 },
    { title: '첫 출근 후기...긴장됩니다', board: 4, author: 4 },
    { title: '원격 수업 도구 뭐 쓰세요?', board: 1, author: 0 },
    { title: '학생 생활지도 어려운 점', board: 1, author: 1 },
    { title: '수업 PPT 만드는 팁', board: 3, author: 2 },
    { title: '교사 연수 추천해주세요', board: 1, author: 3 },
  ]

  const postIds: string[] = []
  for (let i = 0; i < postTitles.length; i++) {
    const post = postTitles[i]
    const postId = db.collection('posts').doc().id
    postIds.push(postId)

    await collections.posts.doc(postId).set({
      title: post.title,
      content: `<p>${post.title}에 대해 이야기해봅니다.</p>
<p>선생님들의 경험과 노하우를 나눠주세요!</p>
<p>댓글로 의견 부탁드립니다 :)</p>`,
      boardId: boardIds[post.board],
      authorId: teacherIds[post.author],
      viewCount: Math.floor(Math.random() * 1000) + 50,
      likeCount: Math.floor(Math.random() * 50) + 5,
      commentCount: Math.floor(Math.random() * 20) + 2,
      isPinned: i === 0,
      isNotice: false,
      createdAt: now,
      updatedAt: now,
    })
  }

  // Create comments
  console.log('💬 Creating comments...')
  for (const postId of postIds.slice(0, 5)) {
    for (const teacherId of teacherIds.slice(0, 3)) {
      const commentId = db.collection('comments').doc().id
      await collections.comments.doc(commentId).set({
        content: '정말 좋은 글이네요! 많은 도움이 됩니다.',
        postId,
        authorId: teacherId,
        parentId: null,
        likeCount: Math.floor(Math.random() * 10),
        createdAt: now,
        updatedAt: now,
      })
    }
  }

  // Create resources
  console.log('📁 Creating resources...')
  const resourceData = [
    { title: '4학년 수학 - 분수의 덧셈과 뺄셈 학습지', subject: '수학', grade: '4학년', type: 'WORKSHEET' },
    { title: '과학 실험 - 자석의 성질 PPT', subject: '과학', grade: '3학년', type: 'PRESENTATION' },
    { title: '국어 독서록 양식 (1~6학년)', subject: '국어', grade: '전체', type: 'DOCUMENT' },
    { title: '사회 - 우리 지역의 역사 수업 계획안', subject: '사회', grade: '4학년', type: 'DOCUMENT' },
    { title: '음악 - 리코더 연주 기초 악보집', subject: '음악', grade: '3학년', type: 'DOCUMENT' },
    { title: '체육 - 축구 기초 동작 지도안', subject: '체육', grade: '5학년', type: 'DOCUMENT' },
    { title: '영어 - 알파벳 카드 게임', subject: '영어', grade: '3학년', type: 'DOCUMENT' },
    { title: '미술 - 색채 혼합 활동지', subject: '미술', grade: '4학년', type: 'WORKSHEET' },
    { title: '수학 - 곱셈 구구단 플래시카드', subject: '수학', grade: '2학년', type: 'DOCUMENT' },
    { title: '과학 - 태양계 행성 PPT', subject: '과학', grade: '5학년', type: 'PRESENTATION' },
  ]

  const resourceIds: string[] = []
  for (let i = 0; i < resourceData.length; i++) {
    const resource = resourceData[i]
    const resourceId = db.collection('resources').doc().id
    resourceIds.push(resourceId)

    await collections.resources.doc(resourceId).set({
      title: resource.title,
      description: `${resource.title}입니다. 수업에 유용하게 활용해보세요!`,
      type: resource.type,
      category: 'worksheet',
      grade: resource.grade,
      subject: resource.subject,
      authorId: teacherIds[i % teacherIds.length],
      fileUrl: null,
      thumbnailUrl: null,
      price: i % 3 === 0 ? 0 : (i + 1) * 500,
      isFree: i % 3 === 0,
      viewCount: Math.floor(Math.random() * 500) + 100,
      downloadCount: Math.floor(Math.random() * 200) + 50,
      likeCount: Math.floor(Math.random() * 50) + 10,
      rating: 4 + Math.random(),
      ratingCount: Math.floor(Math.random() * 20) + 5,
      isApproved: true,
      approvedAt: now,
      tags: [resource.subject, resource.grade, '수업자료'],
      createdAt: now,
      updatedAt: now,
    })
  }

  // Create classrooms
  console.log('🏫 Creating classrooms...')
  const classroomId = db.collection('classrooms').doc().id
  await collections.classrooms.doc(classroomId).set({
    name: '4학년 1반',
    grade: '4학년',
    classNumber: '1반',
    year: 2024,
    teacherId: teacherIds[0],
    studentCount: 25,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  })

  // Create students
  console.log('👨‍🎓 Creating students...')
  const studentNames = [
    '김민준', '이서연', '박지호', '최수아', '정예준',
    '강지아', '조현우', '윤서윤', '장도윤', '임하윤',
    '한지민', '오민서', '서주원', '신예은', '권도현',
    '홍서현', '문지우', '손유진', '배준서', '안소율',
    '유시우', '황지유', '전하준', '나윤아', '양시온',
  ]

  const studentIds: string[] = []
  for (let i = 0; i < studentNames.length; i++) {
    const studentId = db.collection('students').doc().id
    studentIds.push(studentId)

    await collections.students.doc(studentId).set({
      classroomId,
      studentNumber: i + 1,
      name: studentNames[i],
      gender: i % 2 === 0 ? 'MALE' : 'FEMALE',
      birthDate: null,
      parentContact: `010-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`,
      notes: null,
      createdAt: now,
      updatedAt: now,
    })
  }

  // Create badges
  console.log('🏆 Creating badges...')
  const badgeData = [
    { name: '첫 발걸음', description: '가온빛에 가입하신 것을 환영합니다!', icon: '🎉', condition: 'signup' },
    { name: '열정 교사', description: '게시글 10개 이상 작성', icon: '🔥', condition: 'posts_10' },
    { name: '나눔 천사', description: '자료 5개 이상 공유', icon: '👼', condition: 'resources_5' },
    { name: 'AI 선구자', description: 'AI 기능 100회 이상 사용', icon: '🤖', condition: 'ai_usage_100' },
    { name: '인기 스타', description: '좋아요 100개 이상 받기', icon: '⭐', condition: 'likes_100' },
  ]

  for (const badge of badgeData) {
    const badgeId = db.collection('badges').doc().id
    await collections.badges.doc(badgeId).set({
      ...badge,
      createdAt: now,
    })
  }

  // Create banners
  console.log('🎨 Creating banners...')
  const bannerData = [
    { title: '가온빛 프리미엄 출시!', imageUrl: '/images/banners/premium.jpg', linkUrl: '/pricing', position: 'HOME', order: 1 },
    { title: 'AI 수업 도우미 베타 오픈', imageUrl: '/images/banners/ai-beta.jpg', linkUrl: '/ai/lesson', position: 'HOME', order: 2 },
    { title: '신규 가입 이벤트', imageUrl: '/images/banners/event.jpg', linkUrl: '/event', position: 'HOME', order: 3 },
  ]

  for (const banner of bannerData) {
    const bannerId = db.collection('banners').doc().id
    await collections.banners.doc(bannerId).set({
      ...banner,
      isActive: true,
      startDate: null,
      endDate: null,
      createdAt: now,
      updatedAt: now,
    })
  }

  // Create system settings
  console.log('⚙️ Creating system settings...')
  const settingsData = [
    { key: 'site_name', value: '가온빛', description: '사이트 이름' },
    { key: 'signup_bonus_points', value: '1000', description: '회원가입 보너스 포인트' },
    { key: 'daily_ai_limit_free', value: '10', description: '무료 회원 일일 AI 사용 제한' },
    { key: 'daily_ai_limit_premium', value: 'unlimited', description: '프리미엄 회원 일일 AI 사용 제한' },
    { key: 'column_auto_generate', value: 'true', description: 'AI 칼럼 자동 생성 여부' },
  ]

  for (const setting of settingsData) {
    await collections.systemSettings.doc(setting.key).set({
      ...setting,
      createdAt: now,
      updatedAt: now,
    })
  }

  console.log('✅ Seeding completed!')
  console.log('')
  console.log('📊 Created:')
  console.log(`   - ${1 + teacherIds.length} users (1 admin + ${teacherIds.length} teachers)`)
  console.log(`   - ${boardIds.length} boards`)
  console.log(`   - ${columnIds.length} AI columns`)
  console.log(`   - ${postIds.length} posts`)
  console.log(`   - ${resourceIds.length} resources`)
  console.log(`   - 1 classroom with ${studentIds.length} students`)
  console.log('')
  console.log('🔑 Test accounts:')
  console.log('   Admin: admin@gaonbit.com / admin123!')
  console.log('   User:  kim@school.edu / admin123!')
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
