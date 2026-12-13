import { redirect } from 'next/navigation'
import { ADMIN_ROLES, PROJECTS_ALLOWED_ROLES, hasAnyRole } from '@/lib/rbac'
import { getAuthenticatedActor } from '@/app/actions/server-auth'
import { getComplaints } from './actions'
import ComplaintsWorkspace from './complaints-workspace'

export const dynamic = 'force-dynamic'

export default async function ComplaintsPage() {
  const actorResult = await getAuthenticatedActor()
  if ('error' in actorResult) redirect('/login')
  if (!hasAnyRole(actorResult.actor.role, PROJECTS_ALLOWED_ROLES)) redirect('/dashboard')

  const result = await getComplaints()
  return <ComplaintsWorkspace
    rows={'rows' in result ? result.rows : []}
    canManage={hasAnyRole(actorResult.actor.role, ADMIN_ROLES)}
    initialError={'error' in result ? result.error : ''}
  />
}
