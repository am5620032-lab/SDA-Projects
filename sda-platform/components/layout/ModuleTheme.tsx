'use client'

import { ImagePlus, Palette, X } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { usePathname } from 'next/navigation'

type BackgroundChoice = 'desert' | 'night' | 'custom'

const BACKGROUND_STORAGE_KEY = 'sda-platform-background'
const BACKGROUND_DATABASE = 'sda-platform-appearance'
const BACKGROUND_STORE = 'assets'
const MAX_BACKGROUND_SIZE = 8 * 1024 * 1024

function openAppearanceDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(BACKGROUND_DATABASE, 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore(BACKGROUND_STORE)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('تعذر فتح مساحة حفظ المظهر.'))
  })
}

async function saveCustomBackground(file: File) {
  const database = await openAppearanceDatabase()
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(BACKGROUND_STORE, 'readwrite')
      transaction.objectStore(BACKGROUND_STORE).put(file, 'background')
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error ?? new Error('تعذر حفظ صورة الخلفية.'))
      transaction.onabort = () => reject(transaction.error ?? new Error('تم إلغاء حفظ صورة الخلفية.'))
    })
  } finally {
    database.close()
  }
}

async function loadCustomBackground() {
  const database = await openAppearanceDatabase()
  try {
    return await new Promise<Blob | null>((resolve, reject) => {
      const request = database.transaction(BACKGROUND_STORE, 'readonly')
        .objectStore(BACKGROUND_STORE)
        .get('background')
      request.onsuccess = () => resolve(request.result instanceof Blob ? request.result : null)
      request.onerror = () => reject(request.error ?? new Error('تعذر قراءة صورة الخلفية المحفوظة.'))
    })
  } finally {
    database.close()
  }
}

function setBackground(choice: Exclude<BackgroundChoice, 'custom'>) {
  localStorage.setItem(BACKGROUND_STORAGE_KEY, choice)
  document.documentElement.style.setProperty(
    '--app-background-image',
    choice === 'desert'
      ? "url('/images/desert-background.jpg')"
      : 'linear-gradient(135deg, #123238 0%, #07131d 55%, #020617 100%)',
  )
}

