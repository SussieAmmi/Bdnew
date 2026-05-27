// pages/Dashboard.jsx
import { useState } from 'react'
import { useStore } from '../store/useStore.js'
import { estadoBadge, prioridadBadge, nivelBadge, milestoneBadge, progressColor, fmt, diasRestantes } from '../lib/helpers.js'
import Badge from '../components/Badge.jsx'
import ProgressBar from '../components/ProgressBar.jsx'
import Modal from '../components/Modal.jsx'
import Confirm from '../components/Confirm.jsx'
import { Plus, X, AlertTriangle, Users } from 'lucide-react'

// ── KPI Card ──────────────────────────────────────────────────────────────
function KpiCard({ title, value, sub, subColor = 'text-gray-500' }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
      <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{title}</div>
      <div className="text-3xl font-bold text-gray-900">{value}</div>
      {sub && <div className={`text-xs mt-1 ${subColor}`}>{sub}</div>}
    </div>
  )
}

// ── Milestone form ────────────────────────────────────────────────────────
const EMPTY_MS = { proj_id: '', fecha: '', desc: '', responsable: '', estado: 'Planificado' }

function MilestoneForm({ projects, initial, onSave, onClose }) {
  const [form, setForm] = useState(initial || EMPTY_MS)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  return (
    <form onSubmit={e => { e.preventDefault(); onSave(form) }} className="space-y-3">
      <select value={form.proj_id} onChange={e => set('proj_id', e.target.value)} required className="input w-full">
        <option value="">— Proyecto —</option>
        {projects.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
      </select>
      <input type="date" value={form.fecha} onChange={e => set('fecha', e.target.value)} required className="input w-full" />
      <input placeholder="Descripción" value={form.desc} onChange={e => set('desc', e.target.value)} required className="input w-full" />
      <input placeholder="Responsable" value={form.responsable} onChange={e => set('responsable', e.target.value)} className="input w-full" />
      <select value={form.estado} onChange={e => set('estado', e.target.value)} className="input w-full">
        {['Urgente','Proximo','Planificado','Completado'].map(s => <option key={s}>{s}</option>)}
      </select>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
        <button type="submit" className="btn-primary">Guardar</button>
      </div>
    </form>
  )
}

// ── Risk form ─────────────────────────────────────────────────────────────
const EMPTY_RISK = { proj_id: '', nivel: 'Alto', desc: '', owner: '', accion: '', estado: 'Abierto' }

function RiskForm({ projects, initial, onSave, onClose }) {
  const [form, setForm] = useState(initial || EMPTY_RISK)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  return (
    <form onSubmit={e => { e.preventDefault(); onSave(form) }} className="space-y-3">
      <select value={form.proj_id} onChange={e => set('proj_id', e.target.value)} required className="input w-full">
        <option value="">— Proyecto —</option>
        {projects.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
      </select>
      <select value={form.nivel} onChange={e => set('nivel', e.target.value)} className="input w-full">
        {['Alto','Medio','Bajo'].map(s => <option key={s}>{s}</option>)}
      </select>
      <input placeholder="Descripción del riesgo" value={form.desc} onChange={e => set('desc', e.target.value)} required className="input w-full" />
      <input placeholder="Owner" value={form.owner} onChange={e => set('owner', e.target.value)} className="input w-full" />
      <input placeholder="Acción de mitigación" value={form.accion} onChange={e => set('accion', e.target.value)} className="input w-full" />
      <select value={form.estado} onChange={e => set('estado', e.target.value)} className="input w-full">
        {['Abierto','En Mitigación','Cerrado'].map(s => <option key={s}>{s}</option>)}
      </select>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
        <button type="submit" className="btn-primary">Guardar</button>
      </div>
    </form>
  )
}

// ── Main Dashboard ────────────────────────────────────────────────────────
export default function Dashboard() {
  const { projects, tasks, milestones, risks, addMilestone, deleteMilestone, addRisk, deleteRisk } = useStore()

  const [msModal, setMsModal]       = useState(false)
  const [riskModal, setRiskModal]   = useState(false)
  const [delMs, setDelMs]           = useState(null)
  const [delRisk, setDelRisk]       = useState(null)

  // KPIs
  const active   = projects.filter(p => p.estado !== 'Completado' && p.estado !== 'Cancelado').length
  const onTrack  = projects.filter(p => p.estado === 'On Track').length
  const total    = tasks.length
  const vencidas = tasks.filter(t => t.estado === 'Vencida').length
  const done     = tasks.filter(t => t.estado === 'Completado').length
  const enRiesgo = projects.filter(p => p.estado === 'En Riesgo' || p.estado === 'Retrasado').length
  const budgetTotal = projects.reduce((s, p) => s + (p.budget || 0), 0)
  const comprometido = projects.reduce((s, p) => s + (p.comprometido || 0), 0)
  const commitPct = budgetTotal ? Math.round(comprometido / budgetTotal * 100) : 0

  // Workload by person
  const wl = {}
  tasks.filter(t => t.estado !== 'Completado').forEach(t => {
    if (!t.responsable) return
    wl[t.responsable] = (wl[t.responsable] || 0) + 1
  })
  const workload = Object.entries(wl).sort((a, b) => b[1] - a[1])

  const sorted = [...milestones].sort((a, b) => a.fecha?.localeCompare(b.fecha))

  return (
    <div className="p-6 space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <KpiCard title="Proyectos Activos"  value={active}    sub={`● ${onTrack} on track`} subColor="text-green-600" />
        <KpiCard title="Tareas Totales"     value={total}     sub={vencidas ? `● ${vencidas} vencidas` : 'Sin vencidas'} subColor={vencidas ? 'text-red-500' : 'text-gray-400'} />
        <KpiCard title="Completadas"        value={done}      sub={`${total ? Math.round(done/total*100) : 0}% del total`} />
        <KpiCard title="Budget Total"       value={fmt(budgetTotal)} sub={`${commitPct}% comprometido`} subColor="text-amber-600" />
        <KpiCard title="En Riesgo"          value={enRiesgo}  sub="proyectos requieren atención" subColor="text-amber-600" />
      </div>

      {/* Portfolio Health + Milestones */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Portfolio Health */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Portfolio Health</h2>
          <div className="space-y-4">
            {projects.map(p => (
              <div key={p.id}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-gray-100 text-gray-500 font-mono px-1.5 py-0.5 rounded">{p.id}</span>
                    <span className="text-sm font-medium text-gray-800">{p.nombre}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge label={p.estado} className={estadoBadge(p.estado)} />
                    <span className="text-sm font-semibold text-gray-700">{p.avance}%</span>
                  </div>
                </div>
                <ProgressBar value={p.avance} />
                <div className="text-xs text-gray-400 mt-0.5">PM: {p.pm} · {p.deadline}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Milestones */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-700">Próximos Milestones</h2>
            <button onClick={() => setMsModal(true)} className="btn-icon"><Plus size={14} /> Agregar</button>
          </div>
          <div className="space-y-2">
            {sorted.slice(0, 6).map(m => {
              const proj = projects.find(p => p.id === m.proj_id)
              return (
                <div key={m.id} className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-gray-50 group">
                  <Badge label={m.estado} className={`${milestoneBadge(m.estado)} shrink-0 mt-0.5`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-800 truncate">{m.desc}</div>
                    <div className="text-xs text-gray-400">{proj?.nombre} · {m.fecha} · {m.responsable}</div>
                  </div>
                  <button
                    onClick={() => setDelMs(m.id)}
                    className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all"
                  >
                    <X size={14} />
                  </button>
                </div>
              )
            })}
            {milestones.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Sin milestones registrados</p>}
          </div>
        </div>
      </div>

      {/* Risk Register + Team Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Register */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle size={15} className="text-amber-500" />
              <h2 className="text-sm font-semibold text-gray-700">Risk Register</h2>
            </div>
            <button onClick={() => setRiskModal(true)} className="btn-icon"><Plus size={14} /> Agregar</button>
          </div>
          <div className="space-y-2">
            {risks.map(r => {
              const proj = projects.find(p => p.id === r.proj_id)
              return (
                <div key={r.id} className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-gray-50 group">
                  <Badge label={r.nivel} className={`${nivelBadge(r.nivel)} shrink-0 mt-0.5`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-800">{r.desc}</div>
                    <div className="text-xs text-gray-400">{proj?.nombre} · {r.owner}</div>
                    {r.accion && <div className="text-xs text-indigo-500 mt-0.5">↪ {r.accion}</div>}
                  </div>
                  <div className="flex items-center gap-1">
                    <Badge label={r.estado} className="bg-gray-100 text-gray-500 text-xs" />
                    <button
                      onClick={() => setDelRisk(r.id)}
                      className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
              )
            })}
            {risks.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Sin riesgos registrados</p>}
          </div>
        </div>

        {/* Team Workload */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <Users size={15} className="text-indigo-500" />
            <h2 className="text-sm font-semibold text-gray-700">Team Workload</h2>
          </div>
          <div className="space-y-3">
            {workload.map(([person, count]) => (
              <div key={person} className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold flex items-center justify-center shrink-0">
                  {person[0]}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-700 font-medium">{person}</span>
                    <span className="text-gray-400">{count} tareas</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5">
                    <div
                      className="h-1.5 rounded-full bg-indigo-500 transition-all"
                      style={{ width: `${Math.min(100, count / (workload[0]?.[1] || 1) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
            {workload.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Sin tareas activas</p>}
          </div>
        </div>
      </div>

      {/* Modals */}
      {msModal && (
        <Modal title="Agregar Milestone" onClose={() => setMsModal(false)}>
          <MilestoneForm
            projects={projects}
            onSave={async (data) => { await addMilestone(data); setMsModal(false) }}
            onClose={() => setMsModal(false)}
          />
        </Modal>
      )}
      {riskModal && (
        <Modal title="Agregar Riesgo" onClose={() => setRiskModal(false)}>
          <RiskForm
            projects={projects}
            onSave={async (data) => { await addRisk(data); setRiskModal(false) }}
            onClose={() => setRiskModal(false)}
          />
        </Modal>
      )}
      {delMs && (
        <Confirm
          message="¿Eliminar este milestone?"
          onConfirm={() => { deleteMilestone(delMs); setDelMs(null) }}
          onCancel={() => setDelMs(null)}
        />
      )}
      {delRisk && (
        <Confirm
          message="¿Eliminar este riesgo?"
          onConfirm={() => { deleteRisk(delRisk); setDelRisk(null) }}
          onCancel={() => setDelRisk(null)}
        />
      )}
    </div>
  )
}
