import { redirect } from 'next/navigation'
import { ADMIN_ROLES, PROJECTS_ALLOWED_ROLES, hasAnyRole } from '@/lib/rbac'
import { getAuthenticatedActor } from '@/app/actions/server-auth'
import { getProjects, getProjectsStats } from './actions'
import { getInvestmentOpportunities } from './strategic-actions'
import ProjectsCommandCenter from './projects-command-center'

export const dynamic = 'force-dynamic'

export default async function ProjectsPage() {
  const actorResult = await getAuthenticatedActor()
  if ('error' in actorResult) redirect('/login')
  if (!hasAnyRole(actorResult.actor.role, PROJECTS_ALLOWED_ROLES)) {
    redirect('/dashboard')
  }

  const [projectsResult, statsResult, opportunitiesResult] = await Promise.all([
    getProjects(),
    getProjectsStats(),
    getInvestmentOpportunities(),
  ])
  return (
    <ProjectsCommandCenter
      initialProjects={'projects' in projectsResult ? projectsResult.projects : []}
      initialStats={'stats' in statsResult ? statsResult.stats : null}
      initialOpportunities={'rows' in opportunitiesResult ? opportunitiesResult.rows : []}
      canVerify={hasAnyRole(actorResult.actor.role, ADMIN_ROLES)}
      initialError={([
        'error' in projectsResult ? projectsResult.error : '',
        'error' in statsResult ? statsResult.error : '',
        'error' in opportunitiesResult ? opportunitiesResult.error : '',
      ]).filter(Boolean).join(' ')}
    />
  )
}
