import type { IconLink } from '@terrazzo/portfolio'
import { LINKS, SITE } from '../config.ts'

export const IDENTITY = {
  avatar: '/avatar.jpg',
  avatarAlt: `Portrait of ${SITE.title}`,
  name: SITE.title,
  role: 'Senior Software Engineer',
  socials: [
    { label: 'LinkedIn', href: LINKS.linkedin, brand: 'LinkedIn' },
    { label: 'GitHub', href: LINKS.github, brand: 'GitHub' },
  ],
  statement:
    'I build calm, fast web products: design systems, data-heavy dashboards, and the small tools that keep teams shipping.',
  primary: { label: 'See the work', href: '/work/' },
  secondary: { label: 'About me', href: '/about/' },
  location: { label: 'Based in Hanoi, Vietnam', href: '/about/#place' },
  meta: [
    { label: 'Experience', value: '12 years' },
    { label: 'Focus', value: 'Cloud computing / Backend systems' },
    { label: 'Based', value: 'Hanoi, Vietnam' },
  ],
}

export const NOW = {
  role: 'Senior Product Engineer · Northwind Labs',
  building:
    'A design system and component library shared by four product teams.',
  exploring: ['Design tokens', 'Edge rendering', 'Local-first apps'],
  updated: 'October 2026',
}

export const FEATURED = {
  name: 'Certificate',
  certificates: [
    {
      name: 'AWS Certified Solutions Architect – Associate',
      shortName: 'AWS Solution Architect',
      level: 'Associate',
      image: '/certificates/aws-saa.png',
    },
    {
      name: 'AWS Certified Cloud Practitioner',
      shortName: 'AWS Cloud Practitioner',
      level: 'Foundational',
      image: '/certificates/aws-cloud-practitioner.png',
    },
    {
      name: 'AWS Certified AI Practitioner',
      shortName: 'AWS AI Practitioner',
      level: 'Foundational',
      image: '/certificates/aws-ai-practitioner.png',
    },
  ],
  caption: 'Amazon Web Services · 3 Certifications',
}

export const WORK_COMPANIES = [
  {
    title: 'Ascend Technology',
    period: 'Apr 2021 – Present',
    current: true,
    avatar: '/companies/ascend-technology.png',
  },
  {
    title: 'FPT Software',
    period: 'Mar 2017 – Jan 2021',
    avatar: '/companies/fpt-software.png',
  },
  {
    title: '3S Intersoft JSC',
    period: 'Jul 2015 – Feb 2017',
    avatar: '/companies/3s-intersoft.png',
  },
]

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
    {
      label: 'Photography',
      href: LINKS.instagram,
      external: true,
      icon: 'camera',
    },
    { label: 'Travel', href: LINKS.instagram, external: true, icon: 'compass' },
    { label: 'Design', href: LINKS.dribbble, external: true, icon: 'triangle' },
    { label: 'Open Source', href: LINKS.github, external: true, icon: 'spark' },
  ] satisfies IconLink[],
  caption: 'Photography and long walks when I am away from the keyboard.',
}
