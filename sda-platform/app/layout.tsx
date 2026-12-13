import type { Metadata } from "next";
import { headers } from "next/headers";
import { Toaster } from "sonner";
import ModuleTheme from '@/components/layout/ModuleTheme'
import "./globals.css";
import "leaflet/dist/leaflet.css";

export const metadata: Metadata = {
  title: "منصة الجنوب الرقمية للتنمية والاستثمار | South Digital Development Platform",
  description: "المنظومة الحكومية المؤسسية الرقمية الموحدة - جهاز تنمية وتطوير الجنوب",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const requestHeaders = await headers()
  const pathname = requestHeaders.get('x-app-pathname') ?? ''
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

  return (
    <html lang="ar" dir="rtl" data-module={moduleName}>
      <body className="antialiased bg-slate-950 text-slate-100 selection:bg-emerald-500 selection:text-white">
        <ModuleTheme />
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
