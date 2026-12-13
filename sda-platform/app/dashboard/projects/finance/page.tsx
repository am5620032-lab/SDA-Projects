import { redirect } from 'next/navigation'
import { PROJECTS_ALLOWED_ROLES, hasAnyRole } from '@/lib/rbac'
import { getAuthenticatedActor } from '@/app/actions/server-auth'
import { getProjectFinance } from '../strategic-actions'
import FinanceView from './finance-view'

export const dynamic = 'force-dynamic'

export default async function ProjectFinancePage() {
  const actorResult = await getAuthenticatedActor()
  if ('error' in actorResult) redirect('/login')
  if (!hasAnyRole(actorResult.actor.role, PROJECTS_ALLOWED_ROLES)) {
    redirect('/dashboard')
  }
  const result = await getProjectFinance()

  return <FinanceView rows={'rows' in result ? result.rows : []} error={'error' in result ? result.error : ''} />
}
