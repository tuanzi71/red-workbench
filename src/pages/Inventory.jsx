import { useState } from 'react'
import { Plus, Trash2, Package } from 'lucide-react'
import { addItem, removeItem, updateField, setData, getData } from '../store.js'
import { format, parseISO } from 'date-fns'

export default function Inventory({ data }) {
  const [showForm, setShowForm] = useState(false)
  const [expanded, setExpanded] = useState({})
  const [form, setForm] = useState({ name: '', total: '', unit: '件', price: '' })

  const handleAdd = () => {
    if (!form.name || !form.total) return
    addItem('inventory', {
      name: form.name,
      total: Number(form.total),
      remaining: Number(form.total),
      unit: form.unit || '件',
      price: Number(form.price) || 0,
      logs: [],
    })
    setForm({ name: '', total: '', unit: '件', price: '' })
    setShowForm(false)
  }

  const useItem = (item, qty = 1) => {
    setData((d) => {
      const i = d.inventory.find((x) => x.id === item.id)
      if (!i || i.remaining < qty) return d
      i.remaining -= qty
      i.logs.unshift({
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        type: 'use',
        qty,
        note: '',
      })
      return d
    })
  }

  const restock = (item, qty) => {
    const q = Number(qty)
    if (!q) return
    setData((d) => {
      const i = d.inventory.find((x) => x.id === item.id)
      if (!i) return d
      i.total += q
      i.remaining += q
      i.logs.unshift({
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        type: 'restock',
        qty: q,
        note: '',
      })
      return d
    })
  }

  const groupedLogs = (logs) => {
    const groups = {}
    logs.forEach((log) => {
      const key = format(parseISO(log.date), 'yyyy-MM-dd')
      if (!groups[key]) groups[key] = []
      groups[key].push(log)
    })
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]))
  }

  return (
    <div>
      <h1 className="page-title">家庭日用品库存消耗</h1>
      <p className="page-subtitle">记录每一件日用品的使用与补货，物尽其用。</p>

      <div className="toolbar">
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> 新增物品
        </button>
      </div>

      {data.inventory.length === 0 && (
        <div className="empty-state">
          <Package size={64} />
          <p>还没有库存物品，点击右上角添加第一个吧 ✿</p>
        </div>
      )}

      <div className="items-grid">
        {data.inventory.map((item) => {
          const percent = item.total ? Math.round((item.remaining / item.total) * 100) : 0
          const radius = 18
          const circumference = 2 * Math.PI * radius
          const groups = groupedLogs(item.logs)
          return (
            <div key={item.id} className="item-card">
              <div className="item-header">
                <div>
                  <div className="item-name">{item.name}</div>
                  <div className="item-meta">
                    剩余 {item.remaining}{item.unit} / 总量 {item.total}{item.unit}
                  </div>
                </div>
                <svg className="progress-ring" viewBox="0 0 44 44">
                  <circle cx="22" cy="22" r={radius} stroke="#F5E0E3" strokeWidth="5" fill="none" />
                  <circle
                    cx="22" cy="22" r={radius}
                    stroke={percent < 20 ? '#E57373' : '#7EC4A0'}
                    strokeWidth="5"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference - (percent / 100) * circumference}
                    transform="rotate(-90 22 22)"
                  />
                </svg>
              </div>

              <div className="item-value">
                {percent}% <small>库存</small>
              </div>

              <div className="form-row" style={{ marginTop: 12, marginBottom: 0 }}>
                <button className="btn btn-sm btn-primary" onClick={() => useItem(item, 1)}>使用 1</button>
                <input
                  type="number"
                  placeholder="补货数量"
                  className=""
                  style={{ width: 90 }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') restock(item, e.target.value)
                  }}
                />
                <button className="btn btn-sm btn-secondary" onClick={(e) => {
                  const input = e.target.closest('.form-row').querySelector('input')
                  restock(item, input.value)
                  input.value = ''
                }}>补货</button>
                <button className="btn btn-sm btn-danger" onClick={() => removeItem('inventory', item.id)}>
                  <Trash2 size={14} />
                </button>
              </div>

              {groups.length > 0 && (
                <div style={{ marginTop: 14 }}>
                  {groups.slice(0, 2).map(([date, logs]) => (
                    <div key={date} className="date-group">
                      <div
                        className="date-group-header"
                        onClick={() => setExpanded((p) => ({ ...p, [`${item.id}-${date}`]: !p[`${item.id}-${date}`] }))}
                      >
                        <span className="date-group-title">{date}</span>
                        <span className="badge badge-soft">{logs.length} 条</span>
                      </div>
                      {expanded[`${item.id}-${date}`] && (
                        <div className="date-group-content">
                          {logs.map((log) => (
                            <div key={log.id} className="item-meta">
                              {format(parseISO(log.date), 'HH:mm')} · {log.type === 'use' ? '使用' : '补货'} {log.qty}{item.unit}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">新增日用品</span>
            </div>
            <div className="modal-body">
              <div className="form-field">
                <label>物品名称</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-row">
                <div className="form-field">
                  <label>总量</label>
                  <input type="number" value={form.total} onChange={(e) => setForm({ ...form, total: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>单位</label>
                  <input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
                </div>
              </div>
              <div className="form-field">
                <label>参考单价（可选）</label>
                <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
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
