export default function GlobalLoading() {
  return (
    <div dir="rtl" className="flex min-h-screen items-center justify-center bg-slate-50 p-6 font-sans">
      <div className="flex items-center gap-3 rounded-xl bg-white px-6 py-4 shadow-sm">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#157A3F] border-t-transparent" />
        <span className="text-sm font-semibold text-gray-700">جاري تحميل المنصة...</span>
      </div>
    </div>
  )
}