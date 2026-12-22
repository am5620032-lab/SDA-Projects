'use server'

import { getHrEmployeeId } from '@/app/actions/hr-session'
import { createSupabaseAdminClient, getAuthenticatedActor, type AdminDatabase } from '@/app/actions/server-auth'
import { ADMIN_ROLES, hasAnyRole } from '@/lib/rbac'
import type { SupabaseClient } from '@supabase/supabase-js'

export interface AttendanceEmployee {
  id: string
  full_name: string
}

export interface AttendanceRecord {
  id: string
  employee_id: string
  attendance_date: string
  check_in: string
  check_out: string | null
  status: string | null
  late_minutes: number
  employees: { full_name: string } | null
}

type AttendanceResult<T> = { data: T } | { error: string }

function getTripoliDate() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Tripoli',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const part = (type: string) => parts.find((item) => item.type === type)?.value
  return `${part('year')}-${part('month')}-${part('day')}`
}

function getTripoliTime(date: Date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Tripoli',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? '00'
  return `${part('hour')}:${part('minute')}:${part('second')}`
}

function getLateMinutes(checkIn: Date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Tripoli',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(checkIn)
  const hour = Number(parts.find((part) => part.type === 'hour')?.value ?? 0)
  const minute = Number(parts.find((part) => part.type === 'minute')?.value ?? 0)
  return Math.max(0, hour * 60 + minute - 8 * 60)
}

type AttendanceContext = { employeeId: string; client: SupabaseClient<AdminDatabase> } | { error: string }

async function getContext(): Promise<AttendanceContext> {
  const employeeId = await getHrEmployeeId()
  if (!employeeId) return { error: 'سجّل الدخول إلى منظومة شؤون الموظفين أولاً.' }
  const adminResult = createSupabaseAdminClient()
  if ('error' in adminResult) return { error: adminResult.error }
  return { employeeId, client: adminResult.client }
}

export async function getAttendanceDashboardData(): Promise<AttendanceResult<{
  employee: AttendanceEmployee
  todayRecord: AttendanceRecord | null
  attendance: AttendanceRecord[]
  canViewAllAttendance: boolean
}>> {
  const context = await getContext()
  if ('error' in context) return context

  const { data: employee, error: employeeError } = await context.client.from('employees')
    .select('id, full_name')
    .eq('id', context.employeeId)
    .maybeSingle()
  if (employeeError) return { error: `تعذر جلب بيانات الموظف: ${employeeError.message}` }
  if (!employee) return { error: 'حساب منظومة الموظفين غير مرتبط بموظف.' }

  const actorResult = await getAuthenticatedActor()
  const canViewAllAttendance = !('error' in actorResult)
    && hasAnyRole(actorResult.actor.role, ADMIN_ROLES)
  const today = getTripoliDate()
  let attendanceQuery = context.client.from('attendance')
    .select('id, employee_id, attendance_date, check_in, check_out, status, late_minutes')
    .order('attendance_date', { ascending: false })
    .order('check_in', { ascending: false })
  if (!canViewAllAttendance) attendanceQuery = attendanceQuery.eq('employee_id', employee.id)
  const [todayResult, firstPage] = await Promise.all([
    context.client.from('attendance')
      .select('id, employee_id, attendance_date, check_in, check_out, status, late_minutes')
      .eq('employee_id', employee.id)
      .eq('attendance_date', today)
      .order('check_in', { ascending: false })
      .limit(1)
      .maybeSingle(),
    attendanceQuery.range(0, 999),
  ])
  if (todayResult.error) return { error: `تعذر جلب حضور اليوم: ${todayResult.error.message}` }
  if (firstPage.error) return { error: `تعذر جلب سجل الحضور: ${firstPage.error.message}` }

  const records = firstPage.data ?? []
  for (let from = 1000; records.length >= from; from += 1000) {
    let nextPageQuery = context.client.from('attendance')
      .select('id, employee_id, attendance_date, check_in, check_out, status, late_minutes')
      .order('attendance_date', { ascending: false })
      .order('check_in', { ascending: false })
    if (!canViewAllAttendance) nextPageQuery = nextPageQuery.eq('employee_id', employee.id)
    const { data, error } = await nextPageQuery.range(from, from + 999)
    if (error) return { error: `تعذر استكمال سجل الحضور: ${error.message}` }
    records.push(...(data ?? []))
    if (!data || data.length < 1000) break
  }

  const employeeIds = [...new Set(records.map((record) => record.employee_id))]
  const employeeNames = new Map<string, string>([[employee.id, employee.full_name]])
  for (let index = 0; index < employeeIds.length; index += 500) {
    const { data, error } = await context.client.from('employees')
      .select('id, full_name')
      .in('id', employeeIds.slice(index, index + 500))
    if (error) return { error: `تعذر جلب أسماء الموظفين للحضور: ${error.message}` }
    for (const row of data ?? []) employeeNames.set(row.id, row.full_name)
  }
  const toRecord = (record: (typeof records)[number]): AttendanceRecord => ({
    ...record,
    late_minutes: record.late_minutes ?? 0,
    employees: { full_name: employeeNames.get(record.employee_id) ?? 'غير محدد' },
  })

  return {
    data: {
      employee,
      todayRecord: todayResult.data ? toRecord(todayResult.data) : null,
      attendance: records.map(toRecord),
      canViewAllAttendance,
    },
  }
}

export async function recordAttendance(): Promise<{ success: true } | { error: string }> {
  const context = await getContext()
  if ('error' in context) return context
  const today = getTripoliDate()
  const checkIn = new Date()
  const { data: existing, error: lookupError } = await context.client.from('attendance')
    .select('id')
    .eq('employee_id', context.employeeId)
    .eq('attendance_date', today)
    .limit(1)
    .maybeSingle()
  if (lookupError) return { error: `تعذر التحقق من حضور اليوم: ${lookupError.message}` }
  if (existing) return { error: 'لقد سجلت حضورك اليوم بالفعل.' }

  const { error } = await context.client.from('attendance').insert({
    employee_id: context.employeeId,
    attendance_date: today,
    check_in: getTripoliTime(checkIn),
    status: 'present',
    late_minutes: getLateMinutes(checkIn),
  })
  if (error) return { error: `تعذر تسجيل الحضور: ${error.message}` }
  return { success: true }
}

export async function recordAttendanceCheckout(attendanceId: string): Promise<{ success: true } | { error: string }> {
  const context = await getContext()
  if ('error' in context) return context
  if (!attendanceId) return { error: 'سجل الحضور غير محدد.' }
  const today = getTripoliDate()
  const { data, error } = await context.client.from('attendance')
    .update({ check_out: getTripoliTime(new Date()) })
    .eq('id', attendanceId)
    .eq('employee_id', context.employeeId)
    .eq('attendance_date', today)
    .is('check_out', null)
    .select('id')
    .maybeSingle()
  if (error) return { error: `تعذر تسجيل الانصراف: ${error.message}` }
  if (!data) return { error: 'تم تسجيل الانصراف مسبقاً أو أن السجل غير تابع لحسابك.' }
  return { success: true }
}
