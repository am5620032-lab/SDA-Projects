'use server'

import { revalidatePath } from 'next/cache'
import { createSupabaseAdminClient, getAuthenticatedActor } from '@/app/actions/server-auth'
import { ADMIN_ROLES, hasAnyRole } from '@/lib/rbac'

export interface CustodyEmployeeOption {
  id: string
  full_name: string
}

export interface CustodyRecord {
  id: string
  employee_id: string
  asset_name: string
  description: string | null
  delivery_date: string
  return_date: string | null
  status: 'issued' | 'returned'
  employee_name: string
}

export interface CreateCustodyInput {
  employee_id: string
  asset_name: string
  description?: string
  delivery_date: string
}

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10)
}

export async function getCustodyData(): Promise<
  | { success: true; employees: CustodyEmployeeOption[]; records: CustodyRecord[] }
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

  const [{ data: employeeData, error: employeesError }, { data: custodyData, error: custodyError }] =
    await Promise.all([
      adminResult.client
        .from('employees')
        .select('id, full_name')
        .order('full_name', { ascending: true }),
      adminResult.client
        .from('custody')
        .select('id, employee_id, asset_name, description, delivery_date, return_date, status')
        .order('delivery_date', { ascending: false }),
    ])

  if (employeesError) {
    return { error: `تعذر جلب بيانات الموظفين: ${employeesError.message}` }
  }
  if (custodyError) {
    return { error: `تعذر جلب سجل العهد: ${custodyError.message}` }
  }

  const employeeList = (employeeData ?? []) as CustodyEmployeeOption[]
  const employeeNames = new Map(employeeList.map((employee) => [employee.id, employee.full_name]))

  const records: CustodyRecord[] = ((custodyData ?? []) as CustodyRecord[]).map((record) => {
    if (record.status !== 'issued' && record.status !== 'returned') {
      throw new Error(`حالة العهدة غير معروفة للسجل ${record.id}.`)
    }
    return {
      ...record,
      status: record.status,
      employee_name: employeeNames.get(record.employee_id) ?? 'موظف غير موجود',
    }
  })

  return {
    success: true,
    employees: employeeList,
    records,
  }
}

export async function createCustodyRecord(
  input: CreateCustodyInput,
): Promise<{ success: true } | { error: string }> {
  const actorResult = await getAuthenticatedActor()
  if ('error' in actorResult) {
    return { error: actorResult.error }
  }

  if (!hasAnyRole(actorResult.actor.role, ADMIN_ROLES)) {
    return { error: 'ليس لديك صلاحية تسجيل تسليم العهد.' }
  }

  const employeeId = input.employee_id?.trim() ?? ''
  const assetName = input.asset_name?.trim().slice(0, 150) ?? ''
  const description = input.description?.trim() ? input.description.trim().slice(0, 2000) : null
  const deliveryDate = input.delivery_date?.trim() ?? ''

  if (!employeeId || !assetName || !deliveryDate) {
    return { error: 'يرجى تحديد الموظف واسم العهدة وتاريخ التسليم.' }
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(deliveryDate)) {
    return { error: 'صيغة تاريخ التسليم غير صالحة.' }
  }

  const adminResult = createSupabaseAdminClient()
  if ('error' in adminResult) {
    return { error: adminResult.error }
  }

  const { data: employee, error: employeeError } = await adminResult.client
    .from('employees')
    .select('id, full_name')
    .eq('id', employeeId)
    .maybeSingle()

  if (employeeError) {
    return { error: `تعذر التحقق من بيانات الموظف: ${employeeError.message}` }
  }
  if (!employee) {
    return { error: 'الموظف المحدد غير موجود.' }
  }

  const { error: insertError } = await adminResult.client.from('custody').insert({
    employee_id: employeeId,
    asset_name: assetName,
    description,
    delivery_date: deliveryDate,
    return_date: null,
    status: 'issued',
  })

  if (insertError) {
    return { error: `تعذر تسجيل تسليم العهدة: ${insertError.message}` }
  }

  await adminResult.client.from('audit_logs').insert({
    actor_id: actorResult.actor.id,
    actor_name: actorResult.actor.fullName,
    actor_email: actorResult.actor.email,
    action: 'add',
    details: `تسليم عهدة "${assetName}" للموظف "${employee.full_name}" بتاريخ ${deliveryDate}`.slice(0, 1000),
  })

  revalidatePath('/dashboard/employees/custody')
  revalidatePath('/dashboard/employees')
  return { success: true }
}

export async function returnCustodyRecord(
  custodyId: string,
  returnDate?: string,
): Promise<{ success: true } | { error: string }> {
  const actorResult = await getAuthenticatedActor()
  if ('error' in actorResult) {
    return { error: actorResult.error }
  }

  if (!hasAnyRole(actorResult.actor.role, ADMIN_ROLES)) {
    return { error: 'ليس لديك صلاحية تسجيل إرجاع العهد.' }
  }

  const normalizedId = custodyId?.trim() ?? ''
  if (!normalizedId) {
    return { error: 'معرف العهدة غير صالح.' }
  }

  const effectiveReturnDate = returnDate?.trim() || getTodayIsoDate()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(effectiveReturnDate)) {
    return { error: 'صيغة تاريخ الإرجاع غير صالحة.' }
  }

  const adminResult = createSupabaseAdminClient()
  if ('error' in adminResult) {
    return { error: adminResult.error }
  }

  const { data: existing, error: lookupError } = await adminResult.client
    .from('custody')
    .select('id, employee_id, asset_name, status')
    .eq('id', normalizedId)
    .maybeSingle()

  if (lookupError) {
    return { error: `تعذر التحقق من العهدة: ${lookupError.message}` }
  }
  if (!existing) {
    return { error: 'العهدة المطلوبة غير موجودة.' }
  }
  if (existing.status !== 'issued') {
    return { error: 'تم تحديث هذه العهدة مسبقًا أو لم تعد حالتها «مسلمة».' }
  }

  const { data: updated, error: updateError } = await adminResult.client
    .from('custody')
    .update({ status: 'returned', return_date: effectiveReturnDate })
    .eq('id', normalizedId)
    .eq('status', 'issued')
    .select('id')

  if (updateError) {
    return { error: `تعذر تسجيل إرجاع العهدة: ${updateError.message}` }
  }
  if (!updated?.length) {
    return { error: 'تم تحديث هذه العهدة من مستخدم آخر أو لم تعد حالتها «مسلمة».' }
  }

  const { data: employee } = await adminResult.client
    .from('employees')
    .select('full_name')
    .eq('id', existing.employee_id)
    .maybeSingle()

  await adminResult.client.from('audit_logs').insert({
    actor_id: actorResult.actor.id,
    actor_name: actorResult.actor.fullName,
    actor_email: actorResult.actor.email,
    action: 'update',
    details: `إرجاع العهدة "${existing.asset_name}"${employee?.full_name ? ` الخاصة بالموظف "${employee.full_name}"` : ''} بتاريخ ${effectiveReturnDate}`.slice(0, 1000),
  })

  revalidatePath('/dashboard/employees/custody')
  revalidatePath('/dashboard/employees')
  return { success: true }
}
