'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Unhandled application error:', error)
  }, [error])

  return (
    <main dir="rtl" className="flex min-h-screen items-center justify-center bg-slate-50 p-6 font-sans">
      <div className="w-full max-w-lg rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-red-700">حدث خطأ غير متوقع في المنصة</h1>
        <p className="mt-2 text-sm text-gray-600">
          {error.message || 'تعذر إتمام الطلب حاليًا. يمكنك إعادة المحاولة أو العودة إلى لوحة التحكم.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-lg bg-[#157A3F] px-5 py-2.5 text-sm font-bold text-white hover:bg-green-800"
          >
            إعادة المحاولة
          </button>
          <Link className="rounded-lg bg-gray-100 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200" href="/dashboard">
            العودة إلى لوحة التحكم
          </Link>
        </div>
      </div>
    </main>
  )
}