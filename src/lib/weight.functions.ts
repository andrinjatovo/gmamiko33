import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Résout le pseudo de l'étudiant connecté (jamais depuis le client). */
async function resolveStudent(userId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin
    .from("student_profiles")
    .select("display_name")
    .eq("user_id", userId)
    .maybeSingle();
  if (!data?.display_name)
    throw new Error("Midira ao amin'ny sehatry mpianatra aloha, ary fenoy ny anaranao.");
  return data.display_name as string;
}

export const searchWeight = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { query: string; requestId: string }) => ({
    query: String(d?.query ?? "").slice(0, 200),
    requestId: String(d?.requestId ?? "").slice(0, 100),
  }))
  .handler(async ({ data, context }) => {
    if (data.requestId.length < 8) throw new Error("Identifiant de recherche manquant.");
    const name = await resolveStudent(context.userId);
    const [billing, weight] = await Promise.all([import("./billing.server"), import("./weight.server")]);
    const result = await weight.searchWeightVolume(data.query);
    const { weightOperationKey } = await import("./weight-model");
    const charge = await billing.settleWeightSearch(
      name,
      context.userId,
      weightOperationKey(context.userId, data.requestId, data.query),
      result.hasReal,
      result.hasUseful,
    );
    return { ...result, charge };
  });

/** Ancien point d'entrée conservé ; l'écran principal estime désormais automatiquement. */
export const estimateWeight = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { product: string }) => ({ product: String(d?.product ?? "").slice(0, 200) }))
  .handler(async ({ data, context }) => {
    const name = await resolveStudent(context.userId);
    const [{ withCredit }, m] = await Promise.all([import("./billing.server"), import("./weight.server")]);
    return withCredit(name, () => m.estimateWeightVolume(data.product), "weight_estimate", context.userId);
  });
