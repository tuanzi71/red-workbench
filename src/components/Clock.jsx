import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'

export default function Clock() {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="card clock-card">
      <div className="clock-time">{format(now, 'HH:mm')}</div>
      <div className="clock-date">
        {format(now, 'yyyy年MM月dd日 EEEE', { locale: zhCN })}
      </div>
    </div>
  )
}
