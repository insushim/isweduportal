import { GoogleGenerativeAI, GenerativeModel, GenerationConfig } from '@google/generative-ai'

// Gemini API 초기화
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

// 모델 설정
const defaultConfig: GenerationConfig = {
  temperature: 0.7,
  topP: 0.95,
  topK: 40,
  maxOutputTokens: 8192,
}

// 모델 인스턴스 가져오기
export const getModel = (modelName: string = 'gemini-1.5-flash'): GenerativeModel => {
  return genAI.getGenerativeModel({ model: modelName })
}

// AI 기능별 프롬프트 템플릿
export const prompts = {
  // 수업계획안 생성
  lessonPlan: (params: {
    subject: string
    grade: string
    topic: string
    duration: string
    objectives?: string
  }) => `당신은 대한민국 초등학교 교사를 위한 AI 교육 어시스턴트입니다.
다음 조건에 맞는 상세한 수업계획안을 작성해주세요.

[조건]
- 과목: ${params.subject}
- 학년: ${params.grade}
- 주제: ${params.topic}
- 수업 시간: ${params.duration}
${params.objectives ? `- 학습 목표: ${params.objectives}` : ''}

[수업계획안 형식]
1. 수업 개요
   - 과목/학년/차시
   - 단원명
   - 학습 주제
   - 학습 목표

2. 수업 준비물
   - 교사 준비물
   - 학생 준비물

3. 수업 단계 (도입-전개-정리)
   각 단계별로:
   - 시간 배분
   - 교수-학습 활동
   - 교사 발문
   - 예상 학생 반응
   - 유의점

4. 평가 계획
   - 평가 기준
   - 평가 방법

5. 참고 자료 및 추가 활동

한국어로 자연스럽고 실제 교실에서 바로 활용할 수 있도록 구체적으로 작성해주세요.`,

  // 가정통신문 생성
  newsletter: (params: {
    title: string
    content: string
    date?: string
    school?: string
  }) => `당신은 대한민국 초등학교 교사를 위한 AI 교육 어시스턴트입니다.
다음 내용으로 가정통신문을 작성해주세요.

[내용]
- 제목: ${params.title}
- 주요 내용: ${params.content}
${params.date ? `- 날짜: ${params.date}` : ''}
${params.school ? `- 학교: ${params.school}` : ''}

[가정통신문 형식]
1. 인사말 (계절, 학부모님 안부)
2. 본문 내용 (안내 사항을 명확하고 친절하게)
3. 주의사항 또는 협조사항
4. 마무리 인사
5. 날짜, 학교명, 담임교사

공식적이면서도 따뜻한 톤으로 작성해주세요.
필요한 경우 양식을 포함해주세요. (회신란, 동의란 등)`,

  // 학생 소견문 생성
  studentComment: (params: {
    studentName: string
    grade: string
    characteristics: string
    academicPerformance?: string
    socialSkills?: string
    improvements?: string
  }) => `당신은 대한민국 초등학교 담임교사입니다.
다음 학생에 대한 생활기록부 종합의견을 작성해주세요.

[학생 정보]
- 이름: ${params.studentName}
- 학년: ${params.grade}
- 특징: ${params.characteristics}
${params.academicPerformance ? `- 학업: ${params.academicPerformance}` : ''}
${params.socialSkills ? `- 교우관계: ${params.socialSkills}` : ''}
${params.improvements ? `- 발전점: ${params.improvements}` : ''}

[작성 지침]
1. 학생의 장점과 성장을 중심으로 서술
2. 구체적인 사례나 행동을 포함
3. 학업, 생활, 교우관계 등 다양한 측면 포함
4. 긍정적이고 격려하는 톤 유지
5. 200-300자 내외로 작성

자연스러운 문장으로 작성해주세요.`,

  // 평가 문항 생성
  quizGeneration: (params: {
    subject: string
    grade: string
    topic: string
    questionCount: number
    difficulty: 'easy' | 'medium' | 'hard'
    questionTypes?: string[]
  }) => `당신은 대한민국 초등학교 교사를 위한 AI 교육 어시스턴트입니다.
다음 조건에 맞는 평가 문항을 생성해주세요.

[조건]
- 과목: ${params.subject}
- 학년: ${params.grade}
- 단원/주제: ${params.topic}
- 문항 수: ${params.questionCount}문항
- 난이도: ${params.difficulty === 'easy' ? '기초' : params.difficulty === 'medium' ? '보통' : '심화'}
${params.questionTypes ? `- 문항 유형: ${params.questionTypes.join(', ')}` : '- 문항 유형: 선다형, 단답형, 서술형 혼합'}

[출력 형식]
각 문항별로:
- 문항 번호와 유형
- 문제
- 보기 (선다형의 경우)
- 정답
- 해설
- 평가 요소

교육과정에 맞는 적절한 난이도와 내용으로 작성해주세요.`,

  // 상담 챗봇
  counseling: (params: {
    question: string
    context?: string
  }) => `당신은 대한민국 초등학교 교사를 위한 AI 교육 상담사입니다.
교사의 질문에 전문적이고 실용적인 답변을 제공해주세요.

${params.context ? `[상황 정보]\n${params.context}\n` : ''}
[질문]
${params.question}

[답변 지침]
1. 교육학적 근거와 실제 경험을 바탕으로 답변
2. 구체적이고 실행 가능한 조언 제공
3. 필요한 경우 단계별 가이드 제공
4. 관련 자료나 추가 정보 안내
5. 공감하면서도 전문적인 톤 유지

한국 초등교육 현장에 맞는 실질적인 조언을 해주세요.`,

  // 수업 자료 생성
  material: (params: {
    type: string
    subject: string
    grade: string
    topic: string
    requirements?: string
  }) => `당신은 대한민국 초등학교 교사를 위한 AI 교육 어시스턴트입니다.
다음 조건에 맞는 수업 자료를 생성해주세요.

[조건]
- 자료 유형: ${params.type}
- 과목: ${params.subject}
- 학년: ${params.grade}
- 주제: ${params.topic}
${params.requirements ? `- 추가 요구사항: ${params.requirements}` : ''}

실제 교실에서 바로 활용할 수 있는 형태로 작성해주세요.
학생의 흥미를 유발하고 학습 효과를 높일 수 있도록 구성해주세요.`,
}

