'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

export default function ModuleTheme() {
  const pathname = usePathname()

  useEffect(() => {
    const moduleName = pathname.startsWith('/dashboard/projects') || pathname.startsWith('/projects/')
      ? 'projects'
      : pathname.startsWith('/dashboard/employees')
        || pathname.startsWith('/dashboard/leaves')
        || pathname.startsWith('/dashboard/attendance')
        || pathname.startsWith('/hr/')
        ? 'employees'
        : pathname.startsWith('/dashboard/archive') || pathname.startsWith('/archive/')
          ? 'archive'
          : 'portal'

    document.documentElement.dataset.module = moduleName
  }, [pathname])

  return null
}
