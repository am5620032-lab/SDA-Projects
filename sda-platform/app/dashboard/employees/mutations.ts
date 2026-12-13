'use server'

import { revalidatePath } from 'next/cache'
import { createSupabaseAdminClient, getAuthenticatedActor } from '@/app/actions/server-auth'
import { ADMIN_ROLES, hasAnyRole } from '@/lib/rbac'

export interface EmployeeFormInput {
  full_name: string
  national_id?: string
  employee_number?: string
  work_start_date?: string
  birth_date?: string
  birth_place?: string
  nationality?: string
  social_status?: string
  gender?: string
  qualification?: string
  major?: string
  university?: string
  hire_date?: string
  job_title?: string
  department?: string
  grade?: string
  category?: string
  rank?: string
  last_promotion_date?: string
  basic_salary?: string | number
  variable_salary?: string | number
  phone?: string
  email?: string
  address?: string
  employment_status?: string
  delegation_entity?: string
  branch?: string
  department_id?: string
  direct_manager_id?: string
  job_type?: string
  notes?: string
  photo_url?: string
  delegation_start_date?: string
  delegation_end_date?: string
}

export interface EmployeeImportRowInput {
  full_name: string
  national_id?: string
  work_start_date?: string | null
  birth_date?: string | null
  social_status?: string
  qualification?: string
  major?: string
  university?: string
  hire_date?: string | null
  job_title?: string
  department?: string
  grade?: string
  basic_salary?: number
  variable_salary?: number
  phone?: string
  address?: string
  employment_status?: string
  delegation_entity?: string
  branch?: string
  job_type?: string
  notes?: string
  delegation_start_date?: string | null
}

function normalizeOptionalText(value: unknown, maxLength: number): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed ? trimmed.slice(0, maxLength) : null
}

function normalizeOptionalDate(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (!trimmed) return null
  return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed : null
}

function normalizeSalary(value: unknown): number {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value >= 0 ? value : 0
  }
  if (typeof value === 'string') {
    const parsed = Number(value.replace(/,/g, '').trim())
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0
  }
  return 0
}

function extractAvatarPath(photoUrl: string): string | null {
  try {
    const url = new URL(photoUrl)
    const bucketPath = '/storage/v1/object/public/avatars/'
    const idx = url.pathname.indexOf(bucketPath)
    if (idx < 0) return null
    const path = decodeURIComponent(url.pathname.slice(idx + bucketPath.length))
    return path || null
  } catch {
    return null
  }
}

