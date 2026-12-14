import Link from 'next/link'

export default function Home() {
  return (
    <main data-module="portal" dir="rtl" className="flex min-h-screen flex-col items-center justify-center p-8 font-sans">
      <div className="app-glass-card w-full max-w-2xl rounded-2xl border-t-8 border-teal-300 p-10 text-center">
        <div className="mb-6 flex justify-center">
          <div className="relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-teal-200 bg-white p-2 shadow-md">
            <img src="/logo.jpg" alt="شعار الجهاز" className="w-full h-full object-contain" />
          </div>
        </div>
        <h1 className="mb-2 whitespace-nowrap text-3xl font-bold">
          جهاز تنمية وتطوير الجنوب
        </h1>
        <p className="mb-8 font-semibold text-teal-200">Southern Development Authority</p>
        <Link href="/login" className="block w-full rounded-lg bg-teal-700 px-8 py-3 text-center font-bold text-white transition-all duration-300 hover:bg-teal-600">
          تسجيل الدخول
        </Link>
      </div>
    </main>
  );
}