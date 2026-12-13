'use server'

import { revalidatePath } from 'next/cache'
import { createSupabaseAdminClient, getAuthenticatedActor } from '@/app/actions/server-auth'
import { ADMIN_ROLES, hasAnyRole } from '@/lib/rbac'

export interface PromotionEmployeeOption {
  id: string
  full_name: string
  grade: string | null
}

export interface PromotionRecord {
  id: string
  employee_id: string
  old_grade: string | null
  new_grade: string
  promotion_date: string
  notes: string | null
  employees: { full_name: string } | { full_name: string }[] | null
}

export interface CreatePromotionInput {
  employee_id: string
  old_grade?: string
  new_grade: string
  promotion_date: string
  notes?: string
}

export async function getPromotionsData(): Promise<
  | { success: true; employees: PromotionEmployeeOption[]; promotions: PromotionRecord[] }
  | { error: string }
> {
  const actorResult = await getAuthenticatedActor()
  if ('error' in actorResult) {
    return { error: actorResult.error }
  }

  const adminResult = createSupabaseAdminClient()
  if ('error' in adminResult) {
    return { error: adminResult.error }
  }

  const [{ data: emps, error: empError }, { data: proms, error: promError }] = await Promise.all([
    adminResult.client
      .from('employees')
      .select('id, full_name, grade')
      .order('full_name', { ascending: true }),
    adminResult.client
      .from('promotions')
      .select('id, employee_id, old_grade, new_grade, promotion_date, notes, employees(full_name)')
      .order('promotion_date', { ascending: false }),
  ])

  if (empError) {
    return { error: `تعذر جلب بيانات الموظفين: ${empError.message}` }
  }
  if (promError) {
    return { error: `تعذر جلب سجل الترقيات: ${promError.message}` }
  }

  return {
    success: true,
    employees: (emps ?? []) as PromotionEmployeeOption[],
    promotions: (proms ?? []) as PromotionRecord[],
  }
}

export async function createPromotion(
  input: CreatePromotionInput,
): Promise<{ success: true } | { error: string }> {
  const actorResult = await getAuthenticatedActor()
  if ('error' in actorResult) {
    return { error: actorResult.error }
  }

  if (!hasAnyRole(actorResult.actor.role, ADMIN_ROLES)) {
    return { error: 'ليس لديك صلاحية تسجيل الترقيات أو تعديل الدرجات الوظيفية.' }
  }

  const employeeId = input.employee_id?.trim() ?? ''
  const newGrade = input.new_grade?.trim() ?? ''
  const oldGrade = input.old_grade?.trim() ? input.old_grade.trim() : null
  const promotionDate = input.promotion_date?.trim() ?? ''
  const notes = input.notes?.trim() ? input.notes.trim().slice(0, 1000) : null

  if (!employeeId || !newGrade || !promotionDate) {
    return { error: 'يرجى تحديد الموظف والدرجة الجديدة وتاريخ الترقية.' }
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(promotionDate)) {
    return { error: 'صيغة تاريخ الترقية غير صالحة.' }
  }

  const adminResult = createSupabaseAdminClient()
  if ('error' in adminResult) {
    return { error: adminResult.error }
  }

  const { data: targetEmployee, error: lookupError } = await adminResult.client
    .from('employees')
    .select('id, full_name, grade')
    .eq('id', employeeId)
    .maybeSingle()

  if (lookupError) {
    return { error: `تعذر التحقق من بيانات الموظف: ${lookupError.message}` }
  }
  if (!targetEmployee) {
    return { error: 'الموظف المحدد غير موجود.' }
  }

  const effectiveOldGrade = oldGrade ?? targetEmployee.grade ?? null

  const { data: insertedPromotion, error: insertError } = await adminResult.client
    .from('promotions')
    .insert([
      {
        employee_id: employeeId,
        old_grade: effectiveOldGrade,
        new_grade: newGrade,
        promotion_date: promotionDate,
        notes,
      },
    ])
    .select('id')
    .single()

  if (insertError) {
    return { error: `تعذر تسجيل الترقية: ${insertError.message}` }
  }

  const { error: updateEmpError } = await adminResult.client
    .from('employees')
    .update({
      grade: newGrade,
      last_promotion_date: promotionDate,
    })
    .eq('id', employeeId)

  if (updateEmpError) {
    if (insertedPromotion?.id) {
      await adminResult.client.from('promotions').delete().eq('id', insertedPromotion.id)
    }
    return { error: `تعذر تحديث درجة الموظف وتم التراجع عن تسجيل الترقية: ${updateEmpError.message}` }
  }

  await adminResult.client.from('audit_logs').insert({
    actor_id: actorResult.actor.id,
    actor_name: actorResult.actor.fullName,
    actor_email: actorResult.actor.email,
    action: 'update',
    details: `تسجيل ترقية للموظف "${targetEmployee.full_name}" من الدرجة (${effectiveOldGrade ?? 'غير محددة'}) إلى (${newGrade}) بتاريخ ${promotionDate}${notes ? ` - ملاحظات: ${notes}` : ''}`.slice(0, 1000),
  })

  revalidatePath('/dashboard/employees/promotions')
  revalidatePath('/dashboard/employees')
  return { success: true }
}
