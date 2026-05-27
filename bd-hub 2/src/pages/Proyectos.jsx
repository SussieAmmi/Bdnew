// pages/Proyectos.jsx
import { useState } from 'react'
import { useStore } from '../store/useStore.js'
import { estadoBadge, prioridadBadge, progressColor, fmt } from '../lib/helpers.js'
import Badge from '../components/Badge.jsx'
import ProgressBar from '../components/ProgressBar.jsx'
import Modal from '../components/Modal.jsx'
import Confirm from '../components/Confirm.jsx'
import { Plus, Pencil, Trash2 } from 'lucide-react'

const ESTADOS   = ['On Track','En Progreso','En Riesgo','Casi Completo','Retrasado','Completado','Cancelado']
const PRIORIDADES = ['Alta','Media','Baja']

const EMPTY = {
  id: '', nombre: '', pm: '', equipos: '', inicio: '', deadline: '',
  avance: 0, estado: 'En Progreso', prioridad: 'Media',
  hito: '', hito_fecha: '', budget: 0, comprometido: 0, ejercido: 0,
  workroom: '', notas: ''
}

function ProyectoForm({ initial, onSave, onClose, isEdit }) {
  const [form, setForm] = useState(initial || EMPTY)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const num = (k, v) => set(k, Number(v) || 0)

  return (
    <form onSubmit={e => { e.preventDefault(); onSave(form) }} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">ID Proyecto *</label>
          <input value={form.id} onChange={e => set('id', e.target.value.toUpperCase())} required placeholder="P006" className="input w-full" disabled={isEdit} />
        </div>
        <div>
          <label className="label">PM</label>
          <input value={form.pm} onChange={e => set('pm', e.target.value)} className="input w-full" />
        </div>
      </div>
      <div>
        <label className="label">Nombre del Proyecto *</label>
        <input value={form.nombre} onChange={e => set('nombre', e.target.value)} required className="input w-full" />
      </div>
      <div>
        <label className="label">Equipos</label>
        <input value={form.equipos} onChange={e => set('equipos', e.target.value)} placeholder="Comercial, Legal" className="input w-full" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Inicio</label>
          <input type="date" value={form.inicio} onChange={e => set('inicio', e.target.value)} className="input w-full" />
        </div>
        <div>
          <label className="label">Deadline</label>
          <input type="date" value={form.deadline} onChange={e => set('deadline', e.target.value)} className="input w-full" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Estado</label>
          <select value={form.estado} onChange={e => set('estado', e.target.value)} className="input w-full">
            {ESTADOS.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Prioridad</label>
          <select value={form.prioridad} onChange={e => set('prioridad', e.target.value)} className="input w-full">
            {PRIORIDADES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="label">Avance (%) — {form.avance}%</label>
        <input type="range" min="0" max="100" value={form.avance} onChange={e => num('avance', e.target.value)} className="w-full" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="label">Budget (USD)</label>
          <input type="number" value={form.budget} onChange={e => num('budget', e.target.value)} className="input w-full" />
        </div>
        <div>
          <label className="label">Comprometido</label>
          <input type="number" value={form.comprometido} onChange={e => num('comprometido', e.target.value)} className="input w-full" />
        </div>
        <div>
          <label className="label">Ejercido</label>
          <input type="number" value={form.ejercido} onChange={e => num('ejercido', e.target.value)} className="input w-full" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Próximo Hito</label>
          <input value={form.hito} onChange={e => set('hito', e.target.value)} className="input w-full" />
        </div>
        <div>
          <label className="label">Fecha Hito</label>
          <input type="date" value={form.hito_fecha} onChange={e => set('hito_fecha', e.target.value)} className="input w-full" />
        </div>
      </div>
      <div>
        <label className="label">Link Workroom</label>
        <input value={form.workroom} onChange={e => set('workroom', e.target.value)} placeholder="https://..." className="input w-full" />
      </div>
      <div>
        <label className="label">Notas</label>
        <textarea value={form.notas} onChange={e => set('notas', e.target.value)} rows={2} className="input w-full resize-none" />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
        <button type="submit" className="btn-primary">{isEdit ? 'Actualizar' : 'Crear Proyecto'}</button>
      </div>
    </form>
  )
}

export default function Proyectos() {
  const { projects, addProject, editProject, deleteProject } = useStore()
  const [modal, setModal]   = useState(null) // null | 'new' | project
  const [confirm, setConfirm] = useState(null)

  const handleSave = async (form) => {
    if (modal === 'new') {
      await addProject(form)
    } else {
      await editProject(form.id, form)
    }
    setModal(null)
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-lg font-semibold text-gray-800">Proyectos</h1>
        <button onClick={() => setModal('new')} className="btn-primary flex items-center gap-1.5">
          <Plus size={14} /> Nuevo Proyecto
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['ID','Proyecto','PM','Estado','Prioridad','Avance','Deadline','Budget','Acciones'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {projects.map(p => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{p.id}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-800">{p.nombre}</div>
                    {p.equipos && <div className="text-xs text-gray-400">{p.equipos}</div>}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{p.pm}</td>
                  <td className="px-4 py-3"><Badge label={p.estado} className={estadoBadge(p.estado)} /></td>
                  <td className="px-4 py-3"><Badge label={p.prioridad} className={prioridadBadge(p.prioridad)} /></td>
                  <td className="px-4 py-3 w-32">
                    <ProgressBar value={p.avance} showLabel />
                  </td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{p.deadline}</td>
                  <td className="px-4 py-3 text-gray-600 font-mono whitespace-nowrap">{fmt(p.budget)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => setModal(p)} className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => setConfirm(p.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {projects.length === 0 && (
                <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-400 text-sm">Sin proyectos. Crea el primero.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {modal && (
        <Modal title={modal === 'new' ? 'Nuevo Proyecto' : `Editar: ${modal.nombre}`} onClose={() => setModal(null)} wide>
          <ProyectoForm initial={modal === 'new' ? undefined : modal} isEdit={modal !== 'new'} onSave={handleSave} onClose={() => setModal(null)} />
        </Modal>
      )}
      {confirm && (
        <Confirm
          message="¿Eliminar este proyecto y todas sus tareas/milestones/riesgos?"
          onConfirm={() => { deleteProject(confirm); setConfirm(null) }}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  )
}
