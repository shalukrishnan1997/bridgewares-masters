/** Mailto helpers for /about leadership cards. */

export function mailtoForDirector(name: string, email: string): string {
  const subject = encodeURIComponent(`Bridgewares B2B — Attention: ${name}`);
  return `mailto:${email}?subject=${subject}`;
}

/** `tel:` href from a display phone string (handles UK `+44 0…` trunk zero). */
export function telHref(phone: string): string {
  let n = phone.replace(/[\s–-]/g, '');
  if (n.startsWith('+440')) n = `+44${n.slice(4)}`;
  return `tel:${n}`;
}

/**
 * WhatsApp chat link for a display phone (matches `wa.me/…` used on the public leadership section).
 * UK numbers with a leading trunk `0` after +44 are normalised to E.164 without the extra zero.
 */
export function whatsappHref(phone: string): string {
  let n = phone.replace(/\D/g, '');
  if (n.startsWith('440')) n = `44${n.slice(3)}`;
  return `https://wa.me/${n}`;
}
