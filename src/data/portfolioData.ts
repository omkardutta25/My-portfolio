export interface PortfolioEntry {
  id: string;
  organization: string;
  period: string;
  role: string;
  metrics: string;
  description: string;
  linkLabel?: string;
  linkUrl?: string;
}

export interface InterestTile {
  id: string;
  title: string;
  subtitle: string;
  accent: string;
  columnOffset: number;
}

export interface SocialProfile {
  id: 'instagram' | 'linkedin' | 'whatsapp';
  label: string;
  handle: string;
  href: string;
  accentColor: string;
  hoverBg: string;
  hoverBorder: string;
  ariaLabel: string;
}

export const CONTACT_EMAIL = 'purabidutta155@gmail.com';
export const WHATSAPP_DISPLAY = '+91 70020 82831';
export const WHATSAPP_RAW = '7002082831';
export const WHATSAPP_URL =
  'https://wa.me/917002082831?text=Hi%20Omkar%2C%20I%27d%20love%20to%20discuss%20SEO%20%26%20Ads%20growth%20for%20my%20brand.';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/reodomkar';
export const INSTAGRAM_URL =
  'https://www.instagram.com/reodomkar?utm_source=ig_web_button_share_sheet&cnvx=ZDNlZDc0MzIxNw==';

export const SOCIAL_PROFILES: SocialProfile[] = [
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@reodomkar',
    href: INSTAGRAM_URL,
    accentColor: '#FB7185',
    hoverBg: 'rgba(251, 113, 133, 0.10)',
    hoverBorder: 'rgba(251, 113, 133, 0.45)',
    ariaLabel: 'Follow Omkar Dutta on Instagram (@reodomkar)',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'in/reodomkar',
    href: LINKEDIN_URL,
    accentColor: '#38BDF8',
    hoverBg: 'rgba(56, 189, 248, 0.10)',
    hoverBorder: 'rgba(56, 189, 248, 0.45)',
    ariaLabel: 'Connect with Omkar Dutta on LinkedIn (in/reodomkar)',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    handle: '7002082831',
    href: WHATSAPP_URL,
    accentColor: '#34D399',
    hoverBg: 'rgba(52, 211, 153, 0.10)',
    hoverBorder: 'rgba(52, 211, 153, 0.45)',
    ariaLabel: 'Message Omkar Dutta on WhatsApp at 7002082831',
  },
];

export const PORTFOLIO_ENTRIES: PortfolioEntry[] = [
  {
    id: 'velora-d2c',
    organization: 'Velora Commerce (D2C Apparel)',
    period: '2025 — Present',
    role: 'Lead SEO & Performance Marketing Strategist',
    metrics: '4.9x Blended ROAS · +265% Organic Revenue in 8 Months',
    description:
      'Rebuilt site-wide technical SEO architecture, programmatic collection schema, and Core Web Vitals while scaling Meta Advantage+ Shopping and Google Performance Max budgets past ₹45L/month. Cut blended customer acquisition cost by 37% through weekly creative testing sprints and server-side Meta CAPI attribution.',
    linkLabel: 'Discuss Similar Growth',
    linkUrl: WHATSAPP_URL,
  },
  {
    id: 'finpulse-saas',
    organization: 'FinPulse B2B SaaS',
    period: '2024 — 2025',
    role: 'SEO Manager & Google Ads Architect',
    metrics: '+310% Non-Branded Organic Signups · 42% Lower CPL',
    description:
      'Engineered a high-intent bottom-of-funnel SEO content hub and exact-match Google Search campaign structure capturing commercial comparison queries. Paired landing page CRO experiments with offline conversion imports into Google Ads to prioritize enterprise-qualified pipeline.',
    linkLabel: 'View Profile on LinkedIn',
    linkUrl: LINKEDIN_URL,
  },
  {
    id: 'aura-clinics',
    organization: 'Aura Aesthetics & Wellness',
    period: '2024',
    role: 'Meta Ads & Local SEO Growth Partner',
    metrics: '6.2x Meta ROAS · Top-3 Google Map Pack Across 11 Locations',
    description:
      'Launched hyper-local Google Business Profile optimization, city-level service pages, and high-converting Instagram Reels lead funnels integrated directly with WhatsApp booking flows. Increased monthly qualified consultations from 190 to 740+ within two quarters.',
    linkLabel: 'View Profile on Instagram',
    linkUrl: INSTAGRAM_URL,
  },
  {
    id: 'novatech-ecom',
    organization: 'NovaTech Consumer Electronics',
    period: '2023 — 2024',
    role: 'Google Shopping & Technical SEO Specialist',
    metrics: '5.4x Google Shopping ROAS · 98/100 Mobile PageSpeed',
    description:
      'Restructured Merchant Center product feeds with margin-tiered custom labels, negative keyword sculpting, and high-velocity Shopping & YouTube retargeting sequences. Eliminated 14,000 crawl-budget waste URLs and doubled non-branded product page impressions.',
  },
  {
    id: 'eduspark-academy',
    organization: 'EduSpark Cohort Platform',
    period: '2022 — 2023',
    role: 'Paid Social & Funnel Strategist',
    metrics: '₹1.8Cr Attributed Revenue · 6.8% Landing Page CVR',
    description:
      'Designed full-funnel Meta Ads acquisition playbooks combining UGC hooks, webinar retargeting ladders, and lookalike audience seeding from high-LTV cohorts. Built automated Looker Studio dashboards uniting GA4, Meta Ads, and Google Ads spend into live cohort ROAS reporting.',
  },
  {
    id: 'meridian-realty',
    organization: 'Meridian Urban Realty',
    period: '2021 — 2022',
    role: 'Digital Marketing & Search Specialist',
    metrics: '+188% Organic Lead Volume · 3.1x Search Impression Share',
    description:
      'Owned end-to-end search visibility, keyword clustering, and high-intent Google Search & Display lead generation for residential launches. Implemented clean GTM event tracking and call-attribution workflows that improved sales-qualified lead rates by 54%.',
  },
];

