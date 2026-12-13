'use server'

import { logAction } from './log-action'
import { createSupabaseAdminClient, getAuthenticatedActor } from './server-auth'
import { ADMIN_ROLES, hasAnyRole, MANAGEABLE_ROLES } from '@/lib/rbac'

async function getManagerClient() {
  const actorResult = await getAuthenticatedActor()
  if ('error' in actorResult) return actorResult
  if (!hasAnyRole(actorResult.actor.role, ADMIN_ROLES)) {
    return { error: 'ليس لديك صلاحية إدارة المستخدمين.' }
  }
  const adminResult = createSupabaseAdminClient()
  if ('error' in adminResult) return adminResult
  return { actor: actorResult.actor, client: adminResult.client }
}

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
}

export async function updateUserRole(
  userId: string,
  role: string,
): Promise<{ success: true; warning?: string } | { error: string }> {
  const context = await getManagerClient()
  if ('error' in context) return context
  if (!isUuid(userId) || !hasAnyRole(role, MANAGEABLE_ROLES)) return { error: 'بيانات الدور أو المستخدم غير صالحة.' }
  if (userId === context.actor.id) return { error: 'لا يمكنك تغيير صلاحية حسابك الحالي.' }

  const { error } = await context.client.from('profiles').update({ role }).eq('id', userId)
  if (error) return { error: `تعذر تحديث دور المستخدم: ${error.message}` }

  const audit = await logAction('update', `تغيير دور المستخدم ${userId} إلى ${role}`)
  return { success: true, ...('error' in audit ? { warning: audit.error } : {}) }
}

export async function setUserBanned(
  userId: string,
  banned: boolean,
): Promise<{ success: true; warning?: string } | { error: string }> {
  const context = await getManagerClient()
  if ('error' in context) return context
  if (!isUuid(userId) || typeof banned !== 'boolean') return { error: 'بيانات حالة المستخدم غير صالحة.' }
  if (userId === context.actor.id) return { error: 'لا يمكنك إيقاف حسابك الحالي.' }

  const { error } = await context.client.auth.admin.updateUserById(userId, {
    ban_duration: banned ? '876000h' : 'none',
  })
  if (error) return { error: `تعذر ${banned ? 'إيقاف' : 'تفعيل'} الحساب: ${error.message}` }

  const audit = await logAction('update', `${banned ? 'إيقاف' : 'تفعيل'} حساب المستخدم ${userId}`)
  return { success: true, ...('error' in audit ? { warning: audit.error } : {}) }
}

export async function adminUpdatePassword(
  userId: string,
  newPassword: string,
): Promise<{ success: true; warning?: string } | { error: string }> {
  const context = await getManagerClient()
  if ('error' in context) return context
  if (!isUuid(userId)) return { error: 'بيانات المستخدم غير صالحة.' }
  if (typeof newPassword !== 'string' || newPassword.length < 8 || newPassword.length > 128) {
    return { error: 'يجب أن تكون كلمة المرور بين 8 و128 حرفاً.' }
  }

  const { error } = await context.client.auth.admin.updateUserById(userId, {
    password: newPassword,
  })
  if (error) return { error: `تعذر تغيير كلمة المرور: ${error.message}` }

  const audit = await logAction('update', `إعادة تعيين كلمة مرور المستخدم ${userId}`)
  return { success: true, ...('error' in audit ? { warning: audit.error } : {}) }
}
