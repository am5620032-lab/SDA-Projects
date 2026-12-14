export default function GlobalLoading() {
  return (
    <div dir="rtl" className="flex min-h-screen items-center justify-center p-6 font-sans">
      <div className="app-glass-card flex items-center gap-3 rounded-xl border px-6 py-4 shadow-sm">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-teal-300 border-t-transparent" />
        <span className="text-sm font-semibold">جاري تحميل المنصة...</span>
      </div>
    </div>
  )
}