import { redirect } from 'next/navigation'
import { ADMIN_ROLES, PROJECTS_ALLOWED_ROLES, hasAnyRole } from '@/lib/rbac'
import { getAuthenticatedActor } from '@/app/actions/server-auth'
import { getProjects } from '../actions'
import ProjectsCommandCenter from '../projects-command-center'

export const dynamic = 'force-dynamic'

export default async function ProjectsDatabasePage() {
  const actorResult = await getAuthenticatedActor()
  if ('error' in actorResult) redirect('/login')
  if (!hasAnyRole(actorResult.actor.role, PROJECTS_ALLOWED_ROLES)) {
    redirect('/dashboard')
  }

  const result = await getProjects()
  return (
    <ProjectsCommandCenter
      initialProjects={'projects' in result ? result.projects : []}
      initialStats={null}
      canVerify={hasAnyRole(actorResult.actor.role, ADMIN_ROLES)}
      initialError={'error' in result ? result.error : ''}
      view="database"
    />
  )
}
