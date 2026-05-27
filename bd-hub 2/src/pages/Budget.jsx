// pages/Budget.jsx
import { useState } from 'react'
import { useStore } from '../store/useStore.js'
import { fmt } from '../lib/helpers.js'
import Modal from '../components/Modal.jsx'

function BudgetBar({ label, value, max, color }) {
  const pct = max ? Math.min(100, value / max * 100) : 0
  return (
    <div>
      <div className="flex justify-between text-xs text-gray-500 mb-1">
        <span>{label}</span>
        <span className="font-medium">{fmt(value)} <span className="text-gray-400">({pct.toFixed(0)}%)</span></span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-2.5">
        <div className={`h-2.5 rounded-full ${color} transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

function EditBudgetForm({ project, onSave, onClose }) {
  const [form, setForm] = useState({
    budget: project.budget || 0,
    comprometido: project.comprometido || 0,
    ejercido: project.ejercido || 0,
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: Number(v) || 0 }))

  return (
    <form onSubmit={e => { e.preventDefault(); onSave(form) }} className="space-y-3">
      <div>
        <label className="label">Budget (USD)</label>
        <input type="number" value={form.budget} onChange={e => set('budget', e.target.value)} className="input w-full" />
      </div>
      <div>
        <label className="label">Comprometido</label>
        <input type="number" value={form.comprometido} onChange={e => set('comprometido', e.target.value)} className="input w-full" />
      </div>
      <div>
        <label className="label">Ejercido</label>
        <input type="number" value={form.ejercido} onChange={e => set('ejercido', e.target.value)} className="input w-full" />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
        <button type="submit" className="btn-primary">Actualizar</button>
      </div>
    </form>
  )
}

export default function Budget() {
  const { projects, editProject } = useStore()
  const [editing, setEditing] = useState(null)

  const totBudget      = projects.reduce((s, p) => s + (p.budget || 0), 0)
  const totComprometido = projects.reduce((s, p) => s + (p.comprometido || 0), 0)
  const totEjercido    = projects.reduce((s, p) => s + (p.ejercido || 0), 0)

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-lg font-semibold text-gray-800">Budget</h1>

      {/* Portfolio totals */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-5">Portfolio Total</h2>
        <div className="space-y-4">
          <BudgetBar label="Budget Total"    value={totBudget}       max={totBudget} color="bg-gray-300" />
          <BudgetBar label="Comprometido"    value={totComprometido} max={totBudget} color="bg-amber-400" />
          <BudgetBar label="Ejercido"        value={totEjercido}     max={totBudget} color="bg-indigo-500" />
        </div>
      </div>

      {/* Per-project */}
      <div className="space-y-4">
        {projects.map(p => (
          <div key={p.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-xs font-mono text-gray-400 mr-2">{p.id}</span>
                <span className="text-sm font-semibold text-gray-800">{p.nombre}</span>
              </div>
              <button onClick={() => setEditing(p)} className="btn-secondary text-xs">
                Actualizar
              </button>
            </div>
            <div className="space-y-3">
              <BudgetBar label="Budget"       value={p.budget || 0}       max={p.budget || 1} color="bg-gray-200" />
              <BudgetBar label="Comprometido" value={p.comprometido || 0} max={p.budget || 1} color="bg-amber-400" />
              <BudgetBar label="Ejercido"     value={p.ejercido || 0}     max={p.budget || 1} color="bg-indigo-500" />
            </div>
          </div>
        ))}
      </div>

      {/* Summary table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {['Proyecto','Budget','Comprometido','Ejercido','Disponible','%Ejercido'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {projects.map(p => {
              const disp = (p.budget || 0) - (p.ejercido || 0)
              const pct  = p.budget ? Math.round(p.ejercido / p.budget * 100) : 0
              return (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{p.nombre}</td>
                  <td className="px-4 py-3 font-mono text-gray-600">{fmt(p.budget)}</td>
                  <td className="px-4 py-3 font-mono text-amber-600">{fmt(p.comprometido)}</td>
                  <td className="px-4 py-3 font-mono text-indigo-600">{fmt(p.ejercido)}</td>
                  <td className={`px-4 py-3 font-mono ${disp < 0 ? 'text-red-600' : 'text-green-600'}`}>{fmt(disp)}</td>
                  <td className="px-4 py-3 text-gray-600">{pct}%</td>
                </tr>
              )
            })}
            {/* Totals */}
            <tr className="bg-gray-50 font-semibold">
              <td className="px-4 py-3 text-gray-800">TOTAL</td>
              <td className="px-4 py-3 font-mono text-gray-800">{fmt(totBudget)}</td>
              <td className="px-4 py-3 font-mono text-amber-700">{fmt(totComprometido)}</td>
              <td className="px-4 py-3 font-mono text-indigo-700">{fmt(totEjercido)}</td>
              <td className="px-4 py-3 font-mono text-green-700">{fmt(totBudget - totEjercido)}</td>
              <td className="px-4 py-3 text-gray-700">{totBudget ? Math.round(totEjercido / totBudget * 100) : 0}%</td>
            </tr>
          </tbody>
        </table>
      </div>

      {editing && (
        <Modal title={`Budget: ${editing.nombre}`} onClose={() => setEditing(null)}>
          <EditBudgetForm
            project={editing}
            onSave={async (fields) => { await editProject(editing.id, fields); setEditing(null) }}
            onClose={() => setEditing(null)}
          />
        </Modal>
      )}
    </div>
  )
}
