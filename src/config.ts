/**
 * Site-wide settings: who you are, where to find you, and page copy.
 * Page content lives in src/data/ and blog posts in src/content/blog/.
 * Set your domain as `site` in astro.config.ts.
 */

export const SITE = {
  /** Your name; used as the site title. */
  title: 'Anh Le Trung',
  description:
    'Senior software engineer in Hanoi, Vietnam. Backend systems, event-driven microservices, and cloud-native architecture on AWS.',
  footerDescription:
    'congacaulong is my personal website where I showcase my work experience and share my knowledge and insights on software engineering',
  /** Default author on posts and in feeds. */
  author: 'Anh Le Trung',
  jobTitle: 'Senior Software Engineer',
  /** Letter in the header badge. */
  monogram: 'A',
  /** Letters on generated share images. */
  ogMonogram: 'ALT',
  lang: 'en',
  /** "Source" link in the footer; empty string hides it. */
  sourceUrl: 'https://github.com/trivedi-vatsal/astro-terrazzo',
}

export const LINKS = {
  email: 'mailto:hello@example.com',
  github: 'https://github.com/trunganh2810',
  linkedin: 'https://www.linkedin.com/in/letrunganh/',
  instagram: 'https://instagram.com',
  dribbble: 'https://dribbble.com',
  behance: 'https://behance.net',
  devto: 'https://dev.to',
}

/** Shown in the footer and as `sameAs` in structured data. */
export const SOCIALS = [
  { label: 'GitHub', href: LINKS.github },
  { label: 'LinkedIn', href: LINKS.linkedin },
  { label: 'Instagram', href: LINKS.instagram },
]

export const NAV = [
  { label: 'About', href: '/about/' },
  { label: 'Work', href: '/work/' },
  { label: 'Blog', href: '/blog/' },
]

export const PAGES = {
  about: {
    title: 'About',
    description:
      'Senior software engineer in Hanoi, Vietnam. Bio, stack, and life outside code.',
  },
  work: {
    title: 'Work',
    description:
      'Started with mobile applications, grew through international enterprise projects across Singapore and the US, and now specialize in scalable backend services and cloud-native distributed systems on AWS — leading architecture POCs, production releases, and cloud cost optimization.',
  },
  experiments: {
    title: 'Experiments',
    description: 'Side projects, tools, and design studies.',
  },
  blog: {
    title: 'Blog',
    description:
      'Notes on backend engineering, AWS cloud architecture, and practical lessons from optimizing production systems.',
  },
}

/**
 * Blog comments powered by Giscus (https://giscus.app).
 * Enable GitHub Discussions on your repo, install the Giscus app, then fill in
 * `repoId` and `categoryId` below. Comments stay hidden in production until set.
 */
export const GISCUS = {
  repo: 'trunganh2810/congacaulong',
  repoId: 'R_kgDOWe5OKg',
  category: 'Announcements',
  categoryId: 'DIC_kwDOWe5OKs4DOTjD',
  theme: 'noborder_light',
}
