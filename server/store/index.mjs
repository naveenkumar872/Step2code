// Picks the storage: Supabase when its keys are set, else the JSON file (local development).
import { jsonStore } from './json.mjs';
import { supabaseStore } from './supabase.mjs';

export async function openStore({ dataDir }) {
  const url = process.env.SUPABASE_URL;
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.SUPABASE_ANON_KEY;
  const secretKey = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && publishableKey && secretKey) return supabaseStore({ url, publishableKey, secretKey });
  if (url || publishableKey || secretKey) {
    console.warn('⚠ Some Supabase settings are missing (need SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and SUPABASE_SECRET_KEY). Using the JSON file instead.');
  }
  return jsonStore(dataDir);
}