export default function ModuleTheme() {
  const pathname = usePathname()
  const [isAppearanceOpen, setIsAppearanceOpen] = useState(false)
  const [background, setBackgroundChoice] = useState<BackgroundChoice>('desert')
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const customBackgroundUrl = useRef<string | null>(null)

  useEffect(() => {
    const moduleName = pathname.startsWith('/dashboard/projects') || pathname.startsWith('/projects/')
      ? 'projects'
      : pathname.startsWith('/dashboard/employees')
        || pathname.startsWith('/dashboard/leaves')
        || pathname.startsWith('/dashboard/attendance')
        || pathname === '/hr'
        || pathname.startsWith('/hr/')
        ? 'employees'
        : pathname.startsWith('/dashboard/archive')
          || pathname === '/archive'
          || pathname.startsWith('/archive/')
          ? 'archive'
          : 'portal'

    document.documentElement.dataset.module = moduleName
  }, [pathname])

  useEffect(() => {
    let active = true
    const restoreBackground = async () => {
      try {
        const savedChoice = localStorage.getItem(BACKGROUND_STORAGE_KEY)
        if (savedChoice === 'custom') {
          const image = await loadCustomBackground()
          if (!active) return
          if (image) {
            customBackgroundUrl.current = URL.createObjectURL(image)
            document.documentElement.style.setProperty(
              '--app-background-image',
              `url("${customBackgroundUrl.current}")`,
            )
            setBackgroundChoice('custom')
          } else {
            setBackground('desert')
          }
        } else {
          const choice = savedChoice === 'night' ? 'night' : 'desert'
          setBackground(choice)
          setBackgroundChoice(choice)
        }
      } catch (backgroundError) {
        if (!active) return
        setError(backgroundError instanceof Error ? backgroundError.message : 'تعذر تحميل إعداد المظهر.')
        setIsAppearanceOpen(true)
      }
    }

    void restoreBackground()
    return () => {
      active = false
      if (customBackgroundUrl.current) URL.revokeObjectURL(customBackgroundUrl.current)
    }
  }, [])

  const choosePreset = (choice: Exclude<BackgroundChoice, 'custom'>) => {
    try {
      setBackground(choice)
      setBackgroundChoice(choice)
      setError('')
    } catch (backgroundError) {
      setError(backgroundError instanceof Error ? backgroundError.message : 'تعذر حفظ إعداد المظهر.')
    }
  }

  const chooseCustomBackground = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('يرجى اختيار ملف صورة صالح.')
      return
    }
    if (file.size > MAX_BACKGROUND_SIZE) {
      setError('يجب ألا يتجاوز حجم صورة الخلفية 8 ميغابايت.')
      return
    }

    try {
      await saveCustomBackground(file)
      const objectUrl = URL.createObjectURL(file)
      try {
        localStorage.setItem(BACKGROUND_STORAGE_KEY, 'custom')
      } catch (storageError) {
        URL.revokeObjectURL(objectUrl)
        throw storageError
      }
      if (customBackgroundUrl.current) URL.revokeObjectURL(customBackgroundUrl.current)
      customBackgroundUrl.current = objectUrl
      document.documentElement.style.setProperty(
        '--app-background-image',
        `url("${customBackgroundUrl.current}")`,
      )
      setBackgroundChoice('custom')
      setError('')
    } catch (backgroundError) {
      setError(backgroundError instanceof Error ? backgroundError.message : 'تعذر حفظ صورة الخلفية.')
    }
  }

  return (
    <div className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-[max(1.25rem,env(safe-area-inset-left))] z-[100] print:hidden" dir="rtl">
      {isAppearanceOpen && (
        <section
          aria-label="إعدادات المظهر"
          className="mb-2 w-72 rounded-2xl border border-white/15 bg-slate-950/90 p-4 text-white shadow-2xl shadow-black/40 backdrop-blur-xl"
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">خلفية الواجهات</h2>
            <button
              type="button"
              onClick={() => setIsAppearanceOpen(false)}
              aria-label="إغلاق إعدادات المظهر"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-pressed={background === 'desert'}
              onClick={() => choosePreset('desert')}
              className={`rounded-lg border px-3 py-2 text-sm font-semibold transition ${background === 'desert' ? 'border-teal-300 bg-teal-900/70 text-teal-100' : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'}`}
            >
              الصحراء
            </button>
            <button
              type="button"
              aria-pressed={background === 'night'}
              onClick={() => choosePreset('night')}
              className={`rounded-lg border px-3 py-2 text-sm font-semibold transition ${background === 'night' ? 'border-teal-300 bg-teal-900/70 text-teal-100' : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'}`}
            >
              ليل هادئ
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={chooseCustomBackground}
            className="sr-only"
            aria-label="اختيار صورة خلفية"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-pressed={background === 'custom'}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
          >
            <ImagePlus size={17} aria-hidden="true" />
            {background === 'custom' ? 'تغيير الصورة المخصصة' : 'رفع صورة مثل Sebha.jpg'}
          </button>
          {error && <p role="alert" className="mt-3 text-sm text-rose-200">{error}</p>}
          <p className="mt-3 text-xs leading-5 text-slate-400">يُحفظ الاختيار والصورة المخصصة في هذا المتصفح فقط.</p>
        </section>
      )}
      <button
        type="button"
        aria-expanded={isAppearanceOpen}
        aria-label={isAppearanceOpen ? 'إغلاق إعدادات المظهر' : 'تغيير خلفية الواجهات'}
        onClick={() => setIsAppearanceOpen((open) => !open)}
        className="flex items-center gap-2 rounded-full border border-white/20 bg-slate-950/85 px-4 py-3 text-sm font-bold text-white shadow-xl shadow-black/40 backdrop-blur-xl transition hover:border-teal-200/60 hover:bg-slate-900"
      >
        <Palette size={18} aria-hidden="true" />
        المظهر
      </button>
    </div>
  )
}
