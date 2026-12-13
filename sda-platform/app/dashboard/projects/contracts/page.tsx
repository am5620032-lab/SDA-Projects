import { redirect } from 'next/navigation'
import { ADMIN_ROLES, PROJECTS_ALLOWED_ROLES, hasAnyRole } from '@/lib/rbac'
import { getAuthenticatedActor } from '@/app/actions/server-auth'
import { getProjects } from '../actions'
import { getContracts } from './actions'
import ContractsWorkspace from './contracts-workspace'

export const dynamic = 'force-dynamic'

export default async function ContractsPage() {
  const actorResult = await getAuthenticatedActor()
  if ('error' in actorResult) redirect('/login')
  if (!hasAnyRole(actorResult.actor.role, PROJECTS_ALLOWED_ROLES)) redirect('/dashboard')

  const [contractsResult, projectsResult] = await Promise.all([getContracts(), getProjects()])
  const errors = [
    'error' in contractsResult ? contractsResult.error : '',
    'error' in projectsResult ? projectsResult.error : '',
  ].filter(Boolean)

  return <ContractsWorkspace
    rows={'rows' in contractsResult ? contractsResult.rows : []}
    projects={'projects' in projectsResult ? projectsResult.projects : []}
    canManage={hasAnyRole(actorResult.actor.role, ADMIN_ROLES)}
    initialError={errors.join(' ')}
  />
}
