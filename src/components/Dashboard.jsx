import Clock from './Clock.jsx'
import CheckIn from './CheckIn.jsx'
import Quote from './Quote.jsx'

export default function Dashboard({ data }) {
  return (
    <div style={{ position: 'relative' }}>
      <svg className="flower" style={{ top: -10, right: 40, width: 80, height: 80, opacity: 0.18 }} viewBox="0 0 100 100">
        <path d="M50 20 Q60 5 70 20 Q85 15 80 30 Q95 40 80 50 Q85 65 70 60 Q60 75 50 60 Q40 75 30 60 Q15 65 20 50 Q5 40 20 30 Q15 15 30 20 Q40 5 50 20" fill="#E88C9A"/>
        <circle cx="50" cy="42" r="8" fill="#FFF8F8"/>
      </svg>
      <h1 className="page-title">桌面</h1>
      <p className="page-subtitle">今天也是温柔有序的一天 ✿</p>
      <div className="dashboard-grid">
        <Clock />
        <CheckIn data={data} />
        <Quote />
      </div>
    </div>
  )
}
