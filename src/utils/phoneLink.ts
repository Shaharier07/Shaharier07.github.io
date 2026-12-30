/** Phones dial only the plus sign and the digits. */
export const phoneLink = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`;
