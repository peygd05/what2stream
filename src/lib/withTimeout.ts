// Envuelve una promesa con un límite de tiempo. Si no resuelve antes de `ms`,
// rechaza en vez de dejar colgado el caller. Se usa para las llamadas a
// Supabase que corren en el middleware y en cada render de página: si
// Supabase no responde (proyecto pausado/caído, DNS, etc.), su SDK reintenta
// con backoff y puede tardar varios segundos — sin este timeout eso vuelve
// lento el sitio entero en cada request.
export function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`Timeout: ${label}`)), ms),
    ),
  ]);
}
