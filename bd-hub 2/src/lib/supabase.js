// lib/supabase.js
// Phase 2: This client is activated when VITE_USE_SUPABASE=true
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Only instantiate if both vars are present
export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null

export const USE_SUPABASE = import.meta.env.VITE_USE_SUPABASE === 'true'
