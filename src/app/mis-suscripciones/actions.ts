"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function toggleSubscription(
  providerId: number,
  providerName: string,
  currentlyOwned: boolean,
) {
  const supabase = await createClient();
  if (!supabase) return;
  
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  if (currentlyOwned) {
    await supabase
      .from("user_subscriptions")
      .delete()
      .eq("user_id", user.id)
      .eq("provider_id", providerId);
  } else {
    await supabase.from("user_subscriptions").insert({
      user_id: user.id,
      provider_id: providerId,
      provider_name: providerName,
    });
  }

  revalidatePath("/mis-suscripciones");
  revalidatePath("/", "layout");
}
