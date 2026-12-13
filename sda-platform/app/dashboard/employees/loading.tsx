export default function EmployeesLoading() {
  return (
    <div dir="rtl" className="mx-auto max-w-[1400px] p-6">
      <div className="animate-pulse space-y-6">
        <div className="h-20 rounded-xl bg-white p-6 shadow-sm" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="h-24 rounded-xl bg-white shadow-sm" />
          <div className="h-24 rounded-xl bg-white shadow-sm" />
          <div className="h-24 rounded-xl bg-white shadow-sm" />
          <div className="h-24 rounded-xl bg-white shadow-sm" />
        </div>
        <div className="h-80 rounded-xl bg-white shadow-sm" />
      </div>
    </div>
  )
}