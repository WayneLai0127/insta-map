export const directionsUrl = ({ lat, lng }: { lat: number; lng: number }) =>
  `https://www.google.com/maps/dir/?${new URLSearchParams({
    api: "1",
    destination: `${lat},${lng}`,
  }).toString()}`;

/** The contact column is free text, so only link what looks like a phone number. */
export const phoneUrl = (contact: string) =>
  /^\+?[\d\s()-]+$/.test(contact) && contact.replace(/\D/g, "").length >= 7
    ? `tel:${contact.replace(/[^\d+]/g, "")}`
    : undefined;
