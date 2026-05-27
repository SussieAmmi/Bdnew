// lib/localStorage.js
// Phase 1: All data is persisted here. Phase 2: replaced by Supabase calls.

const KEYS = {
  projects:   'bdh_projects',
  tasks:      'bdh_tasks',
  milestones: 'bdh_milestones',
  risks:      'bdh_risks',
}

// ── Seed data ──────────────────────────────────────────────────────────────
const SEED_PROJECTS = [
  {
    id: 'P001', nombre: 'Alpha Retail Expansion', pm: 'Ana R.',
    equipos: 'Comercial, Legal', inicio: '2025-05-01', deadline: '2025-06-30',
    avance: 78, estado: 'On Track', prioridad: 'Alta',
    hito: 'Cierre negociación propuesta v2', hito_fecha: '2025-06-04',
    budget: 600000, comprometido: 420000, ejercido: 210000,
    workroom: '', notas: ''
  },
  {
    id: 'P002', nombre: 'Latam Partnership Hub', pm: 'Luis M.',
    equipos: 'BD, Finanzas', inicio: '2025-05-15', deadline: '2025-08-31',
    avance: 45, estado: 'En Riesgo', prioridad: 'Alta',
    hito: 'Kick-off socios Q3', hito_fecha: '2025-06-10',
    budget: 800000, comprometido: 560000, ejercido: 180000,
    workroom: '', notas: ''
  },
  {
    id: 'P003', nombre: 'Digital Channel Launch', pm: 'Sara R.',
    equipos: 'Tech, Marketing', inicio: '2025-04-01', deadline: '2025-06-15',
    avance: 91, estado: 'Casi Completo', prioridad: 'Media',
    hito: 'Go-live staging', hito_fecha: '2025-06-15',
    budget: 400000, comprometido: 380000, ejercido: 340000,
    workroom: '', notas: ''
  },
  {
    id: 'P004', nombre: 'Strategic Alliance MX', pm: 'Marcos G.',
    equipos: 'Legal, BD', inicio: '2025-05-01', deadline: '2025-09-30',
    avance: 22, estado: 'Retrasado', prioridad: 'Alta',
    hito: 'Entrega due diligence legal', hito_fecha: '2025-06-20',
    budget: 350000, comprometido: 77000, ejercido: 30000,
    workroom: '', notas: ''
  },
  {
    id: 'P005', nombre: 'B2B SaaS Onboarding', pm: 'Jorge L.',
    equipos: 'Tech, CS', inicio: '2025-05-20', deadline: '2025-07-31',
    avance: 60, estado: 'En Progreso', prioridad: 'Media',
    hito: 'Demo ejecutiva C-Level', hito_fecha: '2025-06-28',
    budget: 250000, comprometido: 150000, ejercido: 90000,
    workroom: '', notas: ''
  },
]

const SEED_TASKS = [
  { id: 1, proj_id: 'P001', nombre: 'Revisar propuesta legal', desc: '', responsable: 'Ana R.', equipo: 'Legal', fecha_est: '2025-05-28', deadline: '2025-06-04', estado: 'En Progreso', prioridad: 'Alta', avance: 70, notas: '' },
  { id: 2, proj_id: 'P001', nombre: 'Presentar a dirección', desc: '', responsable: 'Ana R.', equipo: 'Comercial', fecha_est: '2025-06-01', deadline: '2025-06-10', estado: 'Pendiente', prioridad: 'Media', avance: 0, notas: '' },
  { id: 3, proj_id: 'P002', nombre: 'Identificar socios LATAM', desc: '', responsable: 'Luis M.', equipo: 'BD', fecha_est: '2025-05-20', deadline: '2025-06-05', estado: 'Completado', prioridad: 'Alta', avance: 100, notas: '' },
  { id: 4, proj_id: 'P003', nombre: 'QA final staging', desc: '', responsable: 'Sara R.', equipo: 'Tech', fecha_est: '2025-06-10', deadline: '2025-06-12', estado: 'En Progreso', prioridad: 'Alta', avance: 85, notas: '' },
  { id: 5, proj_id: 'P004', nombre: 'Due diligence documentación', desc: '', responsable: 'Marcos G.', equipo: 'Legal', fecha_est: '2025-05-01', deadline: '2025-05-20', estado: 'Vencida', prioridad: 'Alta', avance: 40, notas: '' },
]

