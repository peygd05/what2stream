// Lee el país seleccionado (lado servidor). Orden de prioridad:
//   1) el guardado en el perfil, si hay sesión (persiste entre dispositivos);
//   2) la cookie (la escribe setCountry en lib/actions.ts);
//   3) el país por defecto.

import { cookies } from "next/headers";
import { DEFAULT_COUNTRY, isValidCountry } from "./countries";
import { getProfileCountry } from "./supabase/user";

export const COUNTRY_COOKIE = "country";

export async function getSelectedCountry(): Promise<string> {
  const saved = await getProfileCountry();
  if (saved && isValidCountry(saved)) return saved;

  const store = await cookies();
  const value = store.get(COUNTRY_COOKIE)?.value;
  if (value && isValidCountry(value)) return value;
  return DEFAULT_COUNTRY;
}
