import { redirect } from 'next/navigation'
import { ADMIN_ROLES, hasAnyRole } from '@/lib/rbac'
import { getAuditLogs, type AuditLog } from '@/app/actions/get-audit-logs'
import { getAuthenticatedActor } from '@/app/actions/server-auth'
import AuditLogsClient from './audit-logs-client'

export default async function AuditLogsPage() {
  const actorResult = await getAuthenticatedActor()
  if ('error' in actorResult) redirect('/login')
  if (!hasAnyRole(actorResult.actor.role, ADMIN_ROLES)) redirect('/dashboard')

  let logs: AuditLog[] = []
  try {
    const result = await getAuditLogs()
    if ('error' in result) {
      console.error('Failed to load audit logs:', result.error)
    } else {
      logs = result.logs
    }
  } catch (error) {
    console.error('Failed to load audit logs:', error)
  }
  return <AuditLogsClient initialLogs={logs} />
}
