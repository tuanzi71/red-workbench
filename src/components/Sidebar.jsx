import {
  Home,
  Package,
  Wallet,
  TrendingDown,
  Shirt,
  CalendarClock,
  Heart,
  Wifi,
  WifiOff,
  CloudSync,
  Settings,
} from 'lucide-react'
import { getOnlineStatus, toggleSupabase, getData } from '../store.js'
import { useEffect, useState } from 'react'

const baseItems = [
  { id: 'dashboard', label: '桌面', icon: Home },
  { id: 'inventory', label: '日用品库存', icon: Package },
  { id: 'money', label: '零钱管理', icon: Wallet },
  { id: 'assets', label: '资产价值', icon: TrendingDown },
  { id: 'clothes', label: '服饰管理', icon: Shirt },
  { id: 'expiry', label: '保质期', icon: CalendarClock },
  { id: 'anniversaries', label: '纪念日', icon: Heart },
  { id: 'settings', label: '设置', icon: Settings },
]

export default function Sidebar({ active, onChange }) {
  const [status, setStatus] = useState(getOnlineStatus())
  const [data, setData] = useState(getData())

  useEffect(() => {
    const timer = setInterval(() => {
      setStatus(getOnlineStatus())
      setData(getData())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const settingsItem = baseItems.find((i) => i.id === 'settings')
  const orderedMain = data.sidebarOrder
    ? data.sidebarOrder.map((id) => baseItems.find((i) => i.id === id)).filter(Boolean)
    : baseItems.filter((i) => i.id !== 'dashboard' && i.id !== 'settings')

  const ordered = [baseItems[0], ...orderedMain, settingsItem]

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">红</div>
        <div className="sidebar-title">
          红工作台
          <span>RED WORKBENCH</span>
        </div>
      </div>

      <div
        className={`sync-badge ${status.online ? 'online' : 'offline'}`}
        onClick={() => toggleSupabase(!data.settings.supabaseEnabled)}
        title={data.settings.supabaseEnabled ? '点击关闭云端同步' : '点击开启云端同步'}
      >
        {status.online ? <Wifi size={12} /> : <WifiOff size={12} />}
        {data.settings.supabaseEnabled
          ? status.syncStatus === 'syncing'
            ? '同步中'
            : status.online
              ? '云端已连接'
              : '离线缓存'
          : '本地模式'}
        <CloudSync size={12} />
      </div>

      <nav className="nav-list">
        {ordered.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              className={`nav-item ${active === item.id ? 'active' : ''}`}
              onClick={() => onChange(item.id)}
            >
              <span className="icon">
                <Icon size={16} strokeWidth={2.2} />
              </span>
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      <div className="sidebar-footer">
        数据自动保存 · {data.settings.mode === 'daily' ? '每日重置' : '累积记录'}
      </div>
    </aside>
  )
}
