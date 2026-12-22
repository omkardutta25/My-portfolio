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
    /**
     * Swap this single URL when moving Unit Economics to a custom domain path
     * (e.g. 'https://desimuchads.in/services/unit-economics').
     */
    unitEconomics: string;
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
  name: 'DESI MUCHADS DIGITAL LLP',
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
    unitEconomics: 'https://desimuchads-web.vercel.app/services/unit-economics',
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
  phoneDisplay: COMPANY_CONFIG.phoneDisplay,
  phoneRaw: COMPANY_CONFIG.phoneRaw,
  location: COMPANY_CONFIG.locationLine,
  hqFull: `${COMPANY_CONFIG.hqLocation} · Presence in ${COMPANY_CONFIG.presence}`,
  summary:
    'Co-founder & CFO at Desi Muchads Digital LLP — pairing business process analysis, data visualization, and consultative financial-product experience with hands-on execution across unit economics, growth operations, and digital systems.',
  languages: ['English', 'Hindi', 'Bengali', 'Assamese', 'Kannada'],
  interests: ['Playing Guitar', 'Singing', 'Photography', 'Cooking', 'Travelling'],
  socials: SOCIAL_LINKS,
};

/**
 * Verified Desi Muchads Digital LLP studio-wide proof points.
 * Always display with explicit studio attribution — never as solo resume claims.
 */
export const STUDIO_METRICS: StudioMetric[] = [
  {
    value: '5.8x',
    label: 'Blended ROAS',
    attribution: 'Desi Muchads studio metric',
  },
  {
    value: 'Sub-₹350',
    label: 'Customer Acquisition Cost',
    attribution: 'Desi Muchads studio metric',
  },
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
    title: 'CFO-Led Unit Economics & Margin Auditing',
    subtitle: 'Directly led by Omkar Dutta — margin clarity, CAC/LTV discipline, and decision reporting.',
    href: COMPANY_CONFIG.links.unitEconomics,
    ledByOmkar: true,
  },
  {
    id: 'paid-ads',
    index: '02',
    title: 'Paid Ads (Meta & Google Ads)',
    subtitle: 'Full-funnel acquisition architectures engineered for measurable ROI.',
    href: COMPANY_CONFIG.links.mainSite,
  },
  {
    id: 'social-media',
    index: '03',
    title: 'Social Media Management',
    subtitle: 'Brand storytelling, retention calendars, and creative consistency.',
    href: COMPANY_CONFIG.links.mainSite,
  },
  {
    id: 'web-erp-seo',
    index: '04',
    title: 'Web, Next.js/React Storefronts, Custom ERP & Technical SEO',
    subtitle: 'Fast, resilient software systems and crawl-ready storefronts.',
    href: COMPANY_CONFIG.links.mainSite,
  },
  {
    id: 'branding',
    index: '05',
    title: 'Branding & Visual Identity Systems',
    subtitle: 'Distinctive design languages built to stand apart in crowded categories.',
    href: COMPANY_CONFIG.links.mainSite,
  },
  {
    id: 'ecommerce-cro',
    index: '06',
    title: 'E-Commerce & Shopify CRO Services',
    subtitle: 'Conversion-focused journeys removing friction from first visit to checkout.',
    href: COMPANY_CONFIG.links.mainSite,
  },
  {
    id: 'quick-commerce',
    index: '07',
    title: 'Quick Commerce Scaling',
    subtitle: 'Category positioning and demand execution across Blinkit, Zepto, and Instamart.',
    href: COMPANY_CONFIG.links.mainSite,
  },
  {
    id: 'packaging',
    index: '08',
    title: 'Packaging & Label Production',
    subtitle: 'Shelf-ready physical identity systems aligned with D2C brand economics.',
    href: COMPANY_CONFIG.links.mainSite,
  },
];

