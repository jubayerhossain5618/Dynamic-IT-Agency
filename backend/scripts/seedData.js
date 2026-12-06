const SIX_CORE_SERVICES = [
  {
    title: 'Meta Ads and Digital Marketing',
    slug: 'meta-ads-and-digital-marketing',
    category: 'Digital Marketing',
    shortDescription:
      'Data-driven Facebook, Instagram, and omnichannel paid ad campaigns engineered to maximize ROAS and lead generation.',
    description:
      'Our Meta Ads and Digital Marketing service helps growing businesses acquire high-intent customers through precision audience targeting, conversion-optimized ad creatives, Meta Pixel & Conversions API setup, and continuous A/B campaign optimization. We provide transparent weekly reporting and measurable ROI tracking.',
    features: [
      'Meta Pixel & Server-Side Conversions API Configuration',
      'Custom & Lookalike Audience Architecture',
      'Ad Copywriting & High-Converting Visual Creatives',
      'A/B Split Testing & Daily Bid Optimization',
      'Retargeting Funnel Setup for Warm Prospects',
      'Comprehensive Weekly ROI & Conversion Analytics Report',
    ],
    deliverables: [
      'Complete Ad Account Audit & Campaign Blueprint',
      '6–10 Ad Creative Variations & Copy Sets',
      'Live Conversion Tracking Dashboard',
      'Bi-Weekly Performance Review & Scaling Roadmap',
    ],
    startingPrice: 8500,
    pricingType: 'monthly',
    estimatedTimeline: 'Ongoing / 30-Day Cycle',
    image:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80',
    iconName: 'Megaphone',
    isActive: true,
    isFeatured: true,
  },
  {
    title: 'Website Development',
    slug: 'website-development',
    category: 'Web Engineering',
    shortDescription:
      'Custom, responsive, full-stack business websites and web applications built with modern React, Node.js, and scalable databases.',
    description:
      'From corporate websites to custom web portals and e-commerce platforms, Dynamic IT engineers fast, secure, and mobile-responsive web solutions. Every website is crafted with clean architecture, SEO-ready markup, intuitive content management, and strong security standards tailored to your business workflow.',
    features: [
      'Custom Responsive UI/UX Across Mobile, Tablet & Desktop',
      'Full-Stack Architecture (React, Node.js, Express, MongoDB)',
      'Admin Dashboard & Dynamic Content Management',
      'Fast Core Web Vitals & Performance Optimization',
      'SSL Security, Input Validation & Role-Based Access',
      'Contact Forms, Inquiry Tracking & Third-Party Integrations',
    ],
    deliverables: [
      'Complete Responsive Multi-Page Website or Web App',
      'Admin Control Panel & Documentation',
      'Production Deployment & Server Configuration',
      '30 Days Post-Launch Technical Support',
    ],
    startingPrice: 15000,
    pricingType: 'fixed_starting',
    estimatedTimeline: '12 - 20 Days',
    image:
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1000&q=80',
    iconName: 'Code2',
    isActive: true,
    isFeatured: true,
  },
  {
    title: 'Landing Page Design',
    slug: 'landing-page-design',
    category: 'UI/UX & Web Design',
    shortDescription:
      'High-converting, persuasive single-page promotional and product launch websites designed to turn visitors into customers.',
    description:
      'Launch new products, courses, or marketing campaigns with a conversion-focused landing page. We combine persuasive copywriting hierarchy, fast load speeds, clear call-to-action sections, lead capture forms, and analytics tracking so every advertising click has the highest chance of converting.',
    features: [
      'Conversion-Focused Hero & Value Proposition Layout',
      'Mobile-First Ultra-Fast Page Load Architecture',
      'Interactive Lead Capture & WhatsApp/Call Integration',
      'Social Proof, Testimonials & FAQ Accordions',
      'Analytics & Tracking Pixel Integration',
      'Cross-Browser Compatibility & SEO Meta Tags',
    ],
    deliverables: [
      'Custom Designed & Coded Responsive Landing Page',
      'Lead Form Notification & Database Storage',
      'Speed Optimization Report (90+ Lighthouse Score)',
    ],
    startingPrice: 6500,
    pricingType: 'fixed_starting',
    estimatedTimeline: '5 - 7 Days',
    image:
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1000&q=80',
    iconName: 'Layout',
    isActive: true,
    isFeatured: true,
  },
  {
    title: 'Domain and Hosting Assistance',
    slug: 'domain-and-hosting-assistance',
    category: 'Cloud & Infrastructure',
    shortDescription:
      'End-to-end domain registration, cloud VPS/shared hosting setup, SSL certificates, business email, and automated backups.',
    description:
      'Eliminate technical headaches with our managed Domain and Hosting Assistance. We help you choose and register the right domain name, configure high-uptime SSD cloud hosting, install free & commercial SSL certificates, set up custom professional business emails, and secure your website against downtime.',
    features: [
      'Domain Name Registration & DNS Zone Management',
      'High-Speed NVMe SSD Hosting & Cloud Server Setup',
      'Free Let’s Encrypt & Commercial SSL Installation',
      'Custom Business Email Configuration (e.g., info@yourcompany.com)',
      'Website Migration with Zero Scheduled Downtime',
      'Automated Weekly Backups & Uptime Monitoring',
    ],
    deliverables: [
      'Configured Domain & Live Production Hosting Environment',
      'Active HTTPS/SSL Security Certificate',
      'Professional Business Email Accounts & Access Guide',
    ],
    startingPrice: 3500,
    pricingType: 'fixed_starting',
    estimatedTimeline: '1 - 3 Days',
    image:
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=80',
    iconName: 'Server',
    isActive: true,
    isFeatured: false,
  },
  {
    title: 'Graphic Design and Branding',
    slug: 'graphic-design-and-branding',
    category: 'Creative & Branding',
    shortDescription:
      'Memorable brand identity systems, logo design, social media kits, and marketing collateral that set your business apart.',
    description:
      'Build a cohesive, trustworthy brand identity that resonates with your target audience. Our creative team designs distinctive logos, typography and color guidelines, social media post templates, business stationery, and digital brochures in full print-ready and web-optimized formats.',
    features: [
      'Original Logo Design with Multiple Concept Revisions',
      'Complete Brand Style Guide (Color Palette & Typography)',
      'Social Media Profile, Cover & Post Template Kit',
      'Business Card, Letterhead & Corporate Stationery Design',
      'Marketing Banners, Pitch Decks & Digital Brochures',
      'Full Source Files (AI, EPS, PDF, SVG, High-Res PNG)',
    ],
    deliverables: [
      'Master Logo Package in Vector & Raster Formats',
      'Brand Identity Guidelines PDF',
      '12 Editable Social Media Marketing Templates',
    ],
    startingPrice: 5000,
    pricingType: 'fixed_starting',
    estimatedTimeline: '5 - 10 Days',
    image:
      'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=1000&q=80',
    iconName: 'Palette',
    isActive: true,
    isFeatured: false,
  },
  {
    title: 'SEO Services',
    slug: 'seo-services',
    category: 'Search Marketing',
    shortDescription:
      'Technical SEO, on-page optimization, keyword strategy, and local search ranking to drive sustainable organic traffic.',
    description:
      'Rank higher on Google and capture organic search traffic from customers actively looking for your products or services. Our SEO specialists perform deep technical audits, competitor keyword research, on-page content & schema optimization, Google Business Profile enhancement, and authority building.',
    features: [
      'In-Depth Technical SEO & Core Web Vitals Audit',
      'High-Intent Keyword Research & Competitor Gap Analysis',
      'On-Page Meta Tags, Headings & Internal Linking Optimization',
      'Schema.org Structured Data & XML Sitemap Configuration',
      'Local SEO & Google Business Profile Optimization',
      'Monthly Keyword Ranking & Organic Traffic Growth Reports',
    ],
    deliverables: [
      'Comprehensive Technical SEO Audit & Fix Report',
      'Target Keyword Mapping Spreadsheet',
      'Optimized On-Page Metadata & Search Console Setup',
    ],
    startingPrice: 9000,
    pricingType: 'monthly',
    estimatedTimeline: '30 - 90 Days Growth Plan',
    image:
      'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=1000&q=80',
    iconName: 'Search',
    isActive: true,
    isFeatured: true,
  },
];

