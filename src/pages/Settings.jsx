import { useState } from 'react'
import { setSupabaseConfig } from '../supabase.js'
import { setMode, toggleSupabase, syncToCloud, syncFromCloud, setData, getData } from '../store.js'

const ALL_MENU = [
  { id: 'inventory', label: '日用品库存' },
  { id: 'money', label: '零钱管理' },
  { id: 'assets', label: '资产价值' },
  { id: 'clothes', label: '服饰管理' },
  { id: 'expiry', label: '保质期' },
  { id: 'anniversaries', label: '纪念日' },
]

export default function Settings({ data }) {
  const [url, setUrl] = useState(localStorage.getItem('supabaseUrl') || '')
  const [key, setKey] = useState(localStorage.getItem('supabaseKey') || '')
  const [order, setOrder] = useState(data.sidebarOrder || ALL_MENU.map((m) => m.id))
  const [msg, setMsg] = useState('')

  const saveSupabase = () => {
    if (!url || !key) {
      setMsg('请填写完整的 Supabase URL 和 Anon Key')
      return
    }
    setSupabaseConfig(url, key)
  }

  const saveOrder = () => {
    setData((d) => {
      d.sidebarOrder = order
      return d
    })
    setMsg('侧边栏顺序已保存')
    setTimeout(() => setMsg(''), 2000)
  }

  const move = (idx, dir) => {
    const next = [...order]
    const target = idx + dir
    if (target < 0 || target >= next.length) return
    ;[next[idx], next[target]] = [next[target], next[idx]]
    setOrder(next)
  }

  return (
    <div>
      <h1 className="page-title">设置</h1>
      <p className="page-subtitle">云端同步、记录模式与侧边栏排序。</p>

      {msg && (
        <div className="card" style={{ background: '#E8F5E9', borderColor: '#A5D6A7', color: '#2E7D32', marginBottom: 16 }}>
          {msg}
        </div>
      )}

      <div className="card">
        <div className="card-title">记录模式</div>
        <div className="mode-toggle">
          <button className={data.settings.mode === 'cumulative' ? 'active' : ''} onClick={() => setMode('cumulative')}>累积记录</button>
          <button className={data.settings.mode === 'daily' ? 'active' : ''} onClick={() => setMode('daily')}>每日重置</button>
        </div>
        <div className="item-meta" style={{ marginTop: 10 }}>
          累积记录：所有数据持续累积；每日重置：每日自动清空部分当日数据。
        </div>
      </div>

      <div className="card">
        <div className="card-title">云端同步（Supabase）</div>
        <div className="form-field">
          <label>Supabase URL</label>
          <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://xxxxx.supabase.co" />
        </div>
        <div className="form-field">
          <label>Anon Key</label>
          <input value={key} onChange={(e) => setKey(e.target.value)} placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..." />
        </div>
        <div className="form-row" style={{ marginTop: 12, marginBottom: 0 }}>
          <button className="btn btn-primary" onClick={saveSupabase}>保存并连接</button>
          <button className="btn btn-secondary" onClick={() => toggleSupabase(!data.settings.supabaseEnabled)}>
            {data.settings.supabaseEnabled ? '关闭同步' : '开启同步'}
          </button>
          <button className="btn btn-secondary" onClick={syncFromCloud}>从云端拉取</button>
          <button className="btn btn-secondary" onClick={syncToCloud}>手动同步</button>
        </div>
      </div>

      <div className="card">
        <div className="card-title">侧边栏排序</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {order.map((id, idx) => {
            const item = ALL_MENU.find((m) => m.id === id)
            return (
              <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, borderRadius: 12, background: 'var(--bg-soft)' }}>
                <span style={{ flex: 1 }}>{item?.label}</span>
                <button className="btn btn-sm btn-secondary" onClick={() => move(idx, -1)}>↑</button>
                <button className="btn btn-sm btn-secondary" onClick={() => move(idx, 1)}>↓</button>
              </div>
            )
          })}
        </div>
        <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={saveOrder}>保存排序</button>
      </div>
    </div>
  )
}
