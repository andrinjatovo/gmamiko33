import { describe, expect, test } from "vitest";
import { calculateAirFreight, calculateSeaFreight, estimatedSearchIsCharged, positiveNumber, weightOperationKey } from "./weight-model";

describe("Poids & Volume — données et tarifs E-SOA", () => {
  test("zéro n'est jamais présenté comme une mesure réelle", () => {
    expect(positiveNumber(0)).toBeNull();
    expect(positiveNumber("0")).toBeNull();
    expect(positiveNumber(-2)).toBeNull();
  });

  test("0,5 kg au tarif réel de 76 000 Ar/kg coûte 38 000 Ar", () => {
    expect(calculateAirFreight(0.5, 76000)).toBe(38000);
  });

  test("250 000 cm³ au tarif réel de 370 USD/m³ coûte 92,50 USD", () => {
    expect(calculateSeaFreight(250000, 370)).toBe(92.5);
  });

  test("aucun tarif n'est inventé quand une mesure ou un tarif manque", () => {
    expect(calculateAirFreight(null, 76000)).toBeNull();
    expect(calculateAirFreight(1, null)).toBeNull();
    expect(calculateSeaFreight(0, 370)).toBeNull();
  });
});

describe("Poids & Volume — reprise réseau", () => {
  test("la même recherche garde la même clé mais un autre produit ne peut pas la réutiliser", () => {
    const first = weightOperationKey("user-1", "request-1", " Câble ");
    expect(weightOperationKey("user-1", "request-1", "câble")).toBe(first);
    expect(weightOperationKey("user-1", "request-1", "chaussure")).not.toBe(first);
  });
});

describe("Poids & Volume — groupes de trois recherches estimées", () => {
  test("les recherches 1, 2, 4 et 5 sont gratuites", () => {
    expect([1, 2, 4, 5].map(estimatedSearchIsCharged)).toEqual([false, false, false, false]);
  });

  test("les recherches 3 et 6 coûtent un crédit", () => {
    expect([3, 6].map(estimatedSearchIsCharged)).toEqual([true, true]);
  });
});
