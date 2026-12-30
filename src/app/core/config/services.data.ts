/** SERVICES DATA — edit service names, descriptions and deliverables here. */
export interface ServiceItem {
  id: string;
  no: string;
  title: string;
  icon: string;
  description: string;
  items: string[];
}

export interface ServiceGroup {
  id: string;
  title: string;
  icon: string;
  description: string;
  items: string[];
}

export const MARKETING_SERVICES: ServiceItem[] = [
  {
    id: 'social-media',
    no: '01',
    title: 'Social Media Management',
    icon: 'share',
    description: 'We plan, design and publish your posts, reply to comments and messages, and show you what worked.',
    items: ['Instagram Management', 'Facebook Management', 'LinkedIn Management', 'Social Media Strategy', 'Content Calendar', 'Account Management', 'Community Management', 'Audience Engagement', 'Social Media Analytics'],
  },
  {
    id: 'graphic-design',
    no: '02',
    title: 'Graphic Designing & Creative Content',
    icon: 'pen',
    description: 'Posts, carousels, festival creatives and ads that look like your brand and are easy to understand at a glance.',
    items: ['Instagram Static Posts', 'Carousel Posts', 'Promotional Creatives', 'Festival Posts', 'Brand Creatives', 'Advertising Creatives', 'Infographics', 'Business Promotional Designs', 'Social Media Templates'],
  },
  {
    id: 'video',
    no: '03',
    title: 'Reels & Video Editing',
    icon: 'play',
    description: 'Reels, product videos and video ads, edited for people watching on a phone.',
    items: ['Instagram Reels', 'Promotional Videos', 'Product Videos', 'Business Reels', 'Short-Form Video Content', 'Video Editing', 'Motion Graphics', 'Video Advertisements'],
  },
  {
    id: 'seo',
    no: '04',
    title: 'Search Engine Optimization (SEO)',
    icon: 'search',
    description: 'We fix your website, improve its content and build its reputation so people find you on Google.',
    items: ['On-Page SEO', 'Off-Page SEO', 'Technical SEO', 'Keyword Research', 'Website Optimization', 'Local SEO', 'SEO Audits', 'Content Optimization', 'Competitor Analysis'],
  },
  {
    id: 'geo',
    no: '05',
    title: 'Generative Engine Optimization (GEO)',
    icon: 'spark',
    description: 'More people now ask ChatGPT, Gemini and other AI tools. We help those tools find your business and describe it correctly.',
    items: ['AI Search Visibility', 'Generative Search Optimization', 'Brand Visibility in AI Search', 'Structured Content Optimization', 'Entity Optimization', 'Brand Authority Building'],
  },
  {
    id: 'ads',
    no: '06',
    title: 'Paid Advertising & Campaign Management',
    icon: 'target',
    description: 'Meta and Google ads with a clear goal and budget. We test, improve and report what each campaign brought in.',
    items: ['Meta Ads', 'Instagram Ads', 'Facebook Ads', 'Google Ads', 'Campaign Strategy', 'Lead Generation', 'Retargeting', 'Conversion Optimization', 'Performance Reporting'],
  },
  {
    id: 'stories',
    no: '07',
    title: 'Instagram Stories & Promotions',
    icon: 'circle',
    description: 'Regular stories and promotions that keep your followers aware of you between posts.',
    items: ['Instagram Story Management', 'Promotional Stories', 'Story Designing', 'Story Boosting', 'Engagement Campaigns', 'Brand Awareness Campaigns', 'Story Content Strategy'],
  },
  {
    id: 'email',
    no: '08',
    title: 'Email Marketing',
    icon: 'mail',
    description: 'Newsletters, offers and automatic emails that bring customers back.',
    items: ['Email Campaign Design', 'Promotional Emails', 'Newsletter Management', 'Email Automation', 'Lead Nurturing', 'Email Campaign Analytics'],
  },
  {
    id: 'branding',
    no: '09',
    title: 'Brand Identity & Strategy',
    icon: 'diamond',
    description: 'A logo, colours, fonts and rules that keep your business looking the same everywhere.',
    items: ['Logo Design', 'Brand Identity', 'Brand Guidelines', 'Brand Positioning', 'Creative Direction', 'Marketing Strategy', 'Visual Identity Systems'],
  },
  {
    id: 'consultation',
    no: '10',
    title: 'Digital Marketing Consultation',
    icon: 'compass',
    description: 'We review your marketing, tell you what to fix first and give you a plan you can follow.',
    items: ['Business Growth Strategy', 'Competitor Analysis', 'Marketing Audits', 'Social Media Audits', 'Campaign Planning', 'Digital Presence Audits'],
  },
];

