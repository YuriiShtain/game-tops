import * as demoApi from './demoApi'
import * as supabaseApi from './supabaseApi'
import { isSupabaseConfigured } from './supabase'

export const isDemoMode = !isSupabaseConfigured

// Both modules implement the same public contract. In demo mode all data lives
// in localStorage; with env variables present the exact same calls go to Supabase.
export const api = isSupabaseConfigured ? supabaseApi : demoApi
