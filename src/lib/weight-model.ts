// Calculs purs Poids & Volume, partageables entre le serveur et les tests.
export type WeightEstimate = {
  weightKg: number | null;
  volumeCm3: number | null;
  dims: { l: number; w: number; h: number } | null;
  note: string;
};

export function positiveNumber(value: unknown) {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function calculateAirFreight(weightKg: unknown, rateArPerKg: unknown) {
  const weight = positiveNumber(weightKg);
  const rate = positiveNumber(rateArPerKg);
  if (weight === null || rate === null) return null;
  return Math.round(weight * rate * 100) / 100;
}

export function calculateSeaFreight(volumeCm3: unknown, rateUsdPerM3: unknown) {
  const volume = positiveNumber(volumeCm3);
  const rate = positiveNumber(rateUsdPerM3);
  if (volume === null || rate === null) return null;
  return Math.round((volume / 1_000_000) * rate * 100) / 100;
}

/** Une reprise est identique seulement pour le même étudiant, la même requête et le même produit. */
export function weightOperationKey(userId: string, requestId: string, query: string) {
  return `weight:${userId}:${requestId}:${query.trim().toLowerCase()}`;
}

/** La troisième recherche estimée de chaque groupe de trois est payante. */
export function estimatedSearchIsCharged(searchNumber: number) {
  return Number.isInteger(searchNumber) && searchNumber > 0 && searchNumber % 3 === 0;
}
