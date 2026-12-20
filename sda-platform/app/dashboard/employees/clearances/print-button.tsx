'use client'

export default function ClearancePrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="rounded-lg bg-teal-700 px-5 py-2 font-bold text-white hover:bg-teal-800 print:hidden">
      طباعة شهادة إخلاء الطرف
    </button>
  )
}
