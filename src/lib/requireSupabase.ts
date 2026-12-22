import type { SupabaseClient } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'

export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error('O Supabase ainda não está configurado neste ambiente.')
  }
  return supabase
}
