import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

/**
 * Read-only client used inside server functions. RLS allows public SELECT on the
 * catalogue tables, so no session is needed.
 */
export function publicDb() {
  const url = process.env["VITE_SUPABASE_URL"] ?? import.meta.env["VITE_SUPABASE_URL"];
  const key =
    process.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ??
    import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];

  return createClient<Database>(url as string, key as string, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
