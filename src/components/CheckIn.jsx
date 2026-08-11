import { format, startOfWeek, addDays, isSameDay } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { toggleCheckIn } from '../store.js'

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']

export default function CheckIn({ data }) {
  const today = new Date()
  const start = startOfWeek(today, { weekStartsOn: 1 })
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i))
  const checkedCount = Object.values(data.checkIn).filter(Boolean).length

  return (
    <div className="card checkin-card">
      <div className="checkin-header">
        <span className="checkin-title">每日打卡</span>
        <span className="checkin-count">累计 {checkedCount} 天</span>
      </div>
      <div className="checkin-grid">
        {days.map((day, idx) => {
          const dateKey = format(day, 'yyyy-MM-dd')
          const isToday = isSameDay(day, today)
          const checked = !!data.checkIn[dateKey]
          return (
            <button
              key={dateKey}
              className={`checkin-day ${checked ? 'checked' : ''} ${isToday ? 'today' : ''}`}
              onClick={() => toggleCheckIn(dateKey)}
              title={dateKey}
            >
              {WEEKDAYS[idx]}
              <span style={{ fontSize: 10, opacity: 0.8 }}>{format(day, 'd')}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
