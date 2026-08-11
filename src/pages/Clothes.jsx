import { useState } from 'react'
import { Plus, Trash2, Shirt } from 'lucide-react'
import { addItem, removeItem } from '../store.js'

const CATEGORIES = ['上衣', '下装', '外套', '裙装', '鞋履', '配饰', '其他']
const SEASONS = ['春', '夏', '秋', '冬', '四季']
const COLORS = ['黑', '白', '灰', '棕', '红', '粉', '蓝', '绿', '黄', '其他']

export default function Clothes({ data }) {
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState('全部')
  const [form, setForm] = useState({ name: '', category: '上衣', season: '四季', color: '黑', location: '', price: '' })

  const total = data.clothes.length
  const byCategory = {}
  data.clothes.forEach((i) => { byCategory[i.category] = (byCategory[i.category] || 0) + 1 })

  const filtered = filter === '全部' ? data.clothes : data.clothes.filter((i) => i.category === filter)

  const handleAdd = () => {
    if (!form.name) return
    addItem('clothes', { ...form, price: Number(form.price) || 0 })
    setForm({ name: '', category: '上衣', season: '四季', color: '黑', location: '', price: '' })
    setShowForm(false)
  }

  return (
    <div>
      <h1 className="page-title">家庭服饰数量管理</h1>
      <p className="page-subtitle">电子衣橱，穿出每一天的心情。</p>

      <div className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: 12 }}>
        {CATEGORIES.map((c) => (
          <div key={c} style={{ textAlign: 'center', padding: 10, borderRadius: 14, background: 'var(--bg-soft)' }}>
            <div className="item-value">{byCategory[c] || 0}</div>
            <div className="item-meta">{c}</div>
          </div>
        ))}
      </div>

      <div className="toolbar">
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> 新增服饰
        </button>
        <div className="mode-toggle">
          {['全部', ...CATEGORIES].map((c) => (
            <button key={c} className={filter === c ? 'active' : ''} onClick={() => setFilter(c)}>{c}</button>
          ))}
        </div>
      </div>

      {data.clothes.length === 0 && (
        <div className="empty-state">
          <Shirt size={64} />
          <p>衣橱还是空的，添加第一件单品吧 ✿</p>
        </div>
      )}

      <div className="items-grid">
        {filtered.map((item) => (
          <div key={item.id} className="item-card">
            <div className="item-header">
              <div className="item-name">{item.name}</div>
              <button className="btn btn-sm btn-danger" onClick={() => removeItem('clothes', item.id)}>
                <Trash2 size={14} />
              </button>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
              <span className="badge badge-soft">{item.category}</span>
              <span className="badge badge-soft">{item.season}</span>
              <span className="badge badge-soft">{item.color}</span>
            </div>
            <div className="item-meta">{item.location || '未指定位置'}</div>
            {item.price > 0 && <div className="item-value">¥{Number(item.price).toFixed(2)}</div>}
          </div>
        ))}
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">新增服饰</span>
            </div>
            <div className="modal-body">
              <div className="form-field">
                <label>名称</label>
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
                  <label>季节</label>
                  <select value={form.season} onChange={(e) => setForm({ ...form, season: e.target.value })}>
                    {SEASONS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-field">
                  <label>颜色</label>
                  <select value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })}>
                    {COLORS.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-field">
                  <label>价格</label>
                  <input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                </div>
              </div>
              <div className="form-field">
                <label>收纳位置</label>
                <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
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