export async function saveEmployeeRecord(
  input: EmployeeFormInput,
  editingId?: string | null,
): Promise<{ success: true; id?: string } | { error: string }> {
  const actorResult = await getAuthenticatedActor()
  if ('error' in actorResult) {
    return { error: actorResult.error }
  }

  if (!hasAnyRole(actorResult.actor.role, ADMIN_ROLES)) {
    return { error: 'ليس لديك صلاحية إضافة أو تعديل بيانات الموظفين.' }
  }

  const fullName = normalizeOptionalText(input.full_name, 200)
  if (!fullName) {
    return { error: 'الاسم الرباعي للموظف مطلوب.' }
  }

  const employmentStatus = normalizeOptionalText(input.employment_status, 50) || 'on_duty'
  const isDelegatedOrSeconded = ['delegated', 'seconded'].includes(employmentStatus)

  const payload = {
    full_name: fullName,
    national_id: normalizeOptionalText(input.national_id, 50),
    work_start_date: normalizeOptionalDate(input.work_start_date),
    birth_date: normalizeOptionalDate(input.birth_date),
    birth_place: normalizeOptionalText(input.birth_place, 150),
    nationality: normalizeOptionalText(input.nationality, 100),
    social_status: normalizeOptionalText(input.social_status, 50),
    gender: normalizeOptionalText(input.gender, 30),
    qualification: normalizeOptionalText(input.qualification, 150),
    major: normalizeOptionalText(input.major, 150),
    university: normalizeOptionalText(input.university, 200),
    hire_date: normalizeOptionalDate(input.hire_date),
    job_title: normalizeOptionalText(input.job_title, 150),
    department: normalizeOptionalText(input.department, 150),
    grade: normalizeOptionalText(input.grade, 100),
    category: normalizeOptionalText(input.category, 100),
    rank: normalizeOptionalText(input.rank, 100),
    last_promotion_date: normalizeOptionalDate(input.last_promotion_date),
    basic_salary: normalizeSalary(input.basic_salary),
    variable_salary: normalizeSalary(input.variable_salary),
    phone: normalizeOptionalText(input.phone, 50),
    email: normalizeOptionalText(input.email, 150),
    address: normalizeOptionalText(input.address, 300),
    employment_status: employmentStatus,
    delegation_entity: normalizeOptionalText(input.delegation_entity, 200),
    branch: normalizeOptionalText(input.branch, 150) || 'الإدارة الرئيسيه / طرابلس',
    department_id: normalizeOptionalText(input.department_id, 100),
    direct_manager_id: normalizeOptionalText(input.direct_manager_id, 100),
    job_type: normalizeOptionalText(input.job_type, 50) || 'دائم',
    notes: normalizeOptionalText(input.notes, 2000),
    photo_url: normalizeOptionalText(input.photo_url, 1000),
    delegation_start_date: isDelegatedOrSeconded
      ? normalizeOptionalDate(input.delegation_start_date)
      : null,
    delegation_end_date: isDelegatedOrSeconded
      ? normalizeOptionalDate(input.delegation_end_date)
      : null,
  }

  const adminResult = createSupabaseAdminClient()
  if ('error' in adminResult) {
    return { error: adminResult.error }
  }

  if (editingId) {
    const trimmedId = editingId.trim()
    const { error } = await adminResult.client
      .from('employees')
      .update(payload)
      .eq('id', trimmedId)

    if (error) {
      if (error.code === '23505') {
        return { error: 'الرقم الوطني مسجل بالفعل لموظف آخر.' }
      }
      return { error: `تعذر تحديث بيانات الموظف: ${error.message}` }
    }

    await adminResult.client.from('audit_logs').insert({
      actor_id: actorResult.actor.id,
      actor_name: actorResult.actor.fullName,
      actor_email: actorResult.actor.email,
      action: 'update',
      details: `تعديل بيانات الموظف: ${fullName}`.slice(0, 1000),
    })

    revalidatePath('/dashboard/employees')
    return { success: true, id: trimmedId }
  }

  const { data: inserted, error } = await adminResult.client
    .from('employees')
    .insert([payload])
    .select('id')
    .single()

  if (error) {
    if (error.code === '23505') {
      return { error: 'الرقم الوطني مسجل بالفعل لموظف آخر.' }
    }
    return { error: `تعذر إضافة الموظف: ${error.message}` }
  }

  await adminResult.client.from('audit_logs').insert({
    actor_id: actorResult.actor.id,
    actor_name: actorResult.actor.fullName,
    actor_email: actorResult.actor.email,
    action: 'add',
    details: `إضافة موظف جديد: ${fullName}`.slice(0, 1000),
  })

  revalidatePath('/dashboard/employees')
  return { success: true, id: inserted?.id }
}

export async function importEmployeesBatch(
  rows: EmployeeImportRowInput[],
): Promise<{ success: true; importedCount: number } | { error: string }> {
  const actorResult = await getAuthenticatedActor()
  if ('error' in actorResult) {
    return { error: actorResult.error }
  }

  if (!hasAnyRole(actorResult.actor.role, ADMIN_ROLES)) {
    return { error: 'ليس لديك صلاحية استيراد بيانات الموظفين.' }
  }

  if (!Array.isArray(rows) || rows.length === 0) {
    return { error: 'لا توجد صفوف صالحة للاستيراد.' }
  }

  if (rows.length > 2000) {
    return { error: 'عدد الصفوف في الدفعة الواحدة يتجاوز الحد المسموح (2000 سجل).' }
  }

  const sanitizedRows = []
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    const fullName = normalizeOptionalText(row?.full_name, 200)
    if (!fullName) {
      return { error: `الاسم الرباعي مطلوب في السجل رقم ${i + 1}.` }
    }

    sanitizedRows.push({
      full_name: fullName,
      national_id: normalizeOptionalText(row.national_id, 50),
      work_start_date: normalizeOptionalDate(row.work_start_date),
      birth_date: normalizeOptionalDate(row.birth_date),
      social_status: normalizeOptionalText(row.social_status, 50),
      qualification: normalizeOptionalText(row.qualification, 150),
      major: normalizeOptionalText(row.major, 150),
      university: normalizeOptionalText(row.university, 200),
      hire_date: normalizeOptionalDate(row.hire_date),
      job_title: normalizeOptionalText(row.job_title, 150),
      department: normalizeOptionalText(row.department, 150),
      grade: normalizeOptionalText(row.grade, 100),
      basic_salary: normalizeSalary(row.basic_salary),
      variable_salary: normalizeSalary(row.variable_salary),
      phone: normalizeOptionalText(row.phone, 50),
      address: normalizeOptionalText(row.address, 300),
      employment_status: normalizeOptionalText(row.employment_status, 50) || 'on_duty',
      delegation_entity: normalizeOptionalText(row.delegation_entity, 200),
      branch: normalizeOptionalText(row.branch, 150) || 'الإدارة الرئيسيه / طرابلس',
      job_type: normalizeOptionalText(row.job_type, 50) || 'دائم',
      notes: normalizeOptionalText(row.notes, 2000),
      delegation_start_date: normalizeOptionalDate(row.delegation_start_date),
    })
  }

  const adminResult = createSupabaseAdminClient()
  if ('error' in adminResult) {
    return { error: adminResult.error }
  }

  let importedCount = 0
  for (let start = 0; start < sanitizedRows.length; start += 100) {
    const batch = sanitizedRows.slice(start, start + 100)
    const { error } = await adminResult.client.from('employees').insert(batch)
    if (error) {
      return {
        error: `تعذر إدخال الدفعة بعد استيراد ${importedCount} من ${sanitizedRows.length} موظفًا: ${error.message}`,
      }
    }
    importedCount += batch.length
  }

  await adminResult.client.from('audit_logs').insert({
    actor_id: actorResult.actor.id,
    actor_name: actorResult.actor.fullName,
    actor_email: actorResult.actor.email,
    action: 'add',
    details: `استيراد دفعي لبيانات ${importedCount} موظفًا`.slice(0, 1000),
  })

  revalidatePath('/dashboard/employees')
  return { success: true, importedCount }
}