// AI 기능 실행 함수
export async function generateContent(
  prompt: string,
  options?: {
    model?: string
    config?: Partial<GenerationConfig>
  }
): Promise<{
  text: string
  inputTokens: number
  outputTokens: number
  totalTokens: number
}> {
  const model = getModel(options?.model)
  const config = { ...defaultConfig, ...options?.config }

  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: config,
  })

  const response = result.response
  const text = response.text()

  // 토큰 사용량 추정 (Gemini API는 직접 토큰 수를 반환하지 않으므로 추정)
  const inputTokens = Math.ceil(prompt.length / 4)
  const outputTokens = Math.ceil(text.length / 4)

  return {
    text,
    inputTokens,
    outputTokens,
    totalTokens: inputTokens + outputTokens,
  }
}

// 수업계획안 생성
export async function generateLessonPlan(params: Parameters<typeof prompts.lessonPlan>[0]) {
  const prompt = prompts.lessonPlan(params)
  return generateContent(prompt, { model: 'gemini-1.5-pro' })
}

// 가정통신문 생성
export async function generateNewsletter(params: Parameters<typeof prompts.newsletter>[0]) {
  const prompt = prompts.newsletter(params)
  return generateContent(prompt)
}

// 학생 소견문 생성
export async function generateStudentComment(params: Parameters<typeof prompts.studentComment>[0]) {
  const prompt = prompts.studentComment(params)
  return generateContent(prompt)
}

// 평가 문항 생성
export async function generateQuiz(params: Parameters<typeof prompts.quizGeneration>[0]) {
  const prompt = prompts.quizGeneration(params)
  return generateContent(prompt, { model: 'gemini-1.5-pro' })
}

// 상담 챗봇
export async function getCounselingResponse(params: Parameters<typeof prompts.counseling>[0]) {
  const prompt = prompts.counseling(params)
  return generateContent(prompt)
}

// 수업 자료 생성
export async function generateMaterial(params: Parameters<typeof prompts.material>[0]) {
  const prompt = prompts.material(params)
  return generateContent(prompt)
}

// 스트리밍 응답 (채팅용)
export async function* streamContent(
  prompt: string,
  options?: {
    model?: string
    config?: Partial<GenerationConfig>
  }
): AsyncGenerator<string> {
  const model = getModel(options?.model)
  const config = { ...defaultConfig, ...options?.config }

  const result = await model.generateContentStream({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: config,
  })

  for await (const chunk of result.stream) {
    const text = chunk.text()
    if (text) {
      yield text
    }
  }
}

export default genAI
