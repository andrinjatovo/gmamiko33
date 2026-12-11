// Recherche multilingue Poids & Volume (serveur uniquement).
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { globalSearch } from "./search.server";
import { calculateAirFreight, calculateSeaFreight, positiveNumber, type WeightEstimate } from "./weight-model";

type ProductRow = Awaited<ReturnType<typeof globalSearch>>["all"]["products"][number];

function formatDelay(value: string | null) {
  const delay = value?.trim();
  if (!delay) return null;
  return /jour|day|andro/i.test(delay) ? delay : `${delay} jours`;
}

function mapProduct(p: ProductRow) {
  const length = positiveNumber(p.length_cm);
  const width = positiveNumber(p.width_cm);
  const height = positiveNumber(p.height_cm);
  const dims = length && width && height ? { l: length, w: width, h: height } : null;
  const recordedVolume = positiveNumber(p.volume_cm3);
  return {
    id: p.id,
    name: p.name,
    names: [p.name_fr, p.name_en, p.name_mg, p.name_zh, p.platform_name, p.aliases].filter(Boolean) as string[],
    category: p.category,
    weightKg: positiveNumber(p.weight_kg),
    dims,
    dimensionsText: p.dimensions,
    volumeCm3: recordedVolume ?? (dims ? dims.l * dims.w * dims.h : null),
    advice: p.transport_advice,
  };
}

type BaseProduct = ReturnType<typeof mapProduct>;

function parseEstimates(raw: string) {
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("JSON IA introuvable");
  const parsed = JSON.parse(match[0]) as { estimations?: unknown };
  if (!Array.isArray(parsed.estimations)) throw new Error("Estimations IA absentes");
  return parsed.estimations;
}

/** Estime en un seul appel tous les produits dont une mesure manque. */
async function withAutomaticEstimates(products: BaseProduct[]) {
  const missing = products
    .map((product, index) => ({ product, index }))
    .filter(({ product }) => product.weightKg === null || product.volumeCm3 === null);
  if (!missing.length) return { products: products.map((product) => ({ ...product, estimate: null as WeightEstimate | null })), warning: null as string | null };

  try {
    const { runModel } = await import("./ai.server");
    const input = missing.map(({ product, index }) => ({
      index,
      nom: product.name,
      categorie: product.category,
      dimensions_notees: product.dimensionsText,
      poids_reel_connu: product.weightKg,
      volume_reel_connu_cm3: product.volumeCm3,
    }));
    const raw = await runModel(
      "Tu estimes le poids et le volume emballé d'articles importés de Chine. Réponds UNIQUEMENT avec un objet JSON valide : {\"estimations\":[{\"index\":0,\"weight_kg\":1.2,\"length_cm\":20,\"width_cm\":10,\"height_cm\":5,\"note\":\"phrase courte en malgache\"}]}. Utilise exactement les index fournis. Toutes les valeurs doivent être positives. Ce sont des estimations, jamais des mesures réelles.",
      JSON.stringify(input),
    );
    const estimates = new Map<number, WeightEstimate>();
    for (const value of parseEstimates(raw)) {
      if (!value || typeof value !== "object") continue;
      const item = value as Record<string, unknown>;
      const index = typeof item["index"] === "number" ? Math.floor(item["index"]) : -1;
      if (index < 0 || index >= products.length) continue;
      const weightKg = positiveNumber(item["weight_kg"]);
      const l = positiveNumber(item["length_cm"]);
      const w = positiveNumber(item["width_cm"]);
      const h = positiveNumber(item["height_cm"]);
      const dims = l && w && h ? { l, w, h } : null;
      estimates.set(index, {
        weightKg,
        volumeCm3: positiveNumber(item["volume_cm3"]) ?? (dims ? dims.l * dims.w * dims.h : null),
        dims,
        note: typeof item["note"] === "string" ? item["note"].slice(0, 300) : "",
      });
    }
    return {
      products: products.map((product, index) => ({ ...product, estimate: estimates.get(index) ?? null })),
      warning: estimates.size ? null : "Tsy nahavita namoaka vinavina ny IA. Mijanona ho TSY MISY ny angona tsy voatahiry.",
    };
  } catch (error) {
    console.warn("Automatic weight estimation unavailable", error instanceof Error ? error.message : "unknown");
    return {
      products: products.map((product) => ({ ...product, estimate: null as WeightEstimate | null })),
      warning: "Tsy mandeha ny vinavina IA amin'izao. Mijanona ho TSY MISY ny angona tsy voatahiry.",
    };
  }
}

