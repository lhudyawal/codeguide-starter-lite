/**
 * Server-side Supabase client
 * This file should only be imported from Server Components or Server Actions
 */

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export async function createSupabaseServerClient() {
  return createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: {
        // No Clerk token needed, using Supabase auth directly
      },
      fetch: (url, options = {}) => {
        return fetch(url, {
          ...options,
          cache: "no-store",
        });
      },
    },
  });
}
