import { redirect } from 'next/navigation'
import { ADMIN_ROLES, hasAnyRole } from '@/lib/rbac'
import { getAuthenticatedActor } from '@/app/actions/server-auth'
import { getModuleAccessData } from './actions'
import ModulesClient from './modules-client'

export default async function ModuleSettingsPage() {
  const actorResult = await getAuthenticatedActor()
  if ('error' in actorResult) redirect('/login')
  if (!hasAnyRole(actorResult.actor.role, ADMIN_ROLES)) redirect('/dashboard')

  const result = await getModuleAccessData()
  if ('error' in result) throw new Error(result.error)

  return <ModulesClient accounts={result.accounts} employees={result.employees} />
}
