import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://wwaxfgdravoiongjhhmw.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_XvHfv19f6Yspp_KwgtNo-A_liyamuia';
const supabaseProjectRef = new URL(supabaseUrl).hostname.split('.')[0];

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: `sb-${supabaseProjectRef}-auth-token`,
    },
  }
);
