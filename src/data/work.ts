import type { Highlight, ProjectItem, Role } from '@terrazzo/portfolio'

/** Shown under the Work page title. */
export const FOCUS_AREAS =
  'Backend systems, AWS cloud architecture, event-driven microservices, cross-border delivery, and production optimization.'

/** Newest first. Roles at the same company are grouped on the Work page. */
export const ROLES: Role[] = [
  {
    company: 'Ascend Technology Vietnam',
    avatar: '/companies/ascend-technology.png',
    title: 'Senior Software Engineer',
    start: '2021-04',
    type: 'Full-time',
    summary:
      'Building scalable backend services and cloud-native distributed systems on AWS.',
    sections: [
      {
        title: 'Architecture & Backend',
        items: [
          'Designed and maintained event-driven microservices using Java, Spring Boot, Kafka, Amazon SNS, and SQS.',
          'Built and presented system architecture Proof of Concepts (POCs) to Thailand-based Solutions Architects.',
          'Supported and resolved production issues while driving infrastructure cost reductions for the Orbit system.',
          'Designed a solution to reduce Amazon RDS storage usage for the Eagle system.',
        ],
      },
      {
        title: 'Delivery & Collaboration',
        items: [
          'Collaborated directly with Thailand-based Product Owners and stakeholders to deliver features aligned with PRDs for the Eagle and Orbit systems.',
          'Led feature release and hotfix release sessions, monitoring and overseeing system component upgrades.',
          'Led product demo sessions with Product Owners and stakeholders.',
          'Wrote and maintained automated tests for the Eagle and Orbit systems.',
        ],
      },
    ],
  },
  {
    company: 'FPT Software',
    avatar: '/companies/fpt-software.png',
    title: 'Senior Software Engineer',
    start: '2017-03',
    end: '2021-01',
    type: 'Full-time',
    summary:
      'Delivered mobile applications and backend systems for international clients across Singapore and the US.',
    sections: [
      {
        title: 'Key projects & responsibilities',
        items: [
          'Collaborated with a Singapore-based client to maintain an Android application built with Xamarin cross-platform.',
          'Worked with a US client (Boeing) to build APIs and a weather display system for pilots.',
          'Participated in architecture design and implementation for a mobile application for FinOS.',
          'Supported team members in completing tasks under the Agile Scrum process.',
        ],
      },
    ],
  },
  {
    company: '3S Intersoft JSC',
    avatar: '/companies/3s-intersoft.png',
    title: 'Software Engineer',
    start: '2015-07',
    end: '2017-02',
    type: 'Full-time',
    summary:
      'My first job after graduation — building mobile and Windows applications for domestic clients.',
  },
]

