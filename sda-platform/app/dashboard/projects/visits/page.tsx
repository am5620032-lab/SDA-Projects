import { redirect } from 'next/navigation'
import { PROJECTS_ALLOWED_ROLES, hasAnyRole } from '@/lib/rbac'
import { getAuthenticatedActor } from '@/app/actions/server-auth'
import { getProjects } from '../actions'
import { getFieldVisits } from '../strategic-actions'
import FieldVisitsWorkspace from './field-visits-workspace'

export const dynamic = 'force-dynamic'

export default async function FieldVisitsPage() {
  const actorResult = await getAuthenticatedActor()
  if ('error' in actorResult) redirect('/login')
  if (!hasAnyRole(actorResult.actor.role, PROJECTS_ALLOWED_ROLES)) redirect('/dashboard')

  const [visitsResult, projectsResult] = await Promise.all([getFieldVisits(), getProjects()])
  const errors = [
    'error' in visitsResult ? visitsResult.error : '',
    'error' in projectsResult ? projectsResult.error : '',
  ].filter(Boolean)

  return (
    <FieldVisitsWorkspace
      rows={'rows' in visitsResult ? visitsResult.rows : []}
      projects={'projects' in projectsResult ? projectsResult.projects : []}
      initialError={errors.join(' ')}
    />
  )
}
