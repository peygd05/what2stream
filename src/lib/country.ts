// Lee el país seleccionado desde la cookie (lado servidor).
// El valor lo escribe la acción setCountry en lib/actions.ts.

import { cookies } from "next/headers";
import { DEFAULT_COUNTRY, isValidCountry } from "./countries";

export const COUNTRY_COOKIE = "country";

export async function getSelectedCountry(): Promise<string> {
  const store = await cookies();
  const value = store.get(COUNTRY_COOKIE)?.value;
  if (value && isValidCountry(value)) return value;
  return DEFAULT_COUNTRY;
}
