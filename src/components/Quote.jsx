import { useMemo } from 'react'

const quotes = [
  { cn: '慢慢来，谁还没有一个努力的过程。', en: 'Take your time, everyone has a process of working hard.' },
  { cn: '今天的阳光，是生活给你的拥抱。', en: 'Today\'s sunshine is life\'s hug for you.' },
  { cn: '把平凡的日子，过得温柔且闪亮。', en: 'Make ordinary days gentle and shining.' },
  { cn: '你认真生活的样子，真的很美。', en: 'The way you take life seriously is truly beautiful.' },
  { cn: '每一次整理，都是一次重新出发。', en: 'Every tidying up is a fresh start.' },
  { cn: '爱自己，是终身浪漫的开始。', en: 'Loving yourself is the beginning of a lifelong romance.' },
  { cn: '小确幸，藏在每一个细节里。', en: 'Little happiness hides in every detail.' },
  { cn: '保持热爱，奔赴下一场山海。', en: 'Keep your passion and head to the next adventure.' },
  { cn: '生活明朗，万物可爱。', en: 'Life is bright and everything is lovely.' },
  { cn: '愿你眼里有光，心中有爱。', en: 'May there be light in your eyes and love in your heart.' },
]

export default function Quote() {
  const quote = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10)
    let hash = 0
    for (let i = 0; i < today.length; i++) hash = (hash * 31 + today.charCodeAt(i)) >>> 0
    return quotes[hash % quotes.length]
  }, [])

  return (
    <div className="card quote-card">
      <div className="quote-cn">“{quote.cn}”</div>
      <div className="quote-en">{quote.en}</div>
    </div>
  )
}
