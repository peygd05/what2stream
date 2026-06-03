"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isProviderEnabled } from "@/lib/supabase/auth-settings";
import { postLoginPath } from "@/lib/onboarding";

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const supabase = await createClient();
  if (!supabase) {
    redirect(`/login?error=${encodeURIComponent("Supabase no está configurado")}`);
  }
  
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`);
  }
  revalidatePath("/", "layout");
  redirect(data.user ? await postLoginPath(supabase, data.user.id) : "/");
}

export async function signUp(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  // Creamos el usuario ya confirmado (vía admin) para no depender de la
  // confirmación por email, y enseguida iniciamos sesión.
  const admin = createAdminClient();
  const { error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (createError) {
    redirect(`/login?error=${encodeURIComponent(createError.message)}`);
  }

  const supabase = await createClient();
  if (!supabase) {
    redirect(
      `/login?message=${encodeURIComponent("Cuenta creada. Ahora inicia sesión.")}`,
    );
  }
  
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError) {
    redirect(
      `/login?message=${encodeURIComponent("Cuenta creada. Ahora inicia sesión.")}`,
    );
  }
  revalidatePath("/", "layout");
  // Cuenta recién creada → directo a elegir suscripciones.
  redirect("/mis-suscripciones");
}

export async function signInWithGoogle() {
  if (!(await isProviderEnabled("google"))) {
    redirect(
      `/login?error=${encodeURIComponent("El inicio con Google aún no está configurado.")}`,
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    redirect(
      `/login?error=${encodeURIComponent("Supabase no está configurado")}`,
    );
  }
  
  const origin = (await headers()).get("origin") ?? "http://localhost:3000";

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback` },
  });

  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`);
  }
  if (data.url) {
    redirect(data.url);
  }
}

export async function signOut() {
  const supabase = await createClient();
  if (!supabase) {
    redirect("/");
  }
  
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
