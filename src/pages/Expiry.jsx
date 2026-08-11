import { useState } from 'react'
import { Plus, Trash2, CalendarClock } from 'lucide-react'
import { addItem, removeItem } from '../store.js'
import { differenceInDays, parseISO, format, isPast } from 'date-fns'

const CATEGORIES = ['护肤', '彩妆', '食品', '药品', '日用品', '其他']

export default function Expiry({ data }) {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', category: '护肤', expiryDate: format(new Date(), 'yyyy-MM-dd'), qty: 1, openedAt: '' })

  const sorted = [...data.expiry].sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate))

  function status(item) {
    const days = differenceInDays(parseISO(item.expiryDate), new Date())
    if (days < 0) return { label: '已过期', type: 'danger' }
    if (days <= 30) return { label: `${days} 天后过期`, type: 'warning' }
    return { label: `${days} 天后过期`, type: 'success' }
  }

  function percent(item) {
    const totalDays = differenceInDays(parseISO(item.expiryDate), parseISO(item.openedAt || item.expiryDate)) || 365
    const remaining = differenceInDays(parseISO(item.expiryDate), new Date())
    return Math.max(0, Math.min(100, Math.round((remaining / totalDays) * 100)))
  }

  const handleAdd = () => {
    if (!form.name || !form.expiryDate) return
    addItem('expiry', { ...form, qty: Number(form.qty) || 1 })
    setForm({ name: '', category: '护肤', expiryDate: format(new Date(), 'yyyy-MM-dd'), qty: 1, openedAt: '' })
    setShowForm(false)
  }

  return (
    <div>
      <h1 className="page-title">家庭商品保质期情况</h1>
      <p className="page-subtitle">临期提醒，安心使用每一件囤货。</p>

      <div className="toolbar">
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> 新增商品
        </button>
      </div>

      {data.expiry.length === 0 && (
        <div className="empty-state">
          <CalendarClock size={64} />
          <p>还没有保质期记录，添加第一件商品吧 ✿</p>
        </div>
      )}

      <div className="items-grid">
        {sorted.map((item) => {
          const s = status(item)
          const p = percent(item)
          const radius = 18
          const circumference = 2 * Math.PI * radius
          return (
            <div key={item.id} className="item-card">
              <div className="item-header">
                <div>
                  <div className="item-name">{item.name}</div>
                  <div className="item-meta">{item.category} · 剩余 {item.qty} 件</div>
                </div>
                <svg className="progress-ring" viewBox="0 0 44 44">
                  <circle cx="22" cy="22" r={radius} stroke="#F5E0E3" strokeWidth="5" fill="none" />
                  <circle
                    cx="22" cy="22" r={radius}
                    stroke={s.type === 'danger' ? '#E57373' : s.type === 'warning' ? '#F2C166' : '#7EC4A0'}
                    strokeWidth="5"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference - (p / 100) * circumference}
                    transform="rotate(-90 22 22)"
                  />
                </svg>
              </div>
              <div className="item-value">{s.label}</div>
              <div className="item-meta">过期日期 {item.expiryDate}</div>
              {item.openedAt && <div className="item-meta">开封日 {item.openedAt}</div>}
              <div style={{ marginTop: 10, display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-sm btn-danger" onClick={() => removeItem('expiry', item.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">新增保质期商品</span>
            </div>
            <div className="modal-body">
              <div className="form-field">
                <label>商品名称</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-row">
                <div className="form-field">
                  <label>分类</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-field">
                  <label>数量</label>
                  <input type="number" value={form.qty} onChange={(e) => setForm({ ...form, qty: e.target.value })} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-field">
                  <label>过期日期</label>
                  <input type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>开封日期（可选）</label>
                  <input type="date" value={form.openedAt} onChange={(e) => setForm({ ...form, openedAt: e.target.value })} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowForm(false)}>取消</button>
              <button className="btn btn-primary" onClick={handleAdd}>保存</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
