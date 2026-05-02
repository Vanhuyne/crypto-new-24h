import { MarketSnapshot } from '@/lib/types'

function getColor(value: number) {
  if (value <= 25) return 'text-red-600'
  if (value <= 45) return 'text-orange-500'
  if (value <= 55) return 'text-yellow-500'
  if (value <= 75) return 'text-lime-500'
  return 'text-green-600'
}

export default function FearGreedWidget({ snapshot }: { snapshot: MarketSnapshot }) {
  return (
    <div className="bg-white rounded-xl border p-6 text-center">
      <h3 className="text-sm font-medium text-gray-500 mb-2">Fear & Greed Index</h3>
      <div className={`text-6xl font-bold ${getColor(snapshot.fear_greed)}`}>{snapshot.fear_greed}</div>
      <div className="text-lg font-medium text-gray-700 mt-1">{snapshot.fear_greed_label}</div>
      <div className="text-xs text-gray-400 mt-2">
        Cập nhật: {new Date(snapshot.recorded_at).toLocaleString('vi-VN')}
      </div>
    </div>
  )
}