const SEED_MILESTONES = [
  { id: 1, proj_id: 'P001', fecha: '2025-06-04', desc: 'Cierre negociacion propuesta v2', responsable: 'Ana R.', estado: 'Urgente' },
  { id: 2, proj_id: 'P002', fecha: '2025-06-10', desc: 'Kick-off socios Q3', responsable: 'Luis M.', estado: 'Proximo' },
  { id: 3, proj_id: 'P003', fecha: '2025-06-15', desc: 'Go-live staging', responsable: 'Sara R.', estado: 'Proximo' },
  { id: 4, proj_id: 'P004', fecha: '2025-06-20', desc: 'Entrega due diligence legal', responsable: 'Marcos G.', estado: 'Planificado' },
  { id: 5, proj_id: 'P005', fecha: '2025-06-28', desc: 'Demo ejecutiva C-Level', responsable: 'Jorge L.', estado: 'Planificado' },
]

const SEED_RISKS = [
  { id: 1, proj_id: 'P002', nivel: 'Alto', desc: 'Retraso en firma de contratos LATAM', owner: 'Luis M.', accion: 'Acelerar revisión legal', estado: 'Abierto' },
  { id: 2, proj_id: 'P004', nivel: 'Alto', desc: 'Due diligence incompleto', owner: 'Marcos G.', accion: 'Contratar firma externa', estado: 'En Mitigación' },
  { id: 3, proj_id: 'P001', nivel: 'Medio', desc: 'Cambio de interlocutor en cliente', owner: 'Ana R.', accion: 'Re-agendar sesión ejecutiva', estado: 'Abierto' },
]

// ── Helpers ────────────────────────────────────────────────────────────────
function load(key, seed) {
  try {
    const raw = localStorage.getItem(key)
    if (raw) return JSON.parse(raw)
    // First time: persist seed
    localStorage.setItem(key, JSON.stringify(seed))
    return seed
  } catch {
    return seed
  }
}

function save(key, data) {
  localStorage.setItem(key, JSON.stringify(data))
}

function nextId(arr) {
  return arr.length ? Math.max(...arr.map(x => x.id)) + 1 : 1
}

// ── Projects ───────────────────────────────────────────────────────────────
export function getProjects()             { return load(KEYS.projects, SEED_PROJECTS) }
export function saveProjects(data)        { save(KEYS.projects, data) }
export function createProject(p)          {
  const all = getProjects()
  all.push(p)
  saveProjects(all)
  return p
}
export function updateProject(id, fields) {
  const all = getProjects().map(p => p.id === id ? { ...p, ...fields } : p)
  saveProjects(all)
}
export function deleteProject(id)         {
  saveProjects(getProjects().filter(p => p.id !== id))
  // cascade
  saveTasks(getTasks().filter(t => t.proj_id !== id))
  saveMilestones(getMilestones().filter(m => m.proj_id !== id))
  saveRisks(getRisks().filter(r => r.proj_id !== id))
}

// ── Tasks ──────────────────────────────────────────────────────────────────
export function getTasks()              { return load(KEYS.tasks, SEED_TASKS) }
export function saveTasks(data)         { save(KEYS.tasks, data) }
export function createTask(t)           {
  const all = getTasks()
  const item = { ...t, id: nextId(all) }
  all.push(item)
  saveTasks(all)
  return item
}
export function updateTask(id, fields)  {
  saveTasks(getTasks().map(t => t.id === id ? { ...t, ...fields } : t))
}
export function deleteTask(id)          { saveTasks(getTasks().filter(t => t.id !== id)) }

// ── Milestones ─────────────────────────────────────────────────────────────
export function getMilestones()              { return load(KEYS.milestones, SEED_MILESTONES) }
export function saveMilestones(data)         { save(KEYS.milestones, data) }
export function createMilestone(m)           {
  const all = getMilestones()
  const item = { ...m, id: nextId(all) }
  all.push(item)
  saveMilestones(all)
  return item
}
export function updateMilestone(id, fields)  {
  saveMilestones(getMilestones().map(m => m.id === id ? { ...m, ...fields } : m))
}
export function deleteMilestone(id)          { saveMilestones(getMilestones().filter(m => m.id !== id)) }

// ── Risks ──────────────────────────────────────────────────────────────────
export function getRisks()              { return load(KEYS.risks, SEED_RISKS) }
export function saveRisks(data)         { save(KEYS.risks, data) }
export function createRisk(r)           {
  const all = getRisks()
  const item = { ...r, id: nextId(all) }
  all.push(item)
  saveRisks(all)
  return item
}
export function updateRisk(id, fields)  {
  saveRisks(getRisks().map(r => r.id === id ? { ...r, ...fields } : r))
}
export function deleteRisk(id)          { saveRisks(getRisks().filter(r => r.id !== id)) }
