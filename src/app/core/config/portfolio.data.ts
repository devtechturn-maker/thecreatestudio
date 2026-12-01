/**
 * PORTFOLIO DATA — add, edit or remove projects here.
 *
 * Real client work only. `demo: true` would label an entry as a sample concept.
 *
 * Images: put files in /public/assets/projects/ and reference them as
 * 'assets/projects/your-image.jpg'.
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
  category: PortfolioCategory;
  image: string;
  /** The image is a logo: shown whole on a white background instead of cropped. */
  logo?: boolean;
  summary: string;
  details: string;
  technologies: string[];
  liveUrl?: string;
  /** Button text for liveUrl; defaults to "Visit Live Website". */
  liveLabel?: string;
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
  demo: boolean;
}

export const PROJECTS: Project[] = [
  {
    slug: 'sanket-arch',
    title: 'Sanket Arch',
    category: 'Digital Marketing',
    image: 'assets/projects/sanket-arch-logo.webp',
    logo: true,
    summary: 'Instagram management for Sanket Arch: posts, reels and the account day to day.',
    details: 'We manage Sanket Arch’s Instagram account end to end, planning and designing posts, creating reels and keeping the feed active.',
    technologies: ['Instagram', 'Social Media Management', 'Post Design', 'Reels'],
    posts: [
      { src: 'assets/projects/sanket-arch/post-1.webp', caption: 'Concept to reality: sketch to finished living room' },
    ],
    galleryTitle: 'Carousel post',
    gallery: [
      { src: 'assets/projects/sanket-arch/carousel-1.webp', caption: 'शयनZONE: bedroom' },
      { src: 'assets/projects/sanket-arch/carousel-2.webp', caption: 'KITCHENगृह: kitchen' },
      { src: 'assets/projects/sanket-arch/carousel-3.webp', caption: 'नूरROOM: bedroom and dressing area' },
      { src: 'assets/projects/sanket-arch/carousel-4.webp', caption: 'FOOD परिसर: dining area' },
      { src: 'assets/projects/sanket-arch/carousel-5.webp', caption: 'बैठकROOM: living room' },
    ],
    reels: [
      { src: 'assets/projects/sanket-arch/reel-1.mp4', poster: 'assets/projects/sanket-arch/reel-1.jpg', caption: 'Design expo walkthrough' },
      { src: 'assets/projects/sanket-arch/reel-2.mp4', poster: 'assets/projects/sanket-arch/reel-2.jpg', caption: 'ACE 2026 highlights' },
    ],
    liveUrl: 'https://www.instagram.com/sanket.arch/',
    liveLabel: 'View on Instagram',
    featured: true,
    size: 'normal',
    demo: false,
  },
  {
    slug: 'society-assets',
    title: 'Society Assets',
    category: 'Mobile Applications',
    image: 'assets/projects/society-assets/cover.jpg',
    summary: 'Society management app for housing societies: maintenance, accounts, members and gate security.',
    details:
      'One app for the chairman, committee, members and security guards. Societies raise monthly maintenance bills, record cash and online payments, track income and expenses, and email PDF reports. Members pay dues, raise complaints, vote in AGMs and create guest passes, while guards manage visitors at the gate.',
    technologies: ['React Native', 'Angular', 'Java', 'Spring Boot', 'Android App', 'PDF Reports'],
    liveUrl: 'https://societyassets.in/',
    gallery: [
      { src: 'assets/projects/society-assets/chairman-dashboard.jpg', caption: 'Chairman dashboard with collections, dues and balances' },
      { src: 'assets/projects/society-assets/monthly-bills.jpg', caption: 'Monthly maintenance bills, paid and unpaid' },
      { src: 'assets/projects/society-assets/income-expenses.jpg', caption: 'Income and expenses with cash and online entries' },
      { src: 'assets/projects/society-assets/member-pay.jpg', caption: 'Member home: pay maintenance and read notices' },
      { src: 'assets/projects/society-assets/agm-voting.jpg', caption: 'AGM quorum and resolution voting' },
      { src: 'assets/projects/society-assets/committee-tasks.jpg', caption: 'Committee tasks' },
      { src: 'assets/projects/society-assets/guest-pass.jpg', caption: 'One-time guest pass code' },
      { src: 'assets/projects/society-assets/gate-dashboard.jpg', caption: 'Security guard gate dashboard' },
      { src: 'assets/projects/society-assets/sos.jpg', caption: 'SOS alert to security and office' },
      { src: 'assets/projects/society-assets/create-society.jpg', caption: 'Create a society in a few steps' },
      { src: 'assets/projects/society-assets/chairman-menu.jpg', caption: 'Chairman menu: accounts, services, reports and contracts' },
      { src: 'assets/projects/society-assets/pay-maintenance.jpg', caption: 'Member pays maintenance by UPI or bank transfer' },
      { src: 'assets/projects/society-assets/reports.jpg', caption: 'Reports for collections and dues' },
      { src: 'assets/projects/society-assets/complaint-detail.jpg', caption: 'Complaint details and status' },
      { src: 'assets/projects/society-assets/agm-result.jpg', caption: 'AGM resolution result' },
      { src: 'assets/projects/society-assets/asset-register.jpg', caption: 'Society asset register' },
      { src: 'assets/projects/society-assets/family-members.jpg', caption: 'Family members and household' },
      { src: 'assets/projects/society-assets/guest-form.jpg', caption: 'Create a guest pass' },
      { src: 'assets/projects/society-assets/guard-new-visitor.jpg', caption: 'Guard registers a new visitor' },
      { src: 'assets/projects/society-assets/blacklist-warning.jpg', caption: 'Blacklist warning at the gate' },
    ],
    featured: true,
    size: 'normal',
    demo: false,
  },
  {
    slug: 'shootzone',
    title: 'ShootZone Photography',
    category: 'Website Development',
    image: 'assets/projects/shootzone.jpg',
    summary: 'Portfolio website for a wedding photography studio in Ahmedabad.',
    details:
      'An elegant, image-first website that shows ShootZone’s wedding work through galleries and couple stories, with an enquiry form and WhatsApp chat so couples can book their date.',
    technologies: ['JavaScript (ES6+)', 'JSX', 'styled-components', 'HTML5', 'Sanity', 'GROQ', 'Responsive Website'],
    liveUrl: 'https://shootzone.in/',
    featured: true,
    size: 'normal',
    demo: false,
  },
];
