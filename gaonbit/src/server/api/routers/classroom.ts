import { z } from 'zod'
import {
  createTRPCRouter,
  protectedProcedure,
} from '../trpc'

const genderSchema = z.enum(['MALE', 'FEMALE', 'OTHER'])

export const classroomRouter = createTRPCRouter({
  // Classrooms
  getMyClassrooms: protectedProcedure.query(async ({ ctx }) => {
    const snapshot = await ctx.collections.classrooms
      .where('teacherId', '==', ctx.session.user.id)
      .orderBy('year', 'desc')
      .orderBy('grade', 'asc')
      .get()

    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate(),
      updatedAt: doc.data().updatedAt?.toDate(),
    }))
  }),

  getClassroomById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const doc = await ctx.collections.classrooms.doc(input.id).get()

      if (!doc.exists) {
        throw new Error('학급을 찾을 수 없습니다.')
      }

      const data = doc.data()!
      if (data.teacherId !== ctx.session.user.id) {
        throw new Error('접근 권한이 없습니다.')
      }

      // 학생 목록 조회
      const studentsSnapshot = await ctx.collections.students
        .where('classroomId', '==', input.id)
        .orderBy('studentNumber', 'asc')
        .get()

      const students = studentsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        birthDate: doc.data().birthDate?.toDate() || null,
        createdAt: doc.data().createdAt?.toDate(),
      }))

      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate(),
        updatedAt: data.updatedAt?.toDate(),
        students,
      }
    }),

  createClassroom: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1, '학급명을 입력해주세요.'),
        grade: z.string().min(1, '학년을 입력해주세요.'),
        classNumber: z.string().min(1, '반을 입력해주세요.'),
        year: z.number().min(2020).max(2100),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const classroomId = ctx.db.collection('classrooms').doc().id
      const now = ctx.utils.now()

      const classroomData = {
        ...input,
        teacherId: ctx.session.user.id,
        studentCount: 0,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      }

      await ctx.collections.classrooms.doc(classroomId).set(classroomData)

      return { id: classroomId, ...classroomData }
    }),

  updateClassroom: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().min(1).optional(),
        grade: z.string().optional(),
        classNumber: z.string().optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input

      const doc = await ctx.collections.classrooms.doc(id).get()
      if (!doc.exists || doc.data()?.teacherId !== ctx.session.user.id) {
        throw new Error('학급을 찾을 수 없습니다.')
      }

      await ctx.collections.classrooms.doc(id).update({
        ...data,
        updatedAt: ctx.utils.now(),
      })

      const updatedDoc = await ctx.collections.classrooms.doc(id).get()
      return { id: updatedDoc.id, ...updatedDoc.data() }
    }),

  deleteClassroom: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const doc = await ctx.collections.classrooms.doc(input.id).get()
      if (!doc.exists || doc.data()?.teacherId !== ctx.session.user.id) {
        throw new Error('학급을 찾을 수 없습니다.')
      }

      // 학생들도 삭제
      const studentsSnapshot = await ctx.collections.students
        .where('classroomId', '==', input.id)
        .get()

      const batch = ctx.utils.batch()
      studentsSnapshot.docs.forEach(doc => batch.delete(doc.ref))
      batch.delete(ctx.collections.classrooms.doc(input.id))
      await batch.commit()

      return { success: true }
    }),

  // Students
  addStudent: protectedProcedure
    .input(
      z.object({
        classroomId: z.string(),
        studentNumber: z.number().min(1),
        name: z.string().min(1, '이름을 입력해주세요.'),
        gender: genderSchema.optional(),
        birthDate: z.date().optional(),
        parentContact: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const classroom = await ctx.collections.classrooms.doc(input.classroomId).get()
      if (!classroom.exists || classroom.data()?.teacherId !== ctx.session.user.id) {
        throw new Error('학급을 찾을 수 없습니다.')
      }

      const studentId = ctx.db.collection('students').doc().id
      const now = ctx.utils.now()

      const studentData = {
        classroomId: input.classroomId,
        studentNumber: input.studentNumber,
        name: input.name,
        gender: input.gender || null,
        birthDate: input.birthDate ? ctx.utils.timestamp(input.birthDate) : null,
        parentContact: input.parentContact || null,
        notes: input.notes || null,
        createdAt: now,
        updatedAt: now,
      }

      await ctx.collections.students.doc(studentId).set(studentData)

      // 학생 수 증가
      await ctx.collections.classrooms.doc(input.classroomId).update({
        studentCount: ctx.utils.increment(1),
      })

      return { id: studentId, ...studentData }
    }),

  updateStudent: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        studentNumber: z.number().min(1).optional(),
        name: z.string().min(1).optional(),
        gender: genderSchema.optional(),
        birthDate: z.date().optional(),
        parentContact: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, birthDate, ...data } = input

      const studentDoc = await ctx.collections.students.doc(id).get()
      if (!studentDoc.exists) {
        throw new Error('학생을 찾을 수 없습니다.')
      }

      const studentData = studentDoc.data()!
      const classroomDoc = await ctx.collections.classrooms.doc(studentData.classroomId).get()
      if (!classroomDoc.exists || classroomDoc.data()?.teacherId !== ctx.session.user.id) {
        throw new Error('접근 권한이 없습니다.')
      }

      const updateData: Record<string, unknown> = {
        ...data,
        updatedAt: ctx.utils.now(),
      }
      if (birthDate !== undefined) {
        updateData.birthDate = birthDate ? ctx.utils.timestamp(birthDate) : null
      }

      await ctx.collections.students.doc(id).update(updateData)

      const updatedDoc = await ctx.collections.students.doc(id).get()
      return { id: updatedDoc.id, ...updatedDoc.data() }
    }),

  deleteStudent: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const studentDoc = await ctx.collections.students.doc(input.id).get()
      if (!studentDoc.exists) {
        throw new Error('학생을 찾을 수 없습니다.')
      }

      const studentData = studentDoc.data()!
      const classroomDoc = await ctx.collections.classrooms.doc(studentData.classroomId).get()
      if (!classroomDoc.exists || classroomDoc.data()?.teacherId !== ctx.session.user.id) {
        throw new Error('접근 권한이 없습니다.')
      }

      await ctx.collections.students.doc(input.id).delete()
      await ctx.collections.classrooms.doc(studentData.classroomId).update({
        studentCount: ctx.utils.increment(-1),
      })

      return { success: true }
    }),
})
