import greenValleyImg from '../assets/images/village_green_valley_1797491529978.jpg';
import hillsideImg from '../assets/images/village_hillside_1797491530828.jpg';
import riverbankImg from '../assets/images/village_riverbank_1797491528244.jpg';

const VILLAGE_IMAGES = [greenValleyImg, hillsideImg, riverbankImg];

export function getVillageCoverImage(slug: string, index = 0): string {
  const s = slug.toLowerCase();
  if (s.includes('green')) return greenValleyImg;
  if (s.includes('hill')) return hillsideImg;
  if (s.includes('river') || s.includes('lake')) return riverbankImg;
  return VILLAGE_IMAGES[Math.abs(index) % VILLAGE_IMAGES.length];
}

export const SHOWCASE_HERO_IMAGE = greenValleyImg;
export const AUTH_FEATURE_IMAGE = riverbankImg;