async function getEsoa() {
  const { data, error } = await supabaseAdmin
    .from("forwarders")
    .select("name, air_rate_ar_kg, sea_rate_usd_m3, avg_delay, rates_updated_at")
    .eq("is_active", true)
    .or("name.ilike.%e-soa%,name.ilike.%esoa%")
    .order("rates_updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return {
    name: data?.name?.trim() || "E-SOA",
    airRateArKg: positiveNumber(data?.air_rate_ar_kg),
    seaRateUsdM3: positiveNumber(data?.sea_rate_usd_m3),
    airDelay: formatDelay(data?.avg_delay ?? null),
    seaDelay: null as string | null,
    ratesUpdatedAt: data?.rates_updated_at ?? null,
  };
}

/** Recherche dans toute la base, complète automatiquement les mesures manquantes. */
export async function searchWeightVolume(query: string) {
  const search = query.trim().slice(0, 200);
  if (!search) throw new Error("Soraty farafahakeliny teny iray na ampahan'anarana vokatra.");

  const [found, esoa] = await Promise.all([globalSearch(search), getEsoa()]);
  const baseProducts = found.products.slice(0, 8).map((match) => mapProduct(match.row as ProductRow));
  const estimated = await withAutomaticEstimates(baseProducts);
  const results = estimated.products.map((product) => {
    const weight = product.weightKg ?? product.estimate?.weightKg ?? null;
    const volume = product.volumeCm3 ?? product.estimate?.volumeCm3 ?? null;
    return {
      ...product,
      airCostAr: calculateAirFreight(weight, esoa.airRateArKg),
      seaCostUsd: calculateSeaFreight(volume, esoa.seaRateUsdM3),
      airDelay: esoa.airDelay,
      seaDelay: esoa.seaDelay,
      airRateArKg: esoa.airRateArKg,
      seaRateUsdM3: esoa.seaRateUsdM3,
    };
  });
  const hasReal = results.some((product) => product.weightKg !== null || product.volumeCm3 !== null);
  const hasEstimate = results.some((product) => product.estimate?.weightKg != null || product.estimate?.volumeCm3 != null);

  return {
    results,
    knowledge: found.entries.slice(0, 6).map((match) => {
      const entry = match.row as { id: string; title: string; category: string; content: string };
      return { id: entry.id, title: entry.title, category: entry.category, excerpt: entry.content.slice(0, 360) };
    }),
    esoa,
    hasReal,
    hasUseful: results.length > 0 && (hasReal || hasEstimate),
    estimateWarning: estimated.warning,
    semanticWarning: found.semanticWarning,
  };
}

/** Conservé pour les appels existants ; toute estimation reste explicitement marquée IA. */
export async function estimateWeightVolume(product: string) {
  const name = product.trim().slice(0, 200);
  if (!name) throw new Error("Tsy misy anarana vokatra.");
  const estimated = await withAutomaticEstimates([
    {
      id: "manual",
      name,
      names: [],
      category: null,
      weightKg: null,
      dims: null,
      dimensionsText: null,
      volumeCm3: null,
      advice: null,
    },
  ]);
  const estimate = estimated.products[0]?.estimate;
  if (!estimate) throw new Error(estimated.warning ?? "Tsy nahavita nanombana ny IA.");
  return estimate;
}
