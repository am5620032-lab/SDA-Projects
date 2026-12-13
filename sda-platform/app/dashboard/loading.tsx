export default function DashboardLoading() {
  return (
    <div dir="rtl" className="mx-auto max-w-7xl p-6">
      <div className="animate-pulse space-y-6">
        <div className="h-20 rounded-xl bg-white p-6 shadow-sm" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="h-28 rounded-xl bg-white shadow-sm" />
          <div className="h-28 rounded-xl bg-white shadow-sm" />
          <div className="h-28 rounded-xl bg-white shadow-sm" />
          <div className="h-28 rounded-xl bg-white shadow-sm" />
        </div>
        <div className="h-64 rounded-xl bg-white shadow-sm" />
      </div>
    </div>
  )
}