export const DEV_SERVICES: ServiceGroup[] = [
  {
    id: 'websites',
    title: 'Website Development',
    icon: 'globe',
    description: 'Fast websites that work on every phone, are easy to find on Google and make it simple to contact you or buy.',
    items: ['Business Websites', 'Corporate Websites', 'Portfolio Websites', 'Landing Pages', 'E-commerce Websites', 'WordPress Websites', 'Custom Websites', 'Responsive Websites'],
  },
  {
    id: 'web-apps',
    title: 'Web Application Development',
    icon: 'layers',
    description: 'Dashboards, CRMs and management systems that replace registers and spreadsheets in your daily work.',
    items: ['Custom Web Applications', 'Admin Dashboards', 'CRM Systems', 'ERP Solutions', 'SaaS Platforms', 'Management Systems', 'API Integrations', 'Database-Driven Applications'],
  },
  {
    id: 'mobile',
    title: 'Mobile Application Development',
    icon: 'phone',
    description: 'Android and iOS apps, from the first screen design to the store listing and updates.',
    items: ['Android Applications', 'iOS Applications', 'Cross-Platform Applications', 'Flutter Applications', 'React Native Applications', 'Business Applications', 'Custom Mobile Applications'],
  },
  {
    id: 'uiux',
    title: 'UI/UX Design',
    icon: 'pen',
    description: 'We plan the screens and let you try a clickable version before any code is written.',
    items: ['Website UI/UX', 'Mobile App UI/UX', 'Wireframing', 'Prototyping', 'Dashboard Design', 'User Experience Optimization'],
  },
];

export const TECH_STACK: { group: string; items: string[] }[] = [
  { group: 'Frontend', items: ['Angular', 'React', 'Next.js', 'HTML', 'CSS', 'JavaScript', 'TypeScript'] },
  { group: 'Backend', items: ['Java', 'Spring Boot', 'Node.js'] },
  { group: 'Database', items: ['PostgreSQL', 'MySQL', 'Firebase'] },
  { group: 'Mobile', items: ['Flutter', 'React Native'] },
];

export const DEV_PROCESS = [
  { title: 'Requirement Analysis', text: 'We understand your goals, users, features and constraints, then define a clear scope.' },
  { title: 'UI/UX Design', text: 'Wireframes and high-fidelity designs that you review and approve before a line of code.' },
  { title: 'Development', text: 'Clean, scalable code built in iterations with regular demos and transparent progress.' },
  { title: 'Testing', text: 'Functional, responsive and performance testing across devices and browsers.' },
  { title: 'Deployment', text: 'Secure launch to production with domain, hosting and analytics configured.' },
  { title: 'Maintenance & Support', text: 'Updates, monitoring and improvements so your product keeps getting better.' },
];

export const CONTACT_SERVICES = [
  'Social Media Management', 'Graphic Designing', 'Reels & Video Editing', 'SEO', 'GEO', 'Meta Ads',
  'Google Ads', 'Email Marketing', 'Branding', 'Website Development', 'Web Application Development',
  'Mobile App Development', 'UI/UX Design', 'Complete Digital Marketing', 'Other',
];

/** Choosing any of these asks the client for their social media accounts. */
export const SOCIAL_SERVICES = ['Social Media Management', 'Reels & Video Editing', 'Meta Ads', 'Complete Digital Marketing'];

export const BUDGETS = ['Under ₹10,000', '₹10,000 – ₹25,000', '₹25,000 – ₹50,000', '₹50,000 – ₹1,00,000', '₹1,00,000+'];
