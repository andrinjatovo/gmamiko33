import { describe, expect, test } from "vitest";
import { buildCreditWhatsAppMessage, creditWhatsAppUrl, orderReference } from "./payment-whatsapp";

const order = {
  id: "12345678-1234-1234-1234-123456789012",
  reference: "CMD-ABCDE12345",
  messages: 10,
  studentName: "jean-import",
  fullName: "Jean Noël",
};

describe("Commande de crédits WhatsApp", () => {
  test("le message contient les informations exactes de la commande réelle", () => {
    expect(buildCreditWhatsAppMessage(order)).toBe(`Salama tompoko, nandefa fangatahana hividy crédit aho.

Isan'ny crédit : 10
Anarana : Jean Noël
Identifiant : jean-import
Référence commande : CMD-ABCDE12345

Efa nampiditra ny preuve de paiement tao amin'ny application aho. Mba jereo azafady. Misaotra.`);
  });

  test("le lien ouvre le numéro demandé avec le message prérempli", () => {
    const url = creditWhatsAppUrl(order);
    expect(url.startsWith("https://wa.me/8613025110873?text=")).toBe(true);
    expect(decodeURIComponent(url)).toContain("Référence commande : CMD-ABCDE12345");
  });

  test("une ancienne commande conserve une référence stable", () => {
    expect(orderReference({ id: order.id, reference: null })).toBe("CMD-1234567812");
  });
});
