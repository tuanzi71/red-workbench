import { useState } from 'react'
import { Plus, Trash2, Wallet } from 'lucide-react'
import { addItem, removeItem, setData } from '../store.js'
import { format, parseISO } from 'date-fns'

const TYPES = ['现金', '微信', '支付宝', '公交卡', '购物卡', '其他']

export default function Money({ data }) {
  const [showForm, setShowForm] = useState(false)
  const [expanded, setExpanded] = useState({})
  const [form, setForm] = useState({ name: '', amount: '', type: '现金' })

  const total = data.money.reduce((sum, i) => sum + (Number(i.amount) || 0), 0)

  const handleAdd = () => {
    if (!form.name || !form.amount) return
    addItem('money', {
      name: form.name,
      amount: Number(form.amount),
      type: form.type,
    })
    setForm({ name: '', amount: '', type: '现金' })
    setShowForm(false)
  }

  const grouped = () => {
    const groups = {}
    data.money.forEach((item) => {
      const key = format(parseISO(item.createdAt), 'yyyy-MM-dd')
      if (!groups[key]) groups[key] = []
      groups[key].push(item)
    })
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]))
  }

  return (
    <div>
      <h1 className="page-title">家庭零钱数量管理</h1>
      <p className="page-subtitle">零散钱款集中记录，心里更有数。</p>

      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div className="item-meta">当前零钱总额</div>
          <div className="item-value" style={{ fontSize: 32, marginTop: 4 }}>¥{total.toFixed(2)}</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> 记一笔
        </button>
      </div>

      {data.money.length === 0 && (
        <div className="empty-state">
          <Wallet size={64} />
          <p>还没有零钱记录，添加第一笔吧 ✿</p>
        </div>
      )}

      {grouped().map(([date, items]) => (
        <div key={date} className="date-group">
          <div
            className="date-group-header"
            onClick={() => setExpanded((p) => ({ ...p, [date]: !p[date] }))}
          >
            <span className="date-group-title">{date}</span>
            <span className="badge badge-soft">{items.length} 笔</span>
          </div>
          {expanded[date] && (
            <div className="date-group-content">
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>名称</th>
                      <th>类型</th>
                      <th>金额</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.id}>
                        <td>{item.name}</td>
                        <td><span className="badge badge-soft">{item.type}</span></td>
                        <td className="item-value">¥{Number(item.amount).toFixed(2)}</td>
                        <td>
                          <button className="btn btn-sm btn-danger" onClick={() => removeItem('money', item.id)}>
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ))}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">记一笔零钱</span>
            </div>
            <div className="modal-body">
              <div className="form-field">
                <label>名称 / 用途</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-row">
                <div className="form-field">
                  <label>金额</label>
                  <input type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>类型</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    {TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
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
