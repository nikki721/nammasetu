/** Fictional-demo locality centres (real Bengaluru neighbourhoods). Used for "current locality" and distances. */
export interface Locality {
  name: string;
  ward: string;
  city: string;
  lat: number;
  lng: number;
}

export const localities: Record<string, Locality> = {
  Indiranagar: { name: 'Indiranagar', ward: 'Ward 80', city: 'Bengaluru', lat: 12.9784, lng: 77.6408 },
  Domlur: { name: 'Domlur', ward: 'Ward 81', city: 'Bengaluru', lat: 12.961, lng: 77.6387 },
  Whitefield: { name: 'Whitefield', ward: 'Ward 84', city: 'Bengaluru', lat: 12.9698, lng: 77.7499 },
};

/** Distance within which an issue counts as "nearby". */
export const NEARBY_RADIUS_KM = 3;
