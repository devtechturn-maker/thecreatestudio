/**
 * Shapes used by the Our Work page. The projects themselves are in the database: add, edit or
 * delete them in Admin → Portfolio.
 */
export type PortfolioCategory =
  | 'Digital Marketing'
  | 'Social Media Creatives'
  | 'Branding'
  | 'Website Development'
  | 'Mobile Applications'
  | 'UI/UX Design';

export const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  'Digital Marketing',
  'Social Media Creatives',
  'Branding',
  'Website Development',
  'Mobile Applications',
  'UI/UX Design',
];

export interface Project {
  slug: string;
  title: string;
  /** At least one; the project is counted under each. */
  categories: PortfolioCategory[];
  image: string;
  /** The image is a logo: shown whole on a white background instead of cropped. */
  logo?: boolean;
  /** Three portrait posts shown on the card instead of `image`. */
  cardPosts?: string[];
  summary: string;
  details: string;
  technologies: string[];
  liveUrl?: string;
  /** Button text for liveUrl; defaults to "Visit Live Website". */
  liveLabel?: string;
  /** When set, the card opens this link in a new tab instead of the details popup. */
  cardLink?: string;
  /** Extra screenshots shown in the project popup, e.g. app screens. */
  gallery?: { src: string; caption: string }[];
  /** Single posts (e.g. Instagram feed posts) shown in the project popup. */
  posts?: { src: string; caption: string }[];
  /** Heading above the gallery; defaults to "App screens". */
  galleryTitle?: string;
  /** Short vertical videos (e.g. Instagram reels) shown in the project popup. */
  reels?: { src: string; poster: string; caption: string }[];
  featured?: boolean;
  size?: 'tall' | 'wide' | 'normal';
}
