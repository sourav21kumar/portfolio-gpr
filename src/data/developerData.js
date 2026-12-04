/* ── Owner profile ───────────────────────────────────────────── */
export const ownerProfile = {
  name:      'Gayani Polireddy',
  roleBadge: 'Full stack developer · Content creator',
  bio:       'Software engineer by discipline, storyteller by heart. On one side, I build scalable digital experiences; on the other, I create stories that capture ideas, emotions, and everyday inspiration.',
  location:  'Hyderabad, India',
  email:     'gayanis.work@gmail.com',
  phone:     '+91 7337447599',
  portrait:         '/assets/images/portrait.jpeg',
  creatorPortrait:  '/assets/images/gayani_creator.jpg',
  links: {
    github:          'https://github.com/Gayanireddy',
    linkedin:        'https://linkedin.com/in/gayani-reddy-profile',
    instagram:       'https://www.instagram.com/just.gayani_/',
    instagramHandle: '@just.gayani_',
  },
}

/* ── Tech stack ──────────────────────────────────────────────────
   One entry per row. Per chip:
     icon  — key in src/data/techIcons.js ('dot' for items with no logo)
     color — brand colour shown on hover (lighter brand-safe tones where
             the official colour is too dark on the dark background) */
const AWS_ORANGE = '#FF9900'
const PINK       = 'var(--accent-text)'

export const techStack = [
  { id: 'lang', label: 'Languages', items: [
    { name: 'Java',            icon: 'java',             color: '#F89820' },
    { name: 'JavaScript',      icon: 'javascript',       color: '#F7DF1E' },
    { name: 'TypeScript',      icon: 'typescript',       color: '#3178C6' },
  ] },
  { id: 'backend', label: 'Backend', items: [
    { name: 'Spring Boot',     icon: 'springboot',       color: '#6DB33F' },
    { name: 'Spring Security', icon: 'springsecurity',   color: '#6DB33F' },
    { name: 'Node.js',         icon: 'nodejs',           color: '#5FA04E' },
    { name: 'REST APIs',       icon: 'dot',              color: PINK },
  ] },
  { id: 'frontend', label: 'Frontend', items: [
    { name: 'Angular',         icon: 'angular',          color: '#DD0031' },
    { name: 'HTML5',           icon: 'html5',            color: '#E34F26' },
    { name: 'CSS3',            icon: 'css',              color: '#3B9BE3' },
  ] },
  { id: 'data', label: 'Data & DevOps', items: [
    { name: 'MySQL',           icon: 'database',         color: '#F29111' },
    { name: 'PostgreSQL',      icon: 'postgresql',       color: '#5B85E8' },
    { name: 'Docker',          icon: 'docker',           color: '#2496ED' },
    { name: 'Nginx',           icon: 'nginx',            color: '#2BB673' },
    { name: 'Git',             icon: 'git',              color: '#F05032' },
  ] },
  { id: 'cloud', label: 'Cloud (AWS)', items: [
    { name: 'S3',              icon: 'aws-s3',           color: AWS_ORANGE },
    { name: 'Lambda',          icon: 'aws-lambda',       color: AWS_ORANGE },
    { name: 'SQS',             icon: 'aws-sqs',          color: AWS_ORANGE },
    { name: 'MediaConvert',    icon: 'aws-mediaconvert', color: AWS_ORANGE },
    { name: 'EventBridge',     icon: 'aws-eventbridge',  color: AWS_ORANGE },
  ] },
  { id: 'auth', label: 'Auth & Tools', items: [
    { name: 'Keycloak',        icon: 'keycloak',         color: '#33A8E0' },
    { name: 'OAuth2',          icon: 'dot',              color: PINK },
    { name: 'JWT',             icon: 'jwt',              color: '#FB015B' },
    { name: 'Postman',         icon: 'postman',          color: '#FF6C37' },
    { name: 'Jira',            icon: 'jira',             color: '#2684FF' },
  ] },
  { id: 'ai', label: 'AI Tools', items: [
    { name: 'Claude',          icon: 'claude',           color: '#D97757' },
    { name: 'GitHub Copilot',  icon: 'githubcopilot',    color: PINK },
  ] },
]

