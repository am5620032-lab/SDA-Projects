import type { ReactNode } from 'react'
import '@/app/dashboard/dashboard-theme.css'

export default function HrLayout({ children }: { children: ReactNode }) {
  return (
    <div data-module="employees" dir="rtl" className="dashboard-theme min-h-screen">
      {children}
    </div>
  )
}
