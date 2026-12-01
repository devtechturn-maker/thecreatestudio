/**
 * SOCIAL MEDIA PORTFOLIO — posts, carousels and reels made for clients.
 * Shown on /portfolio. Add a new client as another entry, or add items to an existing one.
 *
 * Files go in /public/assets/projects/<client>/ and are referenced as 'assets/projects/...'.
 * Keep images about 540–720px wide (WebP or JPG) and reels as 720p H.264 MP4 so the page stays fast.
 */
export interface CreativeImage {
  src: string;
  caption: string;
}

export interface CreativeReel extends CreativeImage {
  poster: string;
}

export interface CreativeClient {
  id: string;
  name: string;
  handle: string;
  instagram: string;
  logo: string;
  reels: CreativeReel[];
  posts: CreativeImage[];
  carousels: { title: string; slides: CreativeImage[] }[];
}

/** One-time design jobs (logos, posters, banners) — not ongoing account management. */
export interface OneTimeDesign extends CreativeImage {
  client: string;
  type: string;
  /** Show the whole image on white instead of cropping (logos). */
  logo?: boolean;
  /** Very wide artwork (e.g. a banner) spans the full row. */
  wide?: boolean;
}

export const ONE_TIME_DESIGNS: OneTimeDesign[] = [
  { client: 'Shyamal', type: 'Launch poster', src: 'assets/projects/designs/shyamal-coming-soon.webp', caption: 'Shyamal: “Coming soon” launch poster' },
  { client: 'ARS', type: 'Logo design', src: 'assets/projects/designs/ars-logo.webp', caption: 'ARS: logo for a clothing brand', logo: true },
  { client: 'Chaitrak', type: 'Brand banner', src: 'assets/projects/designs/chaitrak-banner.webp', caption: 'Chaitrak: brand banner', wide: true },
];

export const CREATIVE_CLIENTS: CreativeClient[] = [
  {
    id: 'sanket-arch',
    name: 'Sanket Arch',
    handle: '@sanket.arch',
    instagram: 'https://www.instagram.com/sanket.arch/',
    logo: 'assets/projects/sanket-arch-logo.webp',
    reels: [
      { src: 'assets/projects/sanket-arch/reel-1.mp4', poster: 'assets/projects/sanket-arch/reel-1.jpg', caption: 'Design expo walkthrough' },
      { src: 'assets/projects/sanket-arch/reel-2.mp4', poster: 'assets/projects/sanket-arch/reel-2.jpg', caption: 'ACE 2026 highlights' },
    ],
    posts: [
      { src: 'assets/projects/sanket-arch/post-1.webp', caption: 'Concept to reality: sketch to finished living room' },
    ],
    carousels: [
      {
        title: 'Room series',
        slides: [
          { src: 'assets/projects/sanket-arch/carousel-1.webp', caption: 'शयनZONE: bedroom' },
          { src: 'assets/projects/sanket-arch/carousel-2.webp', caption: 'KITCHENगृह: kitchen' },
          { src: 'assets/projects/sanket-arch/carousel-3.webp', caption: 'नूरROOM: bedroom and dressing area' },
          { src: 'assets/projects/sanket-arch/carousel-4.webp', caption: 'FOOD परिसर: dining area' },
          { src: 'assets/projects/sanket-arch/carousel-5.webp', caption: 'बैठकROOM: living room' },
        ],
      },
    ],
  },
];
