/**
 * Server-side Supabase client, created from the service-role key.
 *
 * The service-role key bypasses row-level security and must never reach the
 * browser — this module is imported only by the CLIs and the admin API route
 * (both server-only). Session persistence is off; these are stateless jobs.
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { requireSupabase } from "./config";

let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  if (!client) {
    const { url, serviceRoleKey } = requireSupabase();
    client = createClient(url, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

export function storageBucket(): string {
  return requireSupabase().bucket;
}
