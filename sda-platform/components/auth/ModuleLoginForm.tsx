'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Archive, ArrowRight, Building2, LockKeyhole, UsersRound } from 'lucide-react'
import { moduleLogin } from '@/app/actions/module-login'
import type { ModuleName } from '@/app/actions/module-login'

export default function ModuleLoginForm({
  moduleName,
  title,
}: {
  moduleName: ModuleName
  title: string
}) {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const Icon = moduleName === 'archive' ? Archive : moduleName === 'hr' ? UsersRound : Building2

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const result = await moduleLogin(moduleName, username, password)
      if ('error' in result) {
        setError(result.error)
        return
      }
      router.replace(moduleName === 'archive'
        ? '/dashboard/archive'
        : moduleName === 'hr'
          ? '/dashboard/employees'
          : '/dashboard/projects')
      router.refresh()
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'تعذر تسجيل الدخول إلى المنظومة.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main data-module={moduleName === 'hr' ? 'employees' : moduleName} dir="rtl" className="module-login-page flex min-h-screen items-center justify-center p-4">
      <section className="module-login-card module-accent-border w-full max-w-md rounded-2xl border-t-8 p-8">
        <div className="mb-6 text-center">
          <span className="module-accent-border module-accent-text mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-solid bg-teal-400/10">
            <Icon size={32} aria-hidden="true" />
          </span>
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          <p className="mt-2 text-sm text-gray-500">سجّل الدخول باسم المستخدم وكلمة المرور المخصصة</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm font-semibold text-gray-700">
            اسم المستخدم
            <input
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              className="module-login-input mt-1 w-full rounded-xl border px-4 py-3"
              dir="ltr"
            />
          </label>
          <label className="block text-sm font-semibold text-gray-700">
            كلمة المرور
            <span className="relative mt-1 block">
              <LockKeyhole size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
              <input
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="module-login-input w-full rounded-xl border py-3 pl-10 pr-4"
              />
            </span>
          </label>
          {error && <p role="alert" className="rounded-xl border border-red-300/25 bg-red-500/10 p-3 text-sm text-red-100">{error}</p>}
          <button type="submit" disabled={submitting} className="module-primary-button w-full rounded-lg py-3 font-bold transition disabled:cursor-wait disabled:opacity-60">
            {submitting ? 'جارٍ التحقق...' : 'دخول'}
          </button>
        </form>
        <Link
          href="/dashboard"
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-amber-200/20 bg-white/5 px-4 py-3 font-semibold text-slate-200 transition-all duration-300 hover:border-amber-200/40 hover:bg-white/10"
        >
          <ArrowRight size={18} aria-hidden="true" />
          العودة إلى بوابة المنظومات
        </Link>
      </section>
    </main>
  )
}
