'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Dashboard route error:', error)
  }, [error])

  return (
    <div dir="rtl" className="mx-auto my-10 max-w-2xl rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-red-700">تعذر عرض هذا القسم</h2>
      <p className="mt-2 text-sm text-gray-600">
        {error.message || 'حدث خطأ أثناء تحميل بيانات الصفحة.'}
      </p>
      <div className="mt-5 flex gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-lg bg-[#157A3F] px-4 py-2 text-sm font-bold text-white hover:bg-green-800"
        >
          إعادة المحاولة
        </button>
        <Link className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-200" href="/dashboard">
          الرئيسية
        </Link>
      </div>
    </div>
  )
}