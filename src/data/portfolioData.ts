export interface SocialLinks {
  instagram: string;
  linkedin: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  whatsappUrl: string;
}

export interface CompanyConfig {
  name: string;
  shortName: string;
  tagline: string;
  ethos: string;
  hqLocation: string;
  presence: string;
  locationLine: string;
  email: string;
  phoneDisplay: string;
  phoneRaw: string;
  links: {
    mainSite: string;
    about: string;
    contact: string;
    services: string;
    work: string;
    unitEconomics: string;
    metaGoogleAds: string;
    socialMedia: string;
    webDev: string;
    branding: string;
    ecommerce: string;
    quickCommerce: string;
    packaging: string;
  };
}

export interface StudioMetric {
  value: string;
  label: string;
  attribution: string;
}

export interface StudioDiscipline {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  href: string;
  ledByOmkar?: boolean;
}

export interface CapabilityPillar {
  id: string;
  index: string;
  title: string;
  sourceLabel: string;
  skills: string[];
  tools: string[];
  clientValue: string;
}

export interface ExperienceEntry {
  id: string;
  organization: string;
  entityTag: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
  skills?: string[];
  sourceNote: string;
  isCurrent?: boolean;
}

export interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  period: string;
  score: string;
  note?: string;
  focusAreas?: string[];
  summary?: string;
}

export interface CertificationEntry {
  id: string;
  title: string;
  issuer: string;
  date?: string;
  skills: string[];
  detail: string;
  variantNote?: string;
}

export const COMPANY_CONFIG: CompanyConfig = {
  name: 'DESI MUCHADS',
  shortName: 'Desi Muchads',
  tagline: 'Where Tech Meets Creativity',
  ethos: 'Personal Scale. Serious Craft.',
  hqLocation: 'Hosapalaya / HSR, Bengaluru, Karnataka 560068',
  presence: 'New Delhi & Mumbai',
  locationLine: 'Bengaluru (HQ) · New Delhi · Mumbai',
  email: 'thedesimuchads@gmail.com',
  phoneDisplay: '+91 70020 82831',
  phoneRaw: '7002082831',
  links: {
    mainSite: 'https://desimuchads.in',
    about: 'https://desimuchads.in/about',
    contact: 'https://desimuchads.in/contact',
    services: 'https://desimuchads.in/services',
    work: 'https://desimuchads.in/work',
    unitEconomics: 'https://desimuchads.in/services',
    metaGoogleAds: 'https://desimuchads.in/services/meta-google-ads',
    socialMedia: 'https://desimuchads.in/services/social-media',
    webDev: 'https://desimuchads.in/services/web-development',
    branding: 'https://desimuchads.in/services/branding',
    ecommerce: 'https://desimuchads.in/services/ecommerce-services',
    quickCommerce: 'https://desimuchads.in/services/quick-commerce',
    packaging: 'https://desimuchads.in/services/packaging-label',
  },
};

export const SOCIAL_LINKS: SocialLinks = {
  instagram:
    'https://www.instagram.com/reodomkar?utm_source=ig_web_button_share_sheet&cnvx=ZDNlZDc0MzIxNw==',
  linkedin: 'https://www.linkedin.com/in/reodomkar',
  whatsappNumber: '7002082831',
  whatsappDisplay: '+91 70020 82831',
  whatsappUrl:
    'https://wa.me/917002082831?text=Hi%20Omkar%2C%20I%27d%20like%20to%20discuss%20a%20strategy%20or%20margin%20audit%20with%20Desi%20Muchads.',
};

export const EXECUTIVE_PROFILE = {
  name: 'Omkar Dutta',
  title: 'Co-founder & Chief Financial Officer (CFO)',
  shortTitle: 'Co-founder & CFO',
  company: COMPANY_CONFIG.name,
  email: COMPANY_CONFIG.email,
  directEmails: ['omkardutta25@gmail.com', 'omkardesimuchads@gmail.com'],
  phoneDisplay: COMPANY_CONFIG.phoneDisplay,
  phoneRaw: COMPANY_CONFIG.phoneRaw,
  location: COMPANY_CONFIG.locationLine,
  hqFull: `${COMPANY_CONFIG.hqLocation} · Presence in ${COMPANY_CONFIG.presence}`,
  summary:
    'Co-founder & CFO at Desi Muchads. I bring clear numbers, business process thinking, and reporting rigor to paid ads, e-commerce, and digital products.',
  languages: ['English', 'Hindi', 'Bengali', 'Assamese', 'Kannada'],
  interests: ['Playing Guitar', 'Singing', 'Photography', 'Cooking', 'Travelling'],
  socials: SOCIAL_LINKS,
};

/**
 * Verified Desi Muchads studio-wide proof points.
 * Always display with explicit studio attribution — never as solo resume claims.
 */
export const STUDIO_METRICS: StudioMetric[] = [
  {
    value: '33',
    label: 'Flagships Shipped',
    attribution: 'Desi Muchads studio metric',
  },
  {
    value: '99',
    label: 'PageSpeed Core Score',
    attribution: 'Desi Muchads studio metric',
  },
];

export const STUDIO_DISCIPLINES: StudioDiscipline[] = [
  {
    id: 'unit-economics',
    index: '01',
    title: 'Unit Economics & Margin Auditing',
    subtitle: 'Led by Omkar — clear pricing, profit margins, and spend accountability.',
    href: COMPANY_CONFIG.links.services,
    ledByOmkar: true,
  },
  {
    id: 'paid-ads',
    index: '02',
    title: 'Paid Ads (Meta & Google Ads)',
    subtitle: 'Focused ad campaigns built for real sales, not vanity clicks.',
    href: COMPANY_CONFIG.links.metaGoogleAds,
  },
  {
    id: 'social-media',
    index: '03',
    title: 'Social Media Management',
    subtitle: 'Consistent content and storytelling that builds audience trust.',
    href: COMPANY_CONFIG.links.socialMedia,
  },
  {
    id: 'web-erp-seo',
    index: '04',
    title: 'Websites, Custom ERP & Technical SEO',
    subtitle: 'Fast Next.js/React storefronts and clean internal software.',
    href: COMPANY_CONFIG.links.webDev,
  },
  {
    id: 'branding',
    index: '05',
    title: 'Branding & Visual Identity',
    subtitle: 'Clear brand design that stands out in crowded markets.',
    href: COMPANY_CONFIG.links.branding,
  },
  {
    id: 'ecommerce-cro',
    index: '06',
    title: 'E-Commerce & Shopify CRO',
    subtitle: 'Simpler shopping journeys that turn more visitors into buyers.',
    href: COMPANY_CONFIG.links.ecommerce,
  },
  {
    id: 'quick-commerce',
    index: '07',
    title: 'Quick Commerce Scaling',
    subtitle: 'Growth and positioning on Blinkit, Zepto, and Instamart.',
    href: COMPANY_CONFIG.links.quickCommerce,
  },
  {
    id: 'packaging',
    index: '08',
    title: 'Packaging & Label Production',
    subtitle: 'Shelf-ready packaging designed around product unit costs.',
    href: COMPANY_CONFIG.links.packaging,
  },
];

export const CAPABILITY_PILLARS: CapabilityPillar[] = [
  {
    id: 'analytics-reporting',
    index: '01',
    title: 'Analytics & Reporting',
    sourceLabel: 'PGDM · Cloud Counselage',
    skills: ['Data Analysis', 'Visualization & Reporting', 'Market Research', 'Decision Support'],
    tools: ['SQL', 'Python', 'Power BI', 'Excel'],
    clientValue: 'Turns raw sales and ad numbers into simple dashboards and clear next steps.',
  },
  {
    id: 'client-advisory',
    index: '02',
    title: 'Client Advisory & Onboarding',
    sourceLabel: 'Teleperformance · Kotak Business Loan',
    skills: ['Consultative Sales', 'Client Onboarding', 'Relationship Building', 'Objection Handling'],
    tools: ['CRM Tools'],
    clientValue: 'Keeps business conversations clear, honest, and focused on real goals from day one.',
  },
  {
    id: 'process-agile',
    index: '03',
    title: 'Process Mapping & Delivery',
    sourceLabel: 'Cloud Counselage · Agile Training',
    skills: ['Process Analysis', 'Flowcharts', 'Product Roadmaps', 'Agile & Scrum'],
    tools: ['Workflow Diagrams', 'Documentation'],
    clientValue: 'Removes bottlenecks and keeps marketing, web, and commerce teams on schedule.',
  },
  {
    id: 'marketing-comm',
    index: '04',
    title: 'Marketing & Brand Communication',
    sourceLabel: 'Klay Barista Live Project',
    skills: ['Customer Insights', 'Content & Collateral', 'Campaign Messaging', 'Coordination'],
    tools: ['Canva', 'Visual Decks'],
    clientValue: 'Connects creative ideas directly to what customers actually care about.',
  },
  {
    id: 'ai-foundations',
    index: '05',
    title: 'Tech & AI Workflows',
    sourceLabel: 'BCA · Power BI Workshop',
    skills: ['Computer Applications', 'AI in Business', 'Structured Research', 'Problem Solving'],
    tools: ['ChatGPT', 'Power BI'],
    clientValue: 'Speeds up research, reporting, and planning with practical everyday tools.',
  },
];

export const EXPERIENCE_TIMELINE: ExperienceEntry[] = [
  {
    id: 'desi-muchads',
    organization: 'DESI MUCHADS',
    entityTag: 'Executive Leadership · Current Studio',
    role: 'Co-founder & Chief Financial Officer (CFO)',
    period: 'Current',
    location: 'Bengaluru (HQ) · New Delhi · Mumbai',
    summary:
      'Co-leading an independent performance marketing, commerce, and engineering studio built on senior founder accountability and measurable ROI.',
    highlights: [
      'Leads CFO-led Unit Economics & Margin Auditing — aligning spend, pricing, and delivery discipline across client engagements.',
      'Oversees financial clarity and operational coordination across 7 core studio pillars (Paid Ads, Social, Web/ERP/Tech SEO, Branding, Shopify CRO, Quick Commerce, Packaging).',
      'Champions the studio ethos — "Where Tech Meets Creativity · Personal Scale. Serious Craft." — ensuring creative decisions stay grounded in business viability.',
    ],
    skills: ['Unit Economics & Margin Auditing', 'Studio Governance', 'Cross-Functional Delivery'],
    sourceNote: 'Current role per company profile (start date to be confirmed by Omkar Dutta).',
    isCurrent: true,
  },
  {
    id: 'cloud-counselage',
    organization: 'Cloud Counselage | IT Product & Services',
    entityTag: 'Internship · Verified on Resumes',
    role: 'Product Management Intern',
    period: '05 Jun 2024 – 26 Jul 2024',
    location: 'Remote / India',
    summary:
      'Conducted structured business process analysis for Talent Acquisition, supporting onboarding and training framework design.',
    highlights: [
      'Mapped Talent Acquisition workflows and process flowcharts to support training and onboarding structure.',
      'Designed workflow diagrams and reporting dashboards using Microsoft Excel and PowerPoint.',
      'Supported training design through structured data research, analysis, and visualization.',
    ],
    skills: [
      'Decision-Making Support',
      'Business Process Analysis',
      'Process Flowchart Creation',
      'Data Analysis & Visualization',
    ],
    sourceNote: 'Present on Business Analyst & Management Intern resumes (omitted on Inside Sales variant).',
  },
  {
    id: 'klay-barista',
    organization: 'Klay Barista Cafe Live Project',
    entityTag: 'Live Academic Project · MSRIM',
    role: 'Marketing Strategist (Team of 6)',
    period: '14 Feb 2024 – 14 Mar 2024',
    location: 'Bengaluru, Karnataka',
    summary:
      'Collaborated in a six-member marketing strategy team mentored by Prof. Yashaswini to study customer expectations and relationship building.',
    highlights: [
      'Worked collaboratively as marketing strategists assessing customer expectations and service touchpoints.',
      'Focused on practical customer relationship-building recommendations for a cafe brand setting.',
    ],
    skills: ['Understanding Customer Expectation', 'Building Customer Relationship'],
    sourceNote: 'Verified across all 5 resume files.',
  },
  {
    id: 'teleperformance',
    organization: 'Teleperformance | ITES / BPO | Kotak Business Loan',
    entityTag: 'Full-Time Experience · Financial Products',
    role: 'Customer Service Associate',
    period: '29 Oct 2021 – 17 Sep 2022',
    location: 'India',
    summary:
      'Consultative client engagement for Kotak Business Loan financial products — building long-term customer relationships and resolving objections.',
    highlights: [
      'Engaged clients through consultative interactions to promote Kotak Business Loan financial products.',
      'Built long-term client relationships and addressed objections clearly during commercial conversations.',
      'Developed foundational strength in client onboarding, communication, and relationship management.',
    ],
    skills: ['Consultative Advisory', 'Client Onboarding', 'Objection Handling', 'CRM Tools'],
    sourceNote: 'Verified across all 5 resume files.',
  },
];

