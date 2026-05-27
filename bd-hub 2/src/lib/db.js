// lib/db.js
// Unified data layer. Switch VITE_USE_SUPABASE=true for Phase 2 (Supabase).

import { supabase, USE_SUPABASE } from './supabase.js'
import * as ls from './localStorage.js'

// ── Projects ───────────────────────────────────────────────────────────────
export async function fetchProjects() {
  if (USE_SUPABASE) {
    const { data, error } = await supabase.from('projects').select('*').order('created_at')
    if (error) throw error
    return data
  }
  return ls.getProjects()
}

export async function insertProject(p) {
  if (USE_SUPABASE) {
    const { data, error } = await supabase.from('projects').insert(p).select().single()
    if (error) throw error
    return data
  }
  return ls.createProject(p)
}

export async function patchProject(id, fields) {
  if (USE_SUPABASE) {
    const { error } = await supabase.from('projects').update(fields).eq('id', id)
    if (error) throw error
  } else {
    ls.updateProject(id, fields)
  }
}

export async function removeProject(id) {
  if (USE_SUPABASE) {
    const { error } = await supabase.from('projects').delete().eq('id', id)
    if (error) throw error
  } else {
    ls.deleteProject(id)
  }
}

// ── Tasks ──────────────────────────────────────────────────────────────────
export async function fetchTasks(proj_id = null) {
  if (USE_SUPABASE) {
    let q = supabase.from('tasks').select('*').order('created_at')
    if (proj_id) q = q.eq('proj_id', proj_id)
    const { data, error } = await q
    if (error) throw error
    return data
  }
  const all = ls.getTasks()
  return proj_id ? all.filter(t => t.proj_id === proj_id) : all
}

export async function insertTask(t) {
  if (USE_SUPABASE) {
    const { data, error } = await supabase.from('tasks').insert(t).select().single()
    if (error) throw error
    return data
  }
  return ls.createTask(t)
}

export async function patchTask(id, fields) {
  if (USE_SUPABASE) {
    const { error } = await supabase.from('tasks').update(fields).eq('id', id)
    if (error) throw error
  } else {
    ls.updateTask(id, fields)
  }
}

export async function removeTask(id) {
  if (USE_SUPABASE) {
    const { error } = await supabase.from('tasks').delete().eq('id', id)
    if (error) throw error
  } else {
    ls.deleteTask(id)
  }
}

// ── Milestones ─────────────────────────────────────────────────────────────
export async function fetchMilestones(proj_id = null) {
  if (USE_SUPABASE) {
    let q = supabase.from('milestones').select('*').order('fecha')
    if (proj_id) q = q.eq('proj_id', proj_id)
    const { data, error } = await q
    if (error) throw error
    return data
  }
  const all = ls.getMilestones()
  return proj_id ? all.filter(m => m.proj_id === proj_id) : all
}

export async function insertMilestone(m) {
  if (USE_SUPABASE) {
    const { data, error } = await supabase.from('milestones').insert(m).select().single()
    if (error) throw error
    return data
  }
  return ls.createMilestone(m)
}

export async function patchMilestone(id, fields) {
  if (USE_SUPABASE) {
    const { error } = await supabase.from('milestones').update(fields).eq('id', id)
    if (error) throw error
  } else {
    ls.updateMilestone(id, fields)
  }
}

export async function removeMilestone(id) {
  if (USE_SUPABASE) {
    const { error } = await supabase.from('milestones').delete().eq('id', id)
    if (error) throw error
  } else {
    ls.deleteMilestone(id)
  }
}

// ── Risks ──────────────────────────────────────────────────────────────────
export async function fetchRisks(proj_id = null) {
  if (USE_SUPABASE) {
    let q = supabase.from('risks').select('*').order('created_at')
    if (proj_id) q = q.eq('proj_id', proj_id)
    const { data, error } = await q
    if (error) throw error
    return data
  }
  const all = ls.getRisks()
  return proj_id ? all.filter(r => r.proj_id === proj_id) : all
}

export async function insertRisk(r) {
  if (USE_SUPABASE) {
    const { data, error } = await supabase.from('risks').insert(r).select().single()
    if (error) throw error
    return data
  }
  return ls.createRisk(r)
}

export async function patchRisk(id, fields) {
  if (USE_SUPABASE) {
    const { error } = await supabase.from('risks').update(fields).eq('id', id)
    if (error) throw error
  } else {
    ls.updateRisk(id, fields)
  }
}

export async function removeRisk(id) {
  if (USE_SUPABASE) {
    const { error } = await supabase.from('risks').delete().eq('id', id)
    if (error) throw error
  } else {
    ls.deleteRisk(id)
  }
}
