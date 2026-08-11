import { supabase, isPlaceholderConfig } from './supabase.js'

const STORAGE_KEY = 'redWorkbenchData_v1'

const defaultData = {
  inventory: [],
  money: [],
  assets: [],
  clothes: [],
  expiry: [],
  anniversaries: [],
  checkIn: {},
  settings: {
    mode: 'cumulative', // 'cumulative' | 'daily'
    lastResetDate: null,
    supabaseEnabled: false,
  },
  sidebarOrder: ['inventory', 'money', 'assets', 'clothes', 'expiry', 'anniversaries'],
}

function loadRaw() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return structuredClone(defaultData)
    const parsed = JSON.parse(raw)
    return { ...structuredClone(defaultData), ...parsed }
  } catch {
    return structuredClone(defaultData)
  }
}

function saveRaw(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

let data = loadRaw()
let listeners = new Set()
let online = navigator.onLine
let syncStatus = 'idle' // 'idle' | 'syncing' | 'error'

function notify() {
  listeners.forEach((fn) => fn(data))
}

export function subscribe(fn) {
  listeners.add(fn)
  fn(data)
  return () => listeners.delete(fn)
}

export function getData() {
  return data
}

export function setData(updater) {
  const next = typeof updater === 'function' ? updater(structuredClone(data)) : { ...data, ...updater }
  data = next
  saveRaw(data)
  notify()
  debouncedSync()
}

export function resetDaily() {
  const today = new Date().toISOString().slice(0, 10)
  if (data.settings.lastResetDate === today) return
  setData((d) => {
    d.settings.lastResetDate = today
    if (d.settings.mode === 'daily') {
      d.inventory = d.inventory.map((i) => ({ ...i, usedToday: 0 }))
      d.money = []
    }
    return d
  })
}

let syncTimer = null
function debouncedSync() {
  if (!data.settings.supabaseEnabled || isPlaceholderConfig()) return
  clearTimeout(syncTimer)
  syncTimer = setTimeout(syncToCloud, 1200)
}

export async function syncToCloud() {
  if (!data.settings.supabaseEnabled || isPlaceholderConfig()) return
  syncStatus = 'syncing'
  notify()
  try {
    const { error } = await supabase
      .from('workbench_data')
      .upsert({ id: 'main', payload: data, updated_at: new Date().toISOString() })
    if (error) throw error
    syncStatus = 'idle'
  } catch (e) {
    console.error('Sync failed', e)
    syncStatus = 'error'
  }
  notify()
}

export async function syncFromCloud() {
  if (!data.settings.supabaseEnabled || isPlaceholderConfig()) return
  syncStatus = 'syncing'
  notify()
  try {
    const { data: row, error } = await supabase
      .from('workbench_data')
      .select('payload')
      .eq('id', 'main')
      .single()
    if (error) throw error
    if (row && row.payload) {
      data = { ...structuredClone(defaultData), ...row.payload }
      saveRaw(data)
    }
    syncStatus = 'idle'
  } catch (e) {
    console.error('Sync from cloud failed', e)
    syncStatus = 'error'
  }
  notify()
}

export function getOnlineStatus() {
  return { online, syncStatus }
}

window.addEventListener('online', () => {
  online = true
  notify()
  if (data.settings.supabaseEnabled) syncToCloud()
})
window.addEventListener('offline', () => {
  online = false
  notify()
})

// Auto-save any input change via a small helper
export function updateField(section, id, field, value) {
  setData((d) => {
    const item = d[section].find((x) => x.id === id)
    if (item) item[field] = value
    return d
  })
}

export function addItem(section, item) {
  setData((d) => {
    d[section].unshift({ ...item, id: crypto.randomUUID(), createdAt: new Date().toISOString() })
    return d
  })
}

export function removeItem(section, id) {
  setData((d) => {
    d[section] = d[section].filter((x) => x.id !== id)
    return d
  })
}

export function toggleCheckIn(date) {
  setData((d) => {
    d.checkIn[date] = !d.checkIn[date]
    return d
  })
}

export function setMode(mode) {
  setData((d) => {
    d.settings.mode = mode
    return d
  })
}

export function toggleSupabase(enabled) {
  setData((d) => {
    d.settings.supabaseEnabled = enabled
    return d
  })
  if (enabled) syncFromCloud()
}

resetDaily()
