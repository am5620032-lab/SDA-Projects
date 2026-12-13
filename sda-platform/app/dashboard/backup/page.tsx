import { redirect } from 'next/navigation'
import { ADMIN_ROLES, hasAnyRole } from '@/lib/rbac'
import { getAuthenticatedActor } from '@/app/actions/server-auth'
import BackupClient from './backup-client'

export default async function BackupPage() {
  const actorResult = await getAuthenticatedActor()
  if ('error' in actorResult) redirect('/login')
  if (!hasAnyRole(actorResult.actor.role, ADMIN_ROLES)) redirect('/dashboard')

  return <BackupClient />
}
