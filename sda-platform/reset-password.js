const fs = require('node:fs')
const path = require('node:path')
const { createClient } = require('@supabase/supabase-js')

const DEFAULT_EMAIL = 'arafa092535@gmail.com'
const DEFAULT_PASSWORD = 'Admin@NewPass2024'

function loadEnvFile(fileName) {
  const filePath = path.join(process.cwd(), fileName)
  if (!fs.existsSync(filePath)) return

  for (const rawLine of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue

    const separator = line.indexOf('=')
    if (separator < 1) continue

    const key = line.slice(0, separator).trim()
    let value = line.slice(separator + 1).trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }

    if (!(key in process.env)) process.env[key] = value
  }
}

for (const fileName of ['.env.local', '.env']) loadEnvFile(fileName)

async function findUserByEmail(adminClient, email) {
  for (let page = 1; page <= 100; page += 1) {
    const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage: 200 })
    if (error) throw error

    const user = data.users.find((candidate) =>
      candidate.email?.trim().toLowerCase() === email.trim().toLowerCase()
    )
    if (user) return user
    if (data.users.length < 200) return null
  }

  return null
}

async function main() {
  if (!process.argv.includes('--confirm')) {
    throw new Error('يجب تشغيل الأمر مع --confirm لإعادة تعيين كلمة المرور.')
  }

  const email = process.env.RESET_ADMIN_EMAIL || DEFAULT_EMAIL
  const password = process.env.RESET_ADMIN_PASSWORD || DEFAULT_PASSWORD
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl) throw new Error('متغير NEXT_PUBLIC_SUPABASE_URL مفقود.')
  if (!serviceRoleKey) throw new Error('متغير SUPABASE_SERVICE_ROLE_KEY مفقود.')
  if (password.length < 8 || password.length > 128) {
    throw new Error('يجب أن تتكون كلمة المرور من 8 إلى 128 حرفاً.')
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  const user = await findUserByEmail(adminClient, email)
  if (!user) throw new Error(`لم يتم العثور على حساب بالبريد الإلكتروني: ${email}`)

  const { error } = await adminClient.auth.admin.updateUserById(user.id, { password })
  if (error) throw error

  console.log(`تمت إعادة تعيين كلمة مرور الحساب بنجاح: ${email}`)
}

main().catch((error) => {
  console.error(`فشلت إعادة تعيين كلمة المرور: ${error.message || error}`)
  process.exitCode = 1
})
