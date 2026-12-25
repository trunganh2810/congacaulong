import type { Folder, Place, ShelfItem } from '@terrazzo/portfolio'
import { yearsSince } from '../../packages/portfolio/lib.ts'
import { EXPERIENCE_SINCE } from './home.ts'

export const INTRO = {
  greeting: "Hey, I'm Anh Le Trung!",
  /** Portrait shown next to the bio. */
  portrait: '/avatar.jpg',
  portraitAlt: 'Portrait of Anh Le Trung',
  experienceSince: EXPERIENCE_SINCE,
  paragraphs: [
    `I'm a Senior Software Engineer focused on backend engineering, event-driven microservices, and cloud-native architectures on AWS. Over the past ${yearsSince(EXPERIENCE_SINCE)}+ years, I've built production systems designed to scale cleanly, stay resilient under real-world traffic, and remain cost-efficient as workloads grow.`,
    'At Ascend Technology Vietnam, I partner with product owners, stakeholders, and solutions architects across borders on the Eagle AML platform and the Orbit remittance system — from designing POCs and partner APIs to optimizing AWS messaging and RDS storage costs. Earlier in my career, I delivered enterprise solutions for international clients at FPT Software and wrote my first production code at 3S Intersoft JSC.',
    'Away from the keyboard, I recharge with sports, travel, coffee, books, and weekend movies.',
  ],
}

export const FOLDERS: Folder[] = [
  {
    id: '01',
    category: 'backend',
    tools: ['java', 'spring boot', 'python', 'postgresql'],
  },
  { id: '02', category: 'cloud', tools: ['aws', 'docker', 'ci/cd'] },
  {
    id: '03',
    category: 'distributed',
    tools: ['kafka', 'redis', 'microservices'],
  },
  {
    id: '04',
    category: 'frontend',
    tools: ['typescript', 'javascript', 'react'],
  },
]

/** Map embeds come from openstreetmap.org → Share → HTML. */
export const PLACES: Place[] = [
  {
    id: 'current',
    code: 'HN',
    label: 'Current',
    note: 'Based in Hanoi, Vietnam.',
    coords: '21.0285° N, 105.8542° E',
    lat: 21.0285,
    lon: 105.8542,
    zoom: 13,
    embed:
      'https://www.openstreetmap.org/export/embed.html?bbox=105.7942%2C20.9985%2C105.9142%2C21.0585&layer=mapnik&marker=21.0285%2C105.8542',
    link: 'https://www.openstreetmap.org/?mlat=21.0285&mlon=105.8542#map=13/21.0285/105.8542',
  },
]

export const SHELF: ShelfItem[] = [
  {
    title: 'Movies',
    subtitle: 'Sci-Fi',
    category: '01',
    note: 'Mind-bending stories, memorable soundtracks, and weekend cinema.',
  },
  {
    title: 'Coffee',
    subtitle: 'Daily ritual',
    category: '02',
    note: 'A quiet cup of coffee before diving into system design and code.',
  },
  {
    title: 'Travel',
    subtitle: 'Exploring',
    category: '03',
    note: 'New cities, good food, and stepping away from screens to recharge.',
  },
  {
    title: 'Books',
    subtitle: 'Tech & Life',
    category: '04',
    note: 'Distributed systems, software architecture, and timeless non-fiction.',
  },
  {
    title: 'Sports',
    subtitle: 'Active',
    category: '05',
    note: 'Swimming, badminton, and gym sessions to keep energy high.',
  },
]