/* ── Professional journey ───────────────────────────────────────
   All copy for the journey section lives here — edit freely.
   Dates use 'YYYY-MM'; period text and duration pills are derived
   from them at render time (endDate: null = "Present"). */
export const journeySummary = {
  experience:   '2+ yrs',
  availability: 'Open to opportunities',
}

/* Bullets: wrap ONE key result per bullet in **double asterisks** to
   highlight it (keep it to 3–4 highlights per card).
   Use `bulletGroups` ({ label, bullets }) to split a long role into
   labelled groups, or a plain `bullets` array for a short role.
   `chips` is the tech used in this role, roughly grouped by area. */
export const careerTimeline = [
  {
    id:           'zessta',
    role:         'Software Engineer I',
    organisation: 'Zessta Software Services',
    location:     'Hyderabad, India',
    startDate:    '2024-09',
    endDate:      null,
    logo:         '/assets/images/logos/zessta-logo.svg',
    logoBg:       'rgba(20,20,30,0.85)',
    tagline:      'Building full-stack apps, backend systems and property research tools for a large-scale commercial real estate platform in Australia.',
    bulletGroups: [
      {
        label: 'Media at scale',
        bullets: [
          'Built a fault-tolerant uploader for 4K drone videos and SRT files (S3 multipart, Web Workers, IndexedDB) with pause/resume and network recovery, processing **3+ TB of media monthly**.',
          'Designed an event-driven AWS pipeline (Lambda, MediaConvert, EventBridge, SQS) that turns raw footage into adaptive-bitrate HLS streams in HD and SD.',
          'Built SQS-based status-tracking APIs with retries and dead-letter queues to keep the frontend in sync with video processing in real time.',
        ],
      },
      {
        label: 'Secure access',
        bullets: [
          'Moved a suite of apps to centralized Keycloak with MFA, session management and single-device login, **ending unauthorized account sharing**.',
          'Customized Keycloak auth flows and login themes for one consistent sign-in across business-critical applications.',
        ],
      },
      {
        label: 'Modernization & AI',
        bullets: [
          'Migrating legacy Node.js and MySQL stored-procedure services to modular Spring Boot microservices using the Strangler Fig pattern.',
          'Designed a Claude Opus multi-agent workflow that reads schema changes and auto-updates **1,400+ stored procedures** across 7 schemas.',
          'Cut bug resolution time by **nearly 50%** in large-scale bug bashes using GitHub Copilot, Claude and AI-powered VS Code tools.',
        ],
      },
    ],
    chips: [
      'Java', 'Spring Boot', 'Node.js', 'Angular', 'TypeScript', 'MySQL',
      'AWS S3', 'Lambda', 'MediaConvert', 'EventBridge', 'SQS', 'HLS', 'Web Workers', 'IndexedDB',
      'Keycloak', 'MFA', 'Claude', 'GitHub Copilot',
    ],
  },
  {
    id:           'opentext',
    compact:      true,
    role:         'Software Engineer Intern',
    organisation: 'OpenText Technologies',
    location:     'Bangalore, India',
    startDate:    '2023-08',
    endDate:      '2024-02',
    logo:         '/assets/images/logos/opentext-logo.svg',
    logoBg:       'rgba(255,255,255,0.92)',
    tagline:      'Worked on features, bug fixes and automated tests for the OpenText AppWorks platform.',
    bullets: [
      'Built features and client-specific enhancements for the OpenText AppWorks platform.',
      'Fixed frontend and backend issues and wrote automated tests across multiple platform versions.',
    ],
    chips: ['Java', 'Spring Boot', 'JavaScript', 'Automated Testing', 'AppWorks'],
  },
]

/* ── Education ───────────────────────────────────────────────── */
export const educationEntry = {
  degree:      'B.Tech — Computer Science (Data Science)',
  institution: 'Jain (Deemed-to-be University)',
  location:    'Bangalore, India',
  period:      'July 2019 — June 2023',
  gpa:         '8.8',
}
