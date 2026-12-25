import type { Featured, InterestItem, SocialIconLink } from '@terrazzo/portfolio'
import { SITE } from '../config.ts'

export const EXPERIENCE_SINCE = '2015-07-01'

export const IDENTITY = {
  avatar: '/avatar.jpg',
  avatarAlt: `Portrait of ${SITE.title}`,
  name: SITE.title,
  role: 'Senior Software Engineer',
  socials: [
    // Temporarily hidden (re-import `LINKS` from '../config.ts' when re-enabling):
    // { label: 'LinkedIn', href: LINKS.linkedin, brand: 'LinkedIn' },
    // { label: 'GitHub', href: LINKS.github, brand: 'GitHub' },
  ] as SocialIconLink[],
  statement:
    'I design and build scalable backend services, event-driven microservices, and cloud-native distributed systems on AWS — focused on reliability and cost efficiency.',
  primary: { label: 'See the work', href: '/work/' },
  secondary: { label: 'About me', href: '/about/' },
  location: { label: 'Based in Hanoi, Vietnam', href: '/about/#place' },
  meta: [
    { label: 'Experience', value: '11+ years', since: EXPERIENCE_SINCE },
    { label: 'Focus', value: 'Cloud computing / Backend systems' },
    { label: 'Based', value: 'Hanoi, Vietnam' },
  ],
}

export const FEATURED = {
  name: 'Certificate',
  certificates: [
    // Change `status` to 'earned' (or remove it) when you pass each exam
    // to enable the card on the homepage and include it automatically on /cv/.
    {
      name: 'AWS Certified Cloud Practitioner',
      shortName: 'AWS Cloud Practitioner',
      level: 'Foundational',
      image: '/certificates/aws-cloud-practitioner.png',
      status: 'planned',
      // certificateImage: '/certificates/aws-cloud-practitioner-certificate.png',
    },
    {
      name: 'AWS Certified Solutions Architect – Associate',
      shortName: 'AWS Solutions Architect',
      level: 'Associate',
      image: '/certificates/aws-saa.png',
      status: 'planned',
      featured: true,
      // certificateImage: '/certificates/aws-saa-certificate.png',
    },
    {
      name: 'AWS Certified AI Practitioner',
      shortName: 'AWS AI Practitioner',
      level: 'Foundational',
      image: '/certificates/aws-ai-practitioner.png',
      status: 'planned',
      // certificateImage: '/certificates/aws-ai-practitioner-certificate.png',
    },
  ],
  caption: 'Amazon Web Services',
} satisfies Featured

export const WORK_COMPANIES = [
  {
    title: 'Ascend Technology Vietnam',
    role: 'Senior Software Engineer',
    period: 'Apr 2021 – Present',
    current: true,
    avatar: '/companies/ascend-technology.png',
  },
  {
    title: 'FPT Software',
    role: 'Senior Software Engineer',
    period: 'Mar 2017 – Jan 2021',
    avatar: '/companies/fpt-software.png',
  },
  {
    title: '3S Intersoft JSC',
    role: 'Software Engineer',
    period: 'Jul 2015 – Feb 2017',
    avatar: '/companies/3s-intersoft.png',
  },
]

export const EDUCATION = {
  school: 'FPT University',
  degree: "Engineer's degree, Software Engineering",
  period: '2011 – 2015',
  avatar: '/companies/fpt-university.png',
}

/** Names match brand icons in packages/ui/brands.ts; others get a monogram. */
export const STACK = [
  {
    name: 'Java',
    useCases: ['Backend services', 'Distributed systems', 'Core APIs'],
  },
  {
    name: 'Spring Boot',
    useCases: ['Microservices', 'REST APIs', 'Enterprise apps'],
  },
  {
    name: 'Kafka',
    useCases: ['Event streaming', 'Async pipelines', 'Messaging'],
  },
  {
    name: 'Amazon Web Service',
    useCases: ['Cloud architecture', 'ECS / EKS', 'Serverless & RDS'],
  },
  { name: 'Redis', useCases: ['Caching', 'Distributed locks', 'Pub/Sub'] },
  {
    name: 'PostgreSQL',
    useCases: ['Relational data', 'Query tuning', 'Transactions'],
  },
  {
    name: 'Docker',
    useCases: ['Containerization', 'Local dev', 'CI/CD deploys'],
  },
  { name: 'Python', useCases: ['Automation', 'Data processing', 'Scripting'] },
  { name: 'JavaScript', useCases: ['Web apps', 'Tooling', 'Frontend logic'] },
  {
    name: 'TypeScript',
    useCases: ['Type-safe UIs', 'Full-stack apps', 'Tooling'],
  },
  {
    name: 'ReactJS',
    useCases: ['Interactive UIs', 'Component systems', 'SPAs'],
  },
]

export const LIFE = {
  title: 'Life outside code',
  interests: [
    { label: 'Movies', icon: 'film' },
    { label: 'Coffee', icon: 'coffee' },
    { label: 'Travel', icon: 'compass' },
    { label: 'Books', icon: 'book' },
    { label: 'Sports', icon: 'trophy' },
  ] satisfies InterestItem[],
  caption:
    'Sports and travel are the way to help me get away from the keyboard.',
}