export const EDUCATION_LIST: EducationEntry[] = [
  {
    id: 'msrim-pgdm',
    institution: 'MS Ramaiah Institute of Management (MSRIM)',
    degree: 'P.G.D.M. — Marketing, Business Analytics & Data Science',
    period: '2023 – 2025',
    score: '',
    note: 'COSCA Club Head at MSRIM.',
    summary:
      'Postgraduate management specialization blending marketing strategy, business analytics, and data-driven decision making.',
    focusAreas: ['Marketing Strategy', 'Business Analytics', 'Data Science', 'Consumer Insights', 'Live Industry Projects'],
  },
  {
    id: 'msrcasc-bca',
    institution: 'MS Ramaiah College of Arts Science & Commerce',
    degree: 'BCA — Computer Applications (Full Time)',
    period: '2017 – 2020',
    score: '',
    summary:
      'Undergraduate foundation in computer applications, structured problem solving, databases, and software systems.',
    focusAreas: ['Computer Applications', 'Database Basics', 'SQL & Logic', 'Structured Problem Solving'],
  },
];

export const CERTIFICATIONS_LIST: CertificationEntry[] = [
  {
    id: 'nptel-pm',
    title: 'Project Management Certification Course',
    issuer: 'NPTEL (conducted by professors from IIT Kanpur)',
    skills: ['Project Management', 'Task Distribution', 'Time Management'],
    detail: 'Completed structured coursework covering project planning, task allocation, and execution scheduling.',
  },
  {
    id: 'scaled-agile-pm',
    title: 'Product Management (Professional Course)',
    issuer: 'Scaled Agile',
    skills: ['Product Management', 'Product Design', 'Product Roadmap'],
    detail: 'Professional product management course shaping structured product thinking and roadmap discipline.',
  },
  {
    id: 'asm',
    title: 'Agile Scrum Master (ASM)',
    issuer: 'Agile Scrum Master Certification',
    skills: ['Agile Methodology', 'Agile Project Management'],
    detail: 'Covered agile project execution, Scrum workflows, and the responsibilities of a Scrum Master.',
    variantNote: 'Listed on Inside Sales & Management Intern resume versions.',
  },
  {
    id: 'power-bi-workshop',
    title: 'Microsoft Power BI Workshop',
    issuer: 'Office Master',
    date: '09 Jun 2024',
    skills: ['Data Analysis', 'AI in Business', 'Data Visualization'],
    detail: 'Hands-on training in data visualization and applying AI tools for business workflows.',
  },
];

export const LEADERSHIP_AND_HONORS = [
  {
    id: 'cosca',
    title: 'COSCA Club Head',
    organization: 'MS Ramaiah Institute of Management (MSRIM)',
    period: 'MSRIM Campus Leadership',
    summary:
      'Served as Head of the COSCA Club at MSRIM, leading student coordination, communication, and team collaboration across club initiatives.',
    highlights: [
      'Led club coordination and planning across student-run events and collaborative sessions.',
      'Managed team communication, role ownership, and clear timelines for campus activities.',
      'Strengthened leadership, stakeholder alignment, and group decision-making alongside PGDM coursework.',
    ],
  },
];

export const CONSOLIDATED_SKILLS = [
  'SQL',
  'Python',
  'Power BI',
  'Microsoft Excel',
  'PowerPoint',
  'Data Analysis & Interpretation',
  'Data Visualization & Reporting',
  'Business Process Analysis',
  'Process Flowchart Creation',
  'Decision-Making Support',
  'Market & Competitor Analysis',
  'Project Management',
  'Agile & Scrum Methodologies',
  'Product Design & Roadmap',
  'CRM Tools',
  'Client Onboarding & Enablement',
  'Consultative Communication',
  'Cold Calling & Email Outreach',
  'Marketing Communication',
  'Content & Collateral Creation',
  'Canva & Visual Design Tools',
  'ChatGPT & AI in Business',
];
