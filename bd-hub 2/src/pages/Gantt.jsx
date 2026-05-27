// pages/Gantt.jsx
import { useMemo } from 'react'
import { useStore } from '../store/useStore.js'
import { estadoBadge } from '../lib/helpers.js'
import Badge from '../components/Badge.jsx'

const RANGE_START = new Date('2025-05-01')
const RANGE_END   = new Date('2025-09-30')
const TOTAL_DAYS  = Math.ceil((RANGE_END - RANGE_START) / 86400000)

// Months in range
const MONTHS = []
let cur = new Date(RANGE_START)
while (cur <= RANGE_END) {
  MONTHS.push({ year: cur.getFullYear(), month: cur.getMonth() })
  cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1)
}

const MONTH_LABELS = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic']

function dayOffset(date) {
  return Math.max(0, Math.ceil((new Date(date) - RANGE_START) / 86400000))
}

function barColor(estado) {
  return estado === 'Completado' || estado === 'Casi Completo' ? 'bg-green-400'
       : estado === 'On Track'   || estado === 'En Progreso'  ? 'bg-blue-400'
       : estado === 'En Riesgo'                               ? 'bg-amber-400'
       : estado === 'Retrasado'                               ? 'bg-red-400'
       : 'bg-gray-300'
}

export default function Gantt() {
  const { projects } = useStore()
  const today = useMemo(() => new Date(), [])
  const todayOffset = Math.min(TOTAL_DAYS, Math.max(0, Math.ceil((today - RANGE_START) / 86400000)))

  // Month column widths (proportional)
  const monthWidths = MONTHS.map(({ year, month }) => {
    const start = Math.max(0, dayOffset(new Date(year, month, 1).toISOString().slice(0,10)))
    const end   = Math.min(TOTAL_DAYS, dayOffset(new Date(year, month + 1, 0).toISOString().slice(0,10)) + 1)
    return ((end - start) / TOTAL_DAYS * 100).toFixed(2)
  })

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-lg font-semibold text-gray-800">Gantt — Mayo a Sep 2025</h1>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span className="flex items-center gap-1"><span className="w-3 h-1.5 rounded bg-blue-400 inline-block"/>En Progreso</span>
          <span className="flex items-center gap-1"><span className="w-3 h-1.5 rounded bg-green-400 inline-block"/>Completado</span>
          <span className="flex items-center gap-1"><span className="w-3 h-1.5 rounded bg-amber-400 inline-block"/>En Riesgo</span>
          <span className="flex items-center gap-1"><span className="w-3 h-1.5 rounded bg-red-400 inline-block"/>Retrasado</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Month header */}
        <div className="flex border-b border-gray-100">
          <div className="w-52 shrink-0 px-4 py-2 text-xs font-semibold text-gray-400 border-r border-gray-100">Proyecto</div>
          <div className="flex-1 flex relative">
            {MONTHS.map(({ month }, i) => (
              <div key={i} style={{ width: `${monthWidths[i]}%` }}
                className="text-center text-xs font-semibold text-gray-400 py-2 border-r border-gray-100 last:border-0">
                {MONTH_LABELS[month]}
              </div>
            ))}
          </div>
        </div>

        {/* Rows */}
        {projects.map(p => {
          const startOff = dayOffset(p.inicio || '2025-05-01')
          const endOff   = dayOffset(p.deadline || '2025-09-30')
          const left     = (startOff / TOTAL_DAYS * 100).toFixed(2)
          const width    = (Math.max(1, endOff - startOff) / TOTAL_DAYS * 100).toFixed(2)

          return (
            <div key={p.id} className="flex border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
              {/* Label */}
              <div className="w-52 shrink-0 px-4 py-3 border-r border-gray-100">
                <div className="text-xs font-mono text-gray-400">{p.id}</div>
                <div className="text-sm font-medium text-gray-700 leading-tight truncate">{p.nombre}</div>
                <div className="text-xs text-gray-400">{p.pm}</div>
              </div>

              {/* Bar area */}
              <div className="flex-1 relative py-3 px-2">
                {/* Grid lines */}
                <div className="absolute inset-0 flex pointer-events-none">
                  {MONTHS.map((_, i) => (
                    <div key={i} style={{ width: `${monthWidths[i]}%` }} className="border-r border-gray-100 last:border-0" />
                  ))}
                </div>

                {/* Today line */}
                <div
                  className="absolute top-0 bottom-0 w-px bg-red-400 z-10 pointer-events-none"
                  style={{ left: `${(todayOffset / TOTAL_DAYS * 100).toFixed(2)}%` }}
                />

                {/* Project bar */}
                <div
                  className={`absolute top-1/2 -translate-y-1/2 h-6 rounded-full flex items-center px-2 ${barColor(p.estado)} bg-opacity-80 shadow-sm`}
                  style={{ left: `${left}%`, width: `${width}%` }}
                  title={`${p.inicio} → ${p.deadline}`}
                >
                  <div className="bg-white/40 rounded-full h-1.5 flex-1 overflow-hidden">
                    <div className="h-full bg-white/80 rounded-full" style={{ width: `${p.avance}%` }} />
                  </div>
                  <span className="text-white text-xs font-medium ml-1.5 shrink-0">{p.avance}%</span>
                </div>
              </div>
            </div>
          )
        })}

        {projects.length === 0 && (
          <div className="px-4 py-8 text-center text-sm text-gray-400">Sin proyectos para mostrar.</div>
        )}
      </div>

      <p className="text-xs text-gray-400 mt-3 text-center">
        La línea roja indica la fecha de hoy. Las barras muestran duración y progreso de cada proyecto.
      </p>
    </div>
  )
}