export async function uploadEmployeeAvatar(
  formData: FormData,
): Promise<{ success: true; publicUrl: string } | { error: string }> {
  const actorResult = await getAuthenticatedActor()
  if ('error' in actorResult) {
    return { error: actorResult.error }
  }

  if (!hasAnyRole(actorResult.actor.role, ADMIN_ROLES)) {
    return { error: 'ليس لديك صلاحية رفع صور الموظفين.' }
  }

  const fileEntry = formData.get('file')
  if (!(fileEntry instanceof File)) {
    return { error: 'ملف الصورة غير صالح.' }
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  if (!allowedTypes.includes(fileEntry.type) && !fileEntry.type.startsWith('image/')) {
    return { error: 'يرجى اختيار ملف صورة صالح (JPG, PNG, WebP).' }
  }

  if (fileEntry.size <= 0 || fileEntry.size > 5 * 1024 * 1024) {
    return { error: 'حجم الصورة يجب أن يكون أقل من 5 ميغابايت.' }
  }

  const adminResult = createSupabaseAdminClient()
  if ('error' in adminResult) {
    return { error: adminResult.error }
  }

  const extension = fileEntry.name.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'jpg'
  const safeExt = ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(extension) ? extension : 'jpg'
  const filePath = `${crypto.randomUUID()}.${safeExt}`
  const arrayBuffer = await fileEntry.arrayBuffer()

  const { error: uploadError } = await adminResult.client.storage
    .from('avatars')
    .upload(filePath, arrayBuffer, {
      contentType: fileEntry.type || `image/${safeExt}`,
      upsert: false,
    })

  if (uploadError) {
    return { error: `تعذر رفع الصورة: ${uploadError.message}` }
  }

  const { data } = adminResult.client.storage.from('avatars').getPublicUrl(filePath)
  return { success: true, publicUrl: data.publicUrl }
}

export async function deleteEmployeeAvatar(
  photoUrl: string,
  employeeId?: string | null,
): Promise<{ success: true; warning?: string } | { error: string }> {
  const actorResult = await getAuthenticatedActor()
  if ('error' in actorResult) {
    return { error: actorResult.error }
  }

  if (!hasAnyRole(actorResult.actor.role, ADMIN_ROLES)) {
    return { error: 'ليس لديك صلاحية حذف صور الموظفين.' }
  }

  const filePath = extractAvatarPath(photoUrl)
  if (!filePath) {
    return { error: 'رابط الصورة لا يعود إلى مخزن الصور avatars.' }
  }

  const adminResult = createSupabaseAdminClient()
  if ('error' in adminResult) {
    return { error: adminResult.error }
  }

  let employeeName = employeeId ?? ''
  if (employeeId) {
    const { data: emp } = await adminResult.client
      .from('employees')
      .select('full_name')
      .eq('id', employeeId)
      .maybeSingle()
    if (emp?.full_name) employeeName = emp.full_name

    const { error: updateError } = await adminResult.client
      .from('employees')
      .update({ photo_url: null })
      .eq('id', employeeId)

    if (updateError) {
      return { error: `تعذر تحديث بيانات الموظف: ${updateError.message}` }
    }
  }

  let warning: string | undefined
  const { error: removeError } = await adminResult.client.storage.from('avatars').remove([filePath])
  if (removeError) {
    warning = `تم إزالة ارتباط الصورة، لكن تعذر حذف الملف من التخزين: ${removeError.message}`
  }

  if (employeeId) {
    await adminResult.client.from('audit_logs').insert({
      actor_id: actorResult.actor.id,
      actor_name: actorResult.actor.fullName,
      actor_email: actorResult.actor.email,
      action: 'update',
      details: `حذف الصورة الشخصية للموظف: ${employeeName}`.slice(0, 1000),
    })
  }

  revalidatePath('/dashboard/employees')
  return { success: true, warning }
}
