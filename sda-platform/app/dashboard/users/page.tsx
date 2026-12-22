import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { ADMIN_ROLES, hasAnyRole } from '@/lib/rbac'
import { getSupabaseConfig } from '@/utils/supabase/config'
import { getModuleAccessData } from '@/app/dashboard/settings/modules/actions'
import UsersClient from './users-client'

export default async function UsersPage() {
  const { url, anonKey } = getSupabaseConfig()
  const cookieStore = await cookies()
  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options)
          }
        } catch {
          // Server Components cannot persist refreshed cookies; middleware handles that.
        }
      },
    },
  })

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError) throw new Error(`تعذر التحقق من جلسة المستخدم: ${authError.message}`)
  if (!user) redirect('/login')

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profileError) throw new Error(`تعذر التحقق من صلاحية المستخدم: ${profileError.message}`)
  if (!hasAnyRole(profile?.role, ADMIN_ROLES)) redirect('/dashboard')

  const moduleAccessResult = await getModuleAccessData()
  if ('error' in moduleAccessResult) throw new Error(moduleAccessResult.error)

  return (
    <UsersClient
      currentUserId={user.id}
      initialModuleAccounts={moduleAccessResult.accounts}
      moduleEmployees={moduleAccessResult.employees}
    />
  )
}
