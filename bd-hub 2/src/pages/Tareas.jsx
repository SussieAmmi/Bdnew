// pages/Tareas.jsx
import { useState, useMemo } from 'react'
import { useStore } from '../store/useStore.js'
import { estadoBadge, prioridadBadge, diasRestantes } from '../lib/helpers.js'
import Badge from '../components/Badge.jsx'
import ProgressBar from '../components/ProgressBar.jsx'
import Modal from '../components/Modal.jsx'
import Confirm from '../components/Confirm.jsx'
import { Plus, Pencil, Trash2 } from 'lucide-react'

const ESTADOS    = ['Pendiente','En Progreso','Completado','Vencida','Cancelado']
const PRIORIDADES = ['Alta','Media','Baja']

const EMPTY = {
  proj_id: '', nombre: '', desc: '', responsable: '', equipo: '',
  fecha_est: '', deadline: '', estado: 'Pendiente', prioridad: 'Media',
  avance: 0, notas: ''
}

function TareaForm({ projects, initial, onSave, onClose }) {
  const [form, setForm] = useState(initial || EMPTY)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <form onSubmit={e => { e.preventDefault(); onSave(form) }} className="space-y-3">
      <div>
        <label className="label">Proyecto *</label>
        <select value={form.proj_id} onChange={e => set('proj_id', e.target.value)} required className="input w-full">
          <option value="">— Seleccionar —</option>
          {projects.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
        </select>
      </div>
      <div>
        <label className="label">Nombre de la Tarea *</label>
        <input value={form.nombre} onChange={e => set('nombre', e.target.value)} required className="input w-full" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Responsable</label>
          <input value={form.responsable} onChange={e => set('responsable', e.target.value)} className="input w-full" />
        </div>
        <div>
          <label className="label">Equipo</label>
          <input value={form.equipo} onChange={e => set('equipo', e.target.value)} className="input w-full" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Fecha Estimada</label>
          <input type="date" value={form.fecha_est} onChange={e => set('fecha_est', e.target.value)} className="input w-full" />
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
        <label className="label">Avance — {form.avance}%</label>
        <input type="range" min="0" max="100" value={form.avance} onChange={e => set('avance', Number(e.target.value))} className="w-full" />
      </div>
      <div>
        <label className="label">Notas</label>
        <textarea value={form.notas} onChange={e => set('notas', e.target.value)} rows={2} className="input w-full resize-none" />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
        <button type="submit" className="btn-primary">Guardar</button>
      </div>
    </form>
  )
}

export default function Tareas() {
  const { projects, tasks, addTask, editTask, deleteTask } = useStore()
  const [filterProj, setFilterProj] = useState('')
  const [filterEst, setFilterEst]   = useState('')
  const [modal, setModal]           = useState(null)
  const [confirm, setConfirm]       = useState(null)

  const filtered = useMemo(() => {
    return tasks.filter(t =>
      (!filterProj || t.proj_id === filterProj) &&
      (!filterEst  || t.estado === filterEst)
    )
  }, [tasks, filterProj, filterEst])

  const handleSave = async (form) => {
    if (modal === 'new') await addTask(form)
    else await editTask(modal.id, form)
    setModal(null)
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-lg font-semibold text-gray-800">Tareas</h1>
        <button onClick={() => setModal('new')} className="btn-primary flex items-center gap-1.5">
          <Plus size={14} /> Nueva Tarea
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-4">
        <select value={filterProj} onChange={e => setFilterProj(e.target.value)} className="input text-sm">
          <option value="">Todos los proyectos</option>
          {projects.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
        </select>
        <select value={filterEst} onChange={e => setFilterEst(e.target.value)} className="input text-sm">
          <option value="">Todos los estados</option>
          {['Pendiente','En Progreso','Completado','Vencida','Cancelado'].map(s => (
            <option key={s}>{s}</option>
          ))}
        </select>
        {(filterProj || filterEst) && (
          <button onClick={() => { setFilterProj(''); setFilterEst('') }} className="text-xs text-gray-400 hover:text-gray-600">
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Tarea','Proyecto','Responsable','Estado','Prioridad','Avance','Deadline','Días Rest.','Acciones'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(t => {
                const proj = projects.find(p => p.id === t.proj_id)
                const dias = diasRestantes(t.deadline)
                return (
                  <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-800">{t.nombre}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{proj?.nombre || t.proj_id}</td>
                    <td className="px-4 py-3 text-gray-600">{t.responsable}</td>
                    <td className="px-4 py-3"><Badge label={t.estado} className={estadoBadge(t.estado)} /></td>
                    <td className="px-4 py-3"><Badge label={t.prioridad} className={prioridadBadge(t.prioridad)} /></td>
                    <td className="px-4 py-3 w-28"><ProgressBar value={t.avance} showLabel /></td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{t.deadline}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {dias !== null ? (
                        <span className={`text-xs font-medium ${dias < 0 ? 'text-red-600' : dias <= 3 ? 'text-amber-600' : 'text-gray-500'}`}>
                          {dias < 0 ? `${Math.abs(dias)}d vencida` : `${dias}d`}
                        </span>
                      ) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => setModal(t)} className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => setConfirm(t.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-400 text-sm">Sin tareas. Aplica otro filtro o crea una nueva.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <Modal title={modal === 'new' ? 'Nueva Tarea' : `Editar: ${modal.nombre}`} onClose={() => setModal(null)} wide>
          <TareaForm projects={projects} initial={modal === 'new' ? undefined : modal} onSave={handleSave} onClose={() => setModal(null)} />
        </Modal>
      )}
      {confirm && (
        <Confirm
          message="¿Eliminar esta tarea?"
          onConfirm={() => { deleteTask(confirm); setConfirm(null) }}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  )
}