export const CAPABILITY_PILLARS: CapabilityPillar[] = [
  {
    id: 'analytics-reporting',
    index: '01',
    title: 'Business Process, Analytics & Reporting',
    sourceLabel: 'PGDM · Cloud Counselage · Power BI Workshop',
    skills: [
      'Data Analysis & Interpretation',
      'Data Visualization & Reporting',
      'Decision-Making Support',
      'Market & Competitor Analysis',
      'Analytical Thinking',
    ],
    tools: ['SQL', 'Python', 'Power BI', 'Microsoft Excel', 'PowerPoint'],
    clientValue:
      'Turns scattered acquisition, ops, and finance inputs into clear dashboards and margin-grounded decision briefs.',
  },
  {
    id: 'client-advisory',
    index: '02',
    title: 'Financial Product Advisory & Client Enablement',
    sourceLabel: 'Teleperformance (Kotak Business Loan) · Inside Sales Resume',
    skills: [
      'Consultative Financial Advisory',
      'Client Onboarding & Enablement',
      'Client Engagement & Objection Handling',
      'Building Customer Relationships',
      'Cold Calling & Email Outreach',
    ],
    tools: ['CRM Tools'],
    clientValue:
      'Anchors founder conversations in plain commercial language — aligning onboarding, expectations, and retention early.',
  },
  {
    id: 'process-agile',
    index: '03',
    title: 'Product Thinking, Agile & Execution',
    sourceLabel: 'Cloud Counselage · NPTEL (IIT Kanpur) · Scaled Agile · ASM',
    skills: [
      'Business Process Analysis',
      'Process Flowchart Creation',
      'Product Design & Roadmap',
      'Agile & Scrum Methodologies',
      'Project Management & Task Distribution',
    ],
    tools: ['Process Diagrams', 'Workflow Documentation'],
    clientValue:
      'Maps operational bottlenecks and runs disciplined sprints across paid media, engineering, and quick-commerce delivery.',
  },
  {
    id: 'marketing-comm',
    index: '04',
    title: 'Marketing Strategy & Brand Communication',
    sourceLabel: 'Klay Barista Cafe Live Project · Marketing & Inside Sales Resumes',
    skills: [
      'Marketing Communication',
      'Understanding Customer Expectations',
      'Content & Collateral Creation',
      'Marketing Collaboration',
      'Event Planning & Coordination',
    ],
    tools: ['Canva & Visual Design Tools'],
    clientValue:
      'Keeps creative collateral, pitch decks, and campaign narratives tightly coupled to customer expectations.',
  },
  {
    id: 'ai-foundations',
    index: '05',
    title: 'AI-Assisted Operations & Technical Foundations',
    sourceLabel: 'BCA (Computer Applications) · Office Master Workshop',
    skills: [
      'Computer Applications Foundation',
      'AI in Business Workflows',
      'Structured Documentation',
      'Problem Solving & Critical Thinking',
    ],
    tools: ['ChatGPT', 'Power BI'],
    clientValue:
      'Accelerates research, reporting synthesis, and practical scoping alongside Desi Muchads engineering teams.',
  },
];

export const EXPERIENCE_TIMELINE: ExperienceEntry[] = [
  {
    id: 'desi-muchads',
    organization: 'DESI MUCHADS DIGITAL LLP',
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
    score: 'CGPA: 7.27 / 10',
    note: 'Nominated as Head of the COSCA Club at MSRIM.',
  },
  {
    id: 'msrcasc-bca',
    institution: 'MS Ramaiah College of Arts Science & Commerce',
    degree: 'BCA — Computer Applications (Full Time)',
    period: '2017 – 2020',
    score: 'Percentage: 55 / 100',
  },
  {
    id: 'kvs-12',
    institution: 'Kendriya Vidyalaya Sangathan, Dibrugarh',
    degree: '12th Standard · CBSE',
    period: '2017',
    score: 'Percentage: 54.20 / 100',
  },
  {
    id: 'kvs-10',
    institution: 'Kendriya Vidyalaya Sangathan, Karnataka',
    degree: '10th Standard · CBSE',
    period: '2015',
    score: 'CGPA: 6 / 10',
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
    title: 'Nominated as Head of the COSCA Club',
    organization: 'MS Ramaiah Institute of Management (MSRIM)',
  },
  {
    id: 'college-fest',
    title: 'Core Team, Event Organizer & Volunteer',
    organization: 'College Fest & Campus Events',
  },
  {
    id: 'solo-singing',
    title: '1st Prize — Solo Singing',
    organization: 'Club Events',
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
