import { useState } from 'react'
import { Plus, Trash2, TrendingDown } from 'lucide-react'
import { addItem, removeItem, updateField } from '../store.js'
import { differenceInDays, parseISO, format } from 'date-fns'

const CATEGORIES = ['日用', '数码', '家电', '交通', '服饰', '其他']

export default function Assets({ data }) {
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState('全部')
  const [form, setForm] = useState({ name: '', price: '', category: '日用', boughtAt: format(new Date(), 'yyyy-MM-dd'), icon: '💎' })

  const totalValue = data.assets.reduce((s, i) => s + (Number(i.price) || 0), 0)
  const totalDaily = data.assets.reduce((s, i) => s + dailyCost(i), 0)

  function dailyCost(item) {
    const days = Math.max(1, differenceInDays(new Date(), parseISO(item.boughtAt)))
    return (Number(item.price) || 0) / days
  }

  const filtered = filter === '全部' ? data.assets : data.assets.filter((i) => i.category === filter)

  const handleAdd = () => {
    if (!form.name || !form.price || !form.boughtAt) return
    addItem('assets', {
      name: form.name,
      price: Number(form.price),
      category: form.category,
      boughtAt: form.boughtAt,
      icon: form.icon,
    })
    setForm({ name: '', price: '', category: '日用', boughtAt: format(new Date(), 'yyyy-MM-dd'), icon: '💎' })
    setShowForm(false)
  }

  return (
    <div>
      <h1 className="page-title">家庭资产使用价值平均</h1>
      <p className="page-subtitle">把每笔消费换算成日均成本，越用越划算。</p>

      <div className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 16 }}>
        <div>
          <div className="item-meta">总资产价值</div>
          <div className="item-value">¥{totalValue.toFixed(2)}</div>
        </div>
        <div>
          <div className="item-meta">日均成本合计</div>
          <div className="item-value">¥{totalDaily.toFixed(2)}</div>
        </div>
        <div>
          <div className="item-meta">资产数量</div>
          <div className="item-value">{data.assets.length} <small>件</small></div>
        </div>
      </div>

      <div className="toolbar">
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> 新增资产
        </button>
        <div className="mode-toggle">
          {['全部', ...CATEGORIES].map((c) => (
            <button key={c} className={filter === c ? 'active' : ''} onClick={() => setFilter(c)}>{c}</button>
          ))}
        </div>
      </div>

      {data.assets.length === 0 && (
        <div className="empty-state">
          <TrendingDown size={64} />
          <p>还没有资产记录，添加第一个大件吧 ✿</p>
        </div>
      )}

      <div className="items-grid">
        {filtered.map((item) => {
          const days = differenceInDays(new Date(), parseISO(item.boughtAt))
          const daily = dailyCost(item)
          return (
            <div key={item.id} className="item-card">
              <div className="item-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ fontSize: 32 }}>{item.icon}</div>
                  <div>
                    <div className="item-name">{item.name}</div>
                    <div className="item-meta">{item.category} · 已使用 {Math.max(0, days)} 天</div>
                  </div>
                </div>
                <button className="btn btn-sm btn-danger" onClick={() => removeItem('assets', item.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="item-value">¥{daily.toFixed(2)} <small>/ 日</small></div>
              <div className="item-meta">购入价 ¥{Number(item.price).toFixed(2)} · {item.boughtAt}</div>
            </div>
          )
        })}
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">新增资产</span>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-field">
                  <label>名称</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>图标</label>
                  <input value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-field">
                  <label>购入价格</label>
                  <input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>分类</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-field">
                <label>购买日期</label>
                <input type="date" value={form.boughtAt} onChange={(e) => setForm({ ...form, boughtAt: e.target.value })} />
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
