import { useState } from 'react'
import { Plus, Trash2, Heart } from 'lucide-react'
import { addItem, removeItem } from '../store.js'
import { differenceInDays, parseISO, format } from 'date-fns'

const TYPES = ['生日', '纪念日', '节日', '其他']

export default function Anniversaries({ data }) {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', date: format(new Date(), 'yyyy-MM-dd'), type: '生日', repeat: false })

  const sorted = [...data.anniversaries].sort((a, b) => {
    const da = daysUntil(a.date, a.repeat)
    const db = daysUntil(b.date, b.repeat)
    return da - db
  })

  function daysUntil(dateStr, repeat) {
    const today = new Date()
    let target = parseISO(dateStr)
    if (repeat) {
      target.setFullYear(today.getFullYear())
      if (target < today) target.setFullYear(today.getFullYear() + 1)
    }
    return differenceInDays(target, today)
  }

  const handleAdd = () => {
    if (!form.name || !form.date) return
    addItem('anniversaries', { ...form })
    setForm({ name: '', date: format(new Date(), 'yyyy-MM-dd'), type: '生日', repeat: false })
    setShowForm(false)
  }

  return (
    <div>
      <h1 className="page-title">家庭纪念日提醒</h1>
      <p className="page-subtitle">记住每一个值得被纪念的日子。</p>

      <div className="toolbar">
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> 新增纪念日
        </button>
      </div>

      {data.anniversaries.length === 0 && (
        <div className="empty-state">
          <Heart size={64} />
          <p>还没有纪念日，添加第一个温馨时刻吧 ✿</p>
        </div>
      )}

      <div className="items-grid">
        {sorted.map((item) => {
          const days = daysUntil(item.date, item.repeat)
          const isPast = days < 0
          return (
            <div key={item.id} className="item-card" style={{ borderLeft: '5px solid var(--primary)' }}>
              <div className="item-header">
                <div>
                  <div className="item-name">{item.name}</div>
                  <div className="item-meta">{item.type} · {item.date} {item.repeat && '（每年重复）'}</div>
                </div>
                <div className="item-value" style={{ fontSize: 28 }}>
                  {isPast ? Math.abs(days) : days}
                  <small style={{ fontSize: 12, marginLeft: 4 }}>{isPast ? '天前' : '天后'}</small>
                </div>
              </div>
              <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className={`badge ${isPast ? 'badge-secondary' : days <= 7 ? 'badge-warning' : 'badge-success'}`}>
                  {isPast ? '已过去' : days <= 7 ? '即将到来' : '还有时间'}
                </span>
                <button className="btn btn-sm btn-danger" onClick={() => removeItem('anniversaries', item.id)}>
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
              <span className="modal-title">新增纪念日</span>
            </div>
            <div className="modal-body">
              <div className="form-field">
                <label>名称</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-row">
                <div className="form-field">
                  <label>日期</label>
                  <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>类型</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    {TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={form.repeat}
                  onChange={(e) => setForm({ ...form, repeat: e.target.checked })}
                />
                每年重复
              </label>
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