export const PROJECTS: ProjectItem[] = [
  {
    title: 'Eagle',
    context: 'Ascend Technology Vietnam',
    summary:
      'An Anti-Money Laundering (AML) compliance platform powering real-time and batch Name Screening, Risk Profile Scoring, rule-based Transaction Monitoring, and Case Management across Southeast Asia.',
    duration: 'Apr 2021 – Present',
    teamSize: '17 members',
    role: 'Senior Software Engineer',
    responsibilities: [
      'Collaborated directly with Thailand-based Product Owners and stakeholders to deliver features aligned with PRDs across both backend and frontend sides.',
      'Designed a solution to reduce Amazon RDS storage usage.',
      'Led feature/hotfix release sessions, demos, and component upgrades.',
      'Wrote and maintained automated tests for the system.',
      'Supported and resolved production issues.',
    ],
    stack: [
      'Java',
      'Spring Boot',
      'Microservices',
      'Kafka',
      'Redis',
      'PostgreSQL',
      'Docker',
      'Jenkins',
      'Keycloak',
      'ELK',
      'MongoDB',
      'TypeScript',
      'JavaScript',
      'ReactJS',
      'Python',
      'Robot',
      {
        label: 'Amazon Web Services',
        highlight: true,
        tone: 'amber',
        services: [
          'RDS',
          'MSK',
          'KMS',
          'EKS',
          'CloudWatch',
          'Lambda',
          'S3',
          'OpenSearch',
          'DocumentDB',
          'EMR',
        ],
      },
    ],
  },
  {
    title: 'Orbit',
    context: 'Ascend Technology Vietnam',
    summary:
      'An international remittance platform (Orbit IRS) unifying sending and distribution partners through standardized, secure RESTful APIs — deployed on AWS VPC for scalable, highly available infrastructure.',
    duration: 'Apr 2025 – Present',
    teamSize: '5 members',
    role: 'Senior Software Engineer',
    responsibilities: [
      'Exposed partner-facing APIs for external partners (MasterCard, RBL, PANDA, ANT, etc.) to handle money transfer and banking operations.',
      'Designed and maintained event-driven microservices using Java, Spring Boot, Kafka, Amazon SNS, and SQS.',
      'Supported and resolved production issues while driving infrastructure cost reductions by migrating from Kafka to Amazon SNS & SQS.',
      'Designed and presented system architecture Proof of Concepts (POCs) to Solutions Architects.',
      'Led feature/hotfix release sessions, demos, and stakeholder alignment.',
      'Wrote and maintained automated tests for the system.',
    ],
    stack: [
      'Java',
      'Spring Boot',
      'Microservices',
      'Redis',
      'PostgreSQL',
      'Docker',
      'Jenkins',
      'Keycloak',
      'ELK',
      'TypeScript',
      'JavaScript',
      'ReactJS',
      'Python',
      'Robot',
      {
        label: 'Amazon Web Services',
        highlight: true,
        tone: 'amber',
        services: ['RDS', 'EKS', 'CloudWatch', 'SNS', 'SQS'],
      },
    ],
  },
  {
    title: 'Weather',
    context: 'FPT Software',
    summary:
      'A weather data platform for pilots that ingests raw feeds from WSI, processes them through a microservices pipeline, and delivers clean data to end-users.',
    duration: 'Jan 2019 – June 2020',
    teamSize: '13 members',
    role: 'Software Engineer',
    responsibilities: [
      'Built backend APIs and microservices processing raw weather data from WSI into clean, reliable feeds for pilots.',
      'Collaborated with US client stakeholders to clarify requirements and deliver milestones.',
      'Supported team members in completing tasks under the Agile Scrum process.',
    ],
    stack: [
      'Java',
      'Spring Boot',
      'Microservices',
      'Docker',
      'Gitlab CI',
      {
        label: 'Azure Cloud Services',
        highlight: true,
        tone: 'blue',
        services: [
          'Azure Service Bus',
          'Azure Redis Cache',
          'Azure Blob Storage',
          'Azure PostgreSQL',
        ],
      },
    ],
  },
]

export const HIGHLIGHTS: Highlight[] = [
  {
    title: 'Orbit cost reduction: Kafka to Amazon SNS & SQS',
    context: 'Ascend Technology Vietnam',
    impact: 'Save $100–$300/mo',
    summary:
      'Migrated event-driven workflows from Kafka to Amazon SNS & SQS, cutting monthly AWS spend and operational overhead.',
    problem:
      'Upgrading Kafka from ZooKeeper mode to KRaft mode required much larger instance types, making cluster costs disproportionately high relative to Orbit’s actual workload.',
    approach:
      'Built an architecture POC with Solutions Architects and migrated event-driven workflows from Kafka to Amazon SNS and SQS.',
    result:
      'Significantly reduced monthly AWS costs ($100–$300 depending on deployment mode) and operational overhead while maintaining reliable messaging across system services.',
  },
  {
    title: 'Eagle Amazon RDS storage optimization',
    context: 'Ascend Technology Vietnam',
    impact: '143M+ rows → 1-yr window',
    summary:
      'Introduced PostgreSQL table partitioning and monthly housekeeping to shrink Amazon RDS storage consumption.',
    problem:
      'Data accumulated since 2020 in the "event" table of the "spi" database grew beyond 143 million records, consuming significant PostgreSQL storage on Amazon RDS.',
    approach:
      'Established a monthly housekeeping mechanism, implemented table partitioning, and partnered with the DBA team to migrate required data into a newly partitioned table.',
    result:
      'Significantly reduced Amazon RDS storage consumption, keeping active data in the new table scoped to a 1-year retention window.',
  },
]
