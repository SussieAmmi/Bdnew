// components/ProgressBar.jsx
import { progressColor } from '../lib/helpers.js'

export default function ProgressBar({ value = 0, showLabel = false, height = 'h-2' }) {
  const pct = Math.min(100, Math.max(0, value))
  return (
    <div className="flex items-center gap-2 w-full">
      <div className={`flex-1 bg-gray-100 rounded-full overflow-hidden ${height}`}>
        <div
          className={`${height} rounded-full transition-all duration-500 ${progressColor(pct)}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && <span className="text-xs font-medium text-gray-600 w-9 text-right">{pct}%</span>}
    </div>
  )
}
