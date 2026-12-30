import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function cleanEnvValue(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/^["']|["']$/g, '').trim();
}

const supabaseUrl = cleanEnvValue(import.meta.env.VITE_SUPABASE_URL);
const supabasePublishableKey = cleanEnvValue(
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
);

export const supabaseConfigStatus = {
  hasUrl:
    Boolean(supabaseUrl) &&
    !supabaseUrl.includes('YOUR_PROJECT_REF') &&
    /^https?:\/\//i.test(supabaseUrl),
  hasKey:
    Boolean(supabasePublishableKey) &&
    !supabasePublishableKey.includes('YOUR_SUPABASE_PUBLISHABLE_KEY'),
  urlPresentRaw: Boolean(supabaseUrl),
  keyPresentRaw: Boolean(supabasePublishableKey),
};

export const isSupabaseConfigured =
  supabaseConfigStatus.hasUrl && supabaseConfigStatus.hasKey;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;