const INITIAL_PORTFOLIO_ITEMS = [
  {
    title: 'TechNova Corporate Website & Client Portal',
    slug: 'technova-corporate-website-client-portal',
    tag: 'Sample Project',
    category: 'Website Development',
    clientName: 'TechNova Solutions Ltd.',
    description:
      'A five-page responsive corporate platform with interactive service catalogs, client inquiry automation, and high-speed performance optimization.',
    details:
      'Designed as a demonstration of our full-stack web engineering service. Includes responsive Home, About, Services, Portfolio, and Contact pages backed by a Node.js/Express REST API and MongoDB database.',
    deliverables: [
      'Responsive 5-Page React Frontend',
      'Express & MongoDB Inquiry Backend',
      'Admin Content & Request Management Panel',
      'Technical SEO & Metadata Configuration',
    ],
    technologies: ['React.js', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS'],
    image:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80',
    liveUrl: '',
    displayOrder: 1,
    isFeatured: true,
    isActive: true,
  },
  {
    title: 'GreenLeaf Organics Meta Ads Campaign Setup',
    slug: 'greenleaf-organics-meta-ads-campaign',
    tag: 'Sample Campaign',
    category: 'Meta Ads and Digital Marketing',
    clientName: 'GreenLeaf Organics BD',
    description:
      'Full-funnel Facebook & Instagram acquisition campaign with Server-Side Conversions API, audience segmentation, and ad creative testing.',
    details:
      'Demonstrates our structured digital marketing workflow, including Meta Pixel installation, custom audience retargeting funnels, and weekly conversion reporting.',
    deliverables: [
      'Meta Pixel & Conversions API Setup',
      'Custom & Lookalike Audience Architecture',
      'Ad Creative Variations & Copy Sets',
      'Weekly Conversion Performance Report',
    ],
    technologies: ['Meta Ads Manager', 'Conversions API', 'Pixel Tracking', 'A/B Creative Testing'],
    image:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
    liveUrl: '',
    displayOrder: 2,
    isFeatured: true,
    isActive: true,
  },
  {
    title: 'FinEdge SaaS Product Launch Landing Page',
    slug: 'finedge-saas-product-launch-landing-page',
    tag: 'Sample Project',
    category: 'Landing Page Design',
    clientName: 'FinEdge Technologies',
    description:
      'Fast promotional landing page built for a B2B software launch, featuring clear value proposition sections and lead capture forms.',
    details:
      'Built to showcase conversion-focused single-page design with clear call-to-action hierarchy, mobile-first layout, and fast load performance.',
    deliverables: [
      'Responsive Promotional Landing Page',
      'Lead Capture Form with Database Storage',
      'Mobile Performance & Core Web Vitals Tuning',
    ],
    technologies: ['React', 'Vite', 'Tailwind CSS', 'Conversion Copy'],
    image:
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1000&q=80',
    liveUrl: '',
    displayOrder: 3,
    isFeatured: true,
    isActive: true,
  },
  {
    title: 'MedCare Cloud Hosting & SSL Deployment',
    slug: 'medcare-cloud-hosting-ssl-deployment',
    tag: 'Sample Project',
    category: 'Domain and Hosting Assistance',
    clientName: 'MedCare Diagnostics',
    description:
      'Managed cloud VPS configuration with SSL certificate installation, DNS management, automated backups, and business email setup.',
    details:
      'Illustrates our infrastructure assistance service for businesses migrating websites to reliable cloud hosting with HTTPS security.',
    deliverables: [
      'Domain DNS & Cloud Hosting Configuration',
      'HTTPS / Let’s Encrypt SSL Certificate Setup',
      'Custom Business Email Provisioning',
    ],
    technologies: ['Cloud Hosting', 'Nginx', 'SSL Certificate', 'DNS Configuration'],
    image:
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=80',
    liveUrl: '',
    displayOrder: 4,
    isFeatured: false,
    isActive: true,
  },
  {
    title: 'Aura Lifestyle Brand Identity System',
    slug: 'aura-lifestyle-brand-identity-system',
    tag: 'Sample Project',
    category: 'Graphic Design and Branding',
    clientName: 'Aura Lifestyle Studio',
    description:
      'Cohesive brand identity package including primary vector logo suite, color palette guidelines, stationery, and social media templates.',
    details:
      'Showcases our visual branding deliverables for new businesses establishing a consistent look across print and social media channels.',
    deliverables: [
      'Vector Logo Suite (AI, SVG, PDF, PNG)',
      'Typography & Color Palette Style Guide',
      'Social Media Post & Banner Templates',
    ],
    technologies: ['Brand Identity', 'Vector Design', 'Style Guidelines', 'Social Media Kit'],
    image:
      'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=1000&q=80',
    liveUrl: '',
    displayOrder: 5,
    isFeatured: false,
    isActive: true,
  },
  {
    title: 'Property Hub Technical & On-Page SEO',
    slug: 'property-hub-technical-on-page-seo',
    tag: 'Sample Project',
    category: 'SEO Services',
    clientName: 'Property Hub BD',
    description:
      'Technical SEO audit, structured schema markup, keyword mapping, and on-page optimization for organic search visibility.',
    details:
      'Demonstrates our search optimization process covering technical site health, page speed, metadata optimization, and Google Search Console setup.',
    deliverables: [
      'Technical SEO & Site Health Audit',
      'Target Keyword Research & Mapping',
      'On-Page Meta Tags & Schema Markup',
    ],
    technologies: ['Technical SEO', 'Schema.org', 'Search Console', 'Keyword Strategy'],
    image:
      'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=1000&q=80',
    liveUrl: '',
    displayOrder: 6,
    isFeatured: false,
    isActive: true,
  },
];

const INITIAL_PRICING_PACKAGES = [
  {
    code: 'TIER // 01',
    name: 'Starter Presence Package',
    slug: 'starter-presence-package',
    badge: 'Ideal for New Ventures',
    price: 6500,
    priceSuffix: '/ BASE',
    billingNote: 'One-Time Project Base Rate',
    description:
      'Launch your brand online with a fast, responsive landing page or starter web presence and essential setup.',
    features: [
      'Responsive Single-Page / Landing Page Website',
      'Mobile-First UI & Contact Lead Form',
      'Domain & SSL Configuration Assistance',
      'Basic On-Page SEO Meta Tags',
      '7 Days Delivery & Portal Tracking',
    ],
    ctaLabel: 'Request Custom Quotation',
    featured: false,
    isActive: true,
    displayOrder: 1,
  },
  {
    code: 'TIER // 02',
    name: 'Business Growth Package',
    slug: 'business-growth-package',
    badge: 'Recommended Flagship',
    price: 15000,
    priceSuffix: '/ BASE',
    billingNote: 'Complete Business Package',
    description:
      'Complete five-page responsive business website engineered for growing companies and service brands.',
    features: [
      'Five-Page Responsive Business Website',
      'Custom UI/UX & Brand Color Integration',
      'Dynamic Service & Inquiry Management',
      'Speed Optimization & Technical SEO Setup',
      '15 Days Estimated Delivery with Milestone Tracking',
      '30 Days Post-Launch Technical Support',
    ],
    ctaLabel: 'Request Custom Quotation',
    featured: true,
    isActive: true,
    displayOrder: 2,
  },
  {
    code: 'TIER // 03',
    name: 'Full-Scale Digital Accelerator',
    slug: 'full-scale-digital-accelerator',
    badge: 'Enterprise & E-Commerce',
    price: 28000,
    priceSuffix: '/ BASE',
    billingNote: 'Full-Stack & Marketing Suite',
    description:
      'Custom full-stack web application combined with Meta Ads funnel setup and technical SEO growth strategy.',
    features: [
      'Full-Stack Custom Web Application (React + Node.js)',
      'Role-Based Admin & Customer Dashboard',
      'Meta Pixel, Conversions API & Retargeting Setup',
      'Comprehensive Technical & Local SEO Audit',
      'Dedicated Project Manager & Priority Support',
    ],
    ctaLabel: 'Request Custom Quotation',
    featured: false,
    isActive: true,
    displayOrder: 3,
  },
];

module.exports = {
  SIX_CORE_SERVICES,
  INITIAL_PORTFOLIO_ITEMS,
  INITIAL_PRICING_PACKAGES,
};
