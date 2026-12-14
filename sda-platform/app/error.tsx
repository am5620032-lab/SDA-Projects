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
    <main dir="rtl" className="flex min-h-screen items-center justify-center p-6 font-sans">
      <div className="app-glass-card w-full max-w-lg rounded-2xl border border-red-300/30 p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-red-200">حدث خطأ غير متوقع في المنصة</h1>
        <p className="mt-2 text-sm">
          {error.message || 'تعذر إتمام الطلب حاليًا. يمكنك إعادة المحاولة أو العودة إلى لوحة التحكم.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-600"
          >
            إعادة المحاولة
          </button>
          <Link className="rounded-lg border border-white/15 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/15" href="/dashboard">
            العودة إلى لوحة التحكم
          </Link>
        </div>
      </div>
    </main>
  )
}