// WhatsApp click-to-chat (free, no WhatsApp Business API): opens WhatsApp on this device with the customer's chat
// and a ready-made message. Staff check it and press send themselves. Nothing is sent automatically.

// A Pakistani mobile (03XX XXXXXXX, +92 3XX…, 0092…) in the form WhatsApp links need (923XXXXXXXXX), or null.
export function waNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  const match = digits.match(/^(?:0092|92|0)?(3\d{9})$/);
  return match ? `92${match[1]}` : null;
}

export function waLink(phone: string, text = "") {
  const number = waNumber(phone);
  if (!number) return null;
  return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

// Opens the chat in a new tab (WhatsApp Web or the app). Returns false when the number isn't a mobile.
export function openWhatsApp(phone: string, text = "") {
  const link = waLink(phone, text);
  if (!link) return false;
  window.open(link, "_blank", "noopener");
  return true;
}
