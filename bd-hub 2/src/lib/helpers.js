// lib/helpers.js

export function estadoBadge(estado) {
  const map = {
    'On Track':      'bg-green-100 text-green-700',
    'En Progreso':   'bg-blue-100 text-blue-700',
    'En Riesgo':     'bg-amber-100 text-amber-700',
    'Casi Completo': 'bg-teal-100 text-teal-700',
    'Retrasado':     'bg-red-100 text-red-700',
    'Completado':    'bg-gray-100 text-gray-600',
    'Pendiente':     'bg-slate-100 text-slate-600',
    'Vencida':       'bg-red-200 text-red-800',
    'Cancelado':     'bg-gray-200 text-gray-500',
  }
  return map[estado] || 'bg-gray-100 text-gray-500'
}

export function prioridadBadge(p) {
  return p === 'Alta'   ? 'bg-red-100 text-red-700'
       : p === 'Media'  ? 'bg-amber-100 text-amber-700'
       : p === 'Baja'   ? 'bg-green-100 text-green-700'
       : 'bg-gray-100 text-gray-500'
}

export function nivelBadge(n) {
  return n === 'Alto'  ? 'bg-red-100 text-red-700'
       : n === 'Medio' ? 'bg-amber-100 text-amber-700'
       : 'bg-green-100 text-green-700'
}

export function milestoneBadge(estado) {
  return estado === 'Urgente'    ? 'bg-red-100 text-red-700'
       : estado === 'Proximo'    ? 'bg-amber-100 text-amber-700'
       : estado === 'Planificado'? 'bg-blue-100 text-blue-700'
       : 'bg-gray-100 text-gray-500'
}

export function progressColor(pct) {
  if (pct >= 80) return 'bg-green-500'
  if (pct >= 50) return 'bg-blue-500'
  if (pct >= 25) return 'bg-amber-500'
  return 'bg-red-500'
}

export function diasRestantes(deadline) {
  if (!deadline) return null
  const diff = Math.ceil((new Date(deadline) - new Date()) / 86400000)
  return diff
}

export function fmt(n) {
  return typeof n === 'number'
    ? n.toLocaleString('es-MX', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
    : '$0'
}
