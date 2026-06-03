import { cache } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "./server";

// Cacheado por petición (React cache): aunque el Header y la página pidan el
// usuario, se hace UNA sola llamada a Supabase por request (no 2-3).
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const supabase = await createClient();
  
  // Si Supabase no esta configurado, retorna null
  if (!supabase) {
    return null;
  }
  
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});
