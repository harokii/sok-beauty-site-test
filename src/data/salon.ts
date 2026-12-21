export type DirectionId = 'hair' | 'nails' | 'brows' | 'makeup';
export type ServiceId =
  | 'haircut' | 'kids-haircut' | 'coloring' | 'roots' | 'toning' | 'styling' | 'care' | 'updo' | 'manicure' | 'manicure-luxio' | 'pedicure' | 'pedicure-luxio' | 'extensions' | 'brow-shape' | 'brow-tint' | 'brow-lamination' | 'brows' | 'lash-lamination' | 'light-makeup' | 'day-makeup' | 'evening-makeup' | 'wedding-makeup';
export interface Service { id: ServiceId; direction: DirectionId; priceFrom: number }

export const DIRECTIONS: DirectionId[] = ['hair', 'nails', 'brows', 'makeup'];

// Основные услуги из онлайн-записи салона (Altegio, 21.12.2026); «от» — самая низкая цена по уровням мастеров.
export const SERVICES: Service[] = [
  { id: 'haircut', direction: 'hair', priceFrom: 65 },
  { id: 'kids-haircut', direction: 'hair', priceFrom: 35 },
  { id: 'coloring', direction: 'hair', priceFrom: 219 },
  { id: 'roots', direction: 'hair', priceFrom: 89 },
  { id: 'toning', direction: 'hair', priceFrom: 109 },
  { id: 'styling', direction: 'hair', priceFrom: 45 },
  { id: 'care', direction: 'hair', priceFrom: 60 },
  { id: 'updo', direction: 'hair', priceFrom: 70 },
  { id: 'manicure', direction: 'nails', priceFrom: 55 },
  { id: 'manicure-luxio', direction: 'nails', priceFrom: 75 },
  { id: 'pedicure', direction: 'nails', priceFrom: 65 },
  { id: 'pedicure-luxio', direction: 'nails', priceFrom: 80 },
  { id: 'extensions', direction: 'nails', priceFrom: 120 },
  { id: 'brow-shape', direction: 'brows', priceFrom: 35 },
  { id: 'brow-tint', direction: 'brows', priceFrom: 35 },
  { id: 'brow-lamination', direction: 'brows', priceFrom: 70 },
  { id: 'brows', direction: 'brows', priceFrom: 125 },
  { id: 'lash-lamination', direction: 'brows', priceFrom: 110 },
  { id: 'light-makeup', direction: 'makeup', priceFrom: 83 },
  { id: 'day-makeup', direction: 'makeup', priceFrom: 120 },
  { id: 'evening-makeup', direction: 'makeup', priceFrom: 150 },
  { id: 'wedding-makeup', direction: 'makeup', priceFrom: 160 },
];

export const SALON = {
  name: 'Sok Beauty',
  phone: '+357 97 445595',
  phoneHref: 'tel:+35797445595',
  whatsapp: '35797445595',
  address: 'Ayiou Athanasiou, 59, Agios Athanasios, Limassol',
  hours: '10:00–20:00',
  bookingUrl: 'https://n919481.alteg.io/company/867549',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Sok+Beauty+Ayiou+Athanasiou+59+Limassol',
} as const;

export type GroupId = 'hair' | 'nails' | 'face';
export const GROUPS: { id: GroupId; directions: DirectionId[] }[] = [
  { id: 'hair', directions: ['hair'] },
  { id: 'nails', directions: ['nails'] },
  { id: 'face', directions: ['brows', 'makeup'] },
];

/** Самая низкая цена в группе. */
export function groupPrice(id: GroupId): number {
  const { directions } = GROUPS.find((g) => g.id === id)!;
  return Math.min(...SERVICES.filter((s) => directions.includes(s.direction)).map((s) => s.priceFrom));
}
