// Lee la configuración pública de Auth de Supabase para saber qué proveedores
// OAuth están habilitados (Google, GitHub, etc.).
export async function isProviderEnabled(provider: string): Promise<boolean> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`,
      {
        headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY! },
        next: { revalidate: 60 },
      },
    );
    if (!res.ok) return false;
    const data = (await res.json()) as { external?: Record<string, boolean> };
    return Boolean(data.external?.[provider]);
  } catch {
    return false;
  }
}
