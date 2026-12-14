import type { ReactNode } from 'react'
import '@/app/dashboard/dashboard-theme.css'

export default function ArchiveLayout({ children }: { children: ReactNode }) {
  return (
    <div data-module="archive" dir="rtl" className="dashboard-theme min-h-screen">
      {children}
    </div>
  )
}