export const INTEREST_TILES: InterestTile[] = [
  {
    id: 'seo-audits',
    title: 'Technical SEO Audits',
    subtitle: 'Crawl budget, schema & Core Web Vitals',
    accent: '#34D399',
    columnOffset: -24,
  },
  {
    id: 'meta-ads',
    title: 'Meta Ads Creative Lab',
    subtitle: 'Scroll-stopping Reels, hooks & CAPI scaling',
    accent: '#FB7185',
    columnOffset: 18,
  },
  {
    id: 'google-ads',
    title: 'Google Search & PMax',
    subtitle: 'High-intent capture & Shopping feed mastery',
    accent: '#38BDF8',
    columnOffset: -16,
  },
  {
    id: 'cro-funnels',
    title: 'Landing Page CRO',
    subtitle: 'A/B testing, heatmaps & mobile checkout speed',
    accent: '#FBBF24',
    columnOffset: 22,
  },
  {
    id: 'analytics',
    title: 'GA4 & Attribution',
    subtitle: 'Server-side tracking & Looker Studio BI',
    accent: '#A78BFA',
    columnOffset: -20,
  },
  {
    id: 'brand-growth',
    title: 'Content & Retention',
    subtitle: 'Topical authority clusters & lifecycle LTV',
    accent: '#34D399',
    columnOffset: 16,
  },
];

export const RESUME_SKILLS = [
  {
    category: 'SEO & Organic Growth',
    items: [
      'Technical SEO & Crawl Architecture',
      'On-Page & Topical Authority Clusters',
      'Core Web Vitals & Mobile SEO',
      'Schema Markup (JSON-LD)',
      'Local SEO & Google Map Pack',
      'Link Acquisition & Digital PR',
    ],
  },
  {
    category: 'Paid Media (Meta & Google)',
    items: [
      'Google Search, PMax & Shopping Ads',
      'Meta Ads (Advantage+ & Scaling)',
      'Creative Hook Testing & UGC Strategy',
      'Retargeting & WhatsApp Lead Funnels',
      'Bidding, ROAS & Budget Pacing',
      'YouTube & Display Remarketing',
    ],
  },
  {
    category: 'Analytics, CRO & Stack',
    items: [
      'GA4, Google Tag Manager & Meta CAPI',
      'Google Search Console & Looker Studio',
      'Ahrefs, Semrush & Screaming Frog',
      'Landing Page CRO & Heatmaps',
      'Merchant Center Feed Optimization',
      'Attribution Modeling & SQL/Sheets',
    ],
  },
];

export const RESUME_EDUCATION = {
  institution: 'Certifications & Marketing Credentials',
  degree: 'Google Ads Certified (Search, Shopping, Measurement) · Meta Media Buying · Technical SEO',
  period: '2021 — 2026',
  coursework: [
    'Technical Search Architecture',
    'Performance Creative Analytics',
    'Server-Side Conversion Tracking',
    'Full-Funnel Revenue Attribution',
  ],
};
