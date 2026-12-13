import { redirect } from 'next/navigation'
import { PROJECTS_ALLOWED_ROLES, hasAnyRole } from '@/lib/rbac'
import { getAuthenticatedActor } from '@/app/actions/server-auth'
import { getAgriculturalLands } from '../strategic-actions'
import LandsWorkspace from './lands-workspace'

export const dynamic = 'force-dynamic'

export default async function AgriculturalLandsPage({
  searchParams,
}: {
  searchParams: Promise<{ municipality?: string }>
}) {
  const actorResult = await getAuthenticatedActor()
  if ('error' in actorResult) redirect('/login')
  if (!hasAnyRole(actorResult.actor.role, PROJECTS_ALLOWED_ROLES)) {
    redirect('/dashboard')
  }
  const { municipality = '' } = await searchParams
  const result = await getAgriculturalLands(municipality)
  return <LandsWorkspace initialRows={'rows' in result ? result.rows : []} initialSearch={municipality} error={'error' in result ? result.error : ''} />
}
