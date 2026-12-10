// Message WhatsApp d'une commande réelle, sans logique de validation de paiement.
export const CREDIT_WHATSAPP_NUMBER = "8613025110873";

export type WhatsAppOrder = {
  id: string;
  reference?: string | null;
  messages: number;
  studentName: string;
  fullName?: string | null;
};

export function orderReference(order: Pick<WhatsAppOrder, "id" | "reference">) {
  return order.reference || `CMD-${order.id.replaceAll("-", "").slice(0, 10).toUpperCase()}`;
}

export function buildCreditWhatsAppMessage(order: WhatsAppOrder) {
  return `Salama tompoko, nandefa fangatahana hividy crédit aho.

Isan'ny crédit : ${order.messages}
Anarana : ${order.fullName?.trim() || order.studentName}
Identifiant : ${order.studentName}
Référence commande : ${orderReference(order)}

Efa nampiditra ny preuve de paiement tao amin'ny application aho. Mba jereo azafady. Misaotra.`;
}

export function creditWhatsAppUrl(order: WhatsAppOrder) {
  return `https://wa.me/${CREDIT_WHATSAPP_NUMBER}?text=${encodeURIComponent(buildCreditWhatsAppMessage(order))}`;
}
