'use server'

import bcrypt from 'bcryptjs'
import { createHash } from 'node:crypto'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { createSupabaseAdminClient, getAuthenticatedActor } from '@/app/actions/server-auth'
import {
  MODULE_ACCESS_COOKIES,
  createModuleAccessToken,
  type ModuleName,
} from '@/app/archive/module-auth'
import { hasAnyRole, PROJECTS_ALLOWED_ROLES } from '@/lib/rbac'

export type { ModuleName } from '@/app/archive/module-auth'

export async function moduleLogin(
  moduleName: ModuleName,
  username: string,
  password: string,
): Promise<{ success: true } | { error: string }> {
  if (
    (moduleName !== 'archive' && moduleName !== 'hr' && moduleName !== 'projects')
    || typeof username !== 'string'
    || typeof password !== 'string'
  ) return { error: 'يرجى التحقق من بيانات الدخول.' }

  const actorResult = await getAuthenticatedActor()
  if ('error' in actorResult) return { error: 'سجّل الدخول إلى المنصة بالبريد الإلكتروني أولاً.' }
  if (
    moduleName === 'projects'
    && !hasAnyRole(actorResult.actor.role, PROJECTS_ALLOWED_ROLES)
  ) return { error: 'ليس لديك صلاحية الدخول إلى منظومة المشروعات.' }

  const normalizedUsername = username.trim().toLowerCase()
  if (!/^[a-zA-Z0-9._-]{3,64}$/.test(normalizedUsername) || !password || password.length > 128) {
    return { error: 'يرجى التحقق من بيانات الدخول.' }
  }

  const requestHeaders = await headers()
  const clientIp = requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim()
    || requestHeaders.get('x-real-ip')?.trim()
    || 'unknown'
  const identifierHash = createHash('sha256')
    .update(`${moduleName}\0${normalizedUsername}\0${clientIp}`)
    .digest('hex')
  const adminResult = createSupabaseAdminClient()
  if ('error' in adminResult) return adminResult

  const { data: rateLimit, error: rateLimitError } = await adminResult.client
    .rpc('consume_module_login_attempt', {
      p_identifier_hash: identifierHash,
      p_success: false,
    })
    .maybeSingle()
  if (rateLimitError) return { error: `تعذر التحقق من حد محاولات الدخول: ${rateLimitError.message}` }
  if (!rateLimit?.allowed) {
    const waitSeconds = Math.max(1, rateLimit?.retry_after_seconds ?? 60)
    return { error: `محاولات دخول كثيرة. أعد المحاولة بعد ${waitSeconds} ثانية.` }
  }

  const { data: account, error: accountError } = await adminResult.client
    .from('module_access')
    .select('employee_id, password_hash, is_active')
    .eq('username', normalizedUsername)
    .eq('module_name', moduleName)
    .maybeSingle()
  if (accountError) return { error: `تعذر التحقق من حساب المنظومة: ${accountError.message}` }
  if (!account?.is_active || !(await bcrypt.compare(password, account.password_hash))) {
    return { error: 'اسم المستخدم أو كلمة المرور غير صحيحة.' }
  }

  const { error: resetRateLimitError } = await adminResult.client.rpc('consume_module_login_attempt', {
    p_identifier_hash: identifierHash,
    p_success: true,
  })
  if (resetRateLimitError) {
    return { error: `تم التحقق من بيانات الدخول لكن تعذر إعادة ضبط محدد المحاولات: ${resetRateLimitError.message}` }
  }

  let token: string
  try {
    token = createModuleAccessToken(account.employee_id, moduleName)
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'تعذر إنشاء جلسة المنظومة.' }
  }

  const cookieStore = await cookies()
  cookieStore.set(MODULE_ACCESS_COOKIES[moduleName], token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 8 * 60 * 60,
  })
  return { success: true }
}

export async function logoutFromModule(moduleName: ModuleName) {
  if (moduleName !== 'archive' && moduleName !== 'hr' && moduleName !== 'projects') {
    throw new Error('المنظومة المطلوبة غير صالحة.')
  }
  const cookieStore = await cookies()
  cookieStore.delete(MODULE_ACCESS_COOKIES[moduleName])
  redirect(moduleName === 'archive' ? '/archive/login' : moduleName === 'hr' ? '/hr/login' : '/projects/login')
}
