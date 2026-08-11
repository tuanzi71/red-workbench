import { createClient } from '@supabase/supabase-js'

const DEFAULT_URL = 'https://placeholder.supabase.co'
const DEFAULT_KEY = 'placeholder-anon-key'

export const supabaseUrl = localStorage.getItem('supabaseUrl') || DEFAULT_URL
export const supabaseKey = localStorage.getItem('supabaseKey') || DEFAULT_KEY

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false },
  db: { schema: 'public' },
})

export function setSupabaseConfig(url, key) {
  localStorage.setItem('supabaseUrl', url)
  localStorage.setItem('supabaseKey', key)
  window.location.reload()
}

export const isPlaceholderConfig = () =>
  supabaseUrl.includes('placeholder') || supabaseKey.includes('placeholder')
