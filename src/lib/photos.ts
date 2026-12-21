import type { ImageMetadata } from 'astro';
import type { PhotoId } from '../i18n';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/*.{jpg,jpeg,png,webp}', { eager: true });

export function findPhoto(id: PhotoId): ImageMetadata | undefined {
  return Object.entries(files).find(([path]) => path.split('/').pop()!.split('.')[0] === id)?.[1].default;
}
