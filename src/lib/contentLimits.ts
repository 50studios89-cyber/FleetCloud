export const CONTENT_LIMITS = {
  banners: 5,
  services: 15,
  testimonials: 10,
  gallery: 15,
  partners: 15,
  stats: 6,
  media: 100,
} as const;

export type ContentType = keyof typeof CONTENT_LIMITS;
