// store/useStore.js
import { create } from 'zustand'
import * as db from '../lib/db.js'

export const useStore = create((set, get) => ({
  // ── State ──────────────────────────────────────────────────────────────
  projects:   [],
  tasks:      [],
  milestones: [],
  risks:      [],
  loading:    false,
  error:      null,

  // ── Bootstrap ──────────────────────────────────────────────────────────
  loadAll: async () => {
    set({ loading: true, error: null })
    try {
      const [projects, tasks, milestones, risks] = await Promise.all([
        db.fetchProjects(),
        db.fetchTasks(),
        db.fetchMilestones(),
        db.fetchRisks(),
      ])
      set({ projects, tasks, milestones, risks, loading: false })
    } catch (e) {
      set({ error: e.message, loading: false })
    }
  },

  // ── Projects ───────────────────────────────────────────────────────────
  addProject: async (p) => {
    const item = await db.insertProject(p)
    set(s => ({ projects: [...s.projects, item] }))
    return item
  },
  editProject: async (id, fields) => {
    await db.patchProject(id, fields)
    set(s => ({ projects: s.projects.map(p => p.id === id ? { ...p, ...fields } : p) }))
  },
  deleteProject: async (id) => {
    await db.removeProject(id)
    set(s => ({
      projects:   s.projects.filter(p => p.id !== id),
      tasks:      s.tasks.filter(t => t.proj_id !== id),
      milestones: s.milestones.filter(m => m.proj_id !== id),
      risks:      s.risks.filter(r => r.proj_id !== id),
    }))
  },

  // ── Tasks ──────────────────────────────────────────────────────────────
  addTask: async (t) => {
    const item = await db.insertTask(t)
    set(s => ({ tasks: [...s.tasks, item] }))
    return item
  },
  editTask: async (id, fields) => {
    await db.patchTask(id, fields)
    set(s => ({ tasks: s.tasks.map(t => t.id === id ? { ...t, ...fields } : t) }))
  },
  deleteTask: async (id) => {
    await db.removeTask(id)
    set(s => ({ tasks: s.tasks.filter(t => t.id !== id) }))
  },

  // ── Milestones ─────────────────────────────────────────────────────────
  addMilestone: async (m) => {
    const item = await db.insertMilestone(m)
    set(s => ({ milestones: [...s.milestones, item] }))
    return item
  },
  editMilestone: async (id, fields) => {
    await db.patchMilestone(id, fields)
    set(s => ({ milestones: s.milestones.map(m => m.id === id ? { ...m, ...fields } : m) }))
  },
  deleteMilestone: async (id) => {
    await db.removeMilestone(id)
    set(s => ({ milestones: s.milestones.filter(m => m.id !== id) }))
  },

  // ── Risks ──────────────────────────────────────────────────────────────
  addRisk: async (r) => {
    const item = await db.insertRisk(r)
    set(s => ({ risks: [...s.risks, item] }))
    return item
  },
  editRisk: async (id, fields) => {
    await db.patchRisk(id, fields)
    set(s => ({ risks: s.risks.map(r => r.id === id ? { ...r, ...fields } : r) }))
  },
  deleteRisk: async (id) => {
    await db.removeRisk(id)
    set(s => ({ risks: s.risks.filter(r => r.id !== id) }))
  },
}))
