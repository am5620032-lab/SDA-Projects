import { redirect } from 'next/navigation'
import { ADMIN_ROLES, hasAnyRole } from '@/lib/rbac'
import { getAuthenticatedActor } from '@/app/actions/server-auth'
import DecisionsClient from './decisions-client'

export default async function DecisionsPage() {
  const actorResult = await getAuthenticatedActor()
  if ('error' in actorResult) redirect('/login')
  if (!hasAnyRole(actorResult.actor.role, ADMIN_ROLES)) redirect('/dashboard/employees')
  return <DecisionsClient />
}
