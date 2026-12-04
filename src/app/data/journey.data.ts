/* Dates use the YYYY-MM format. An empty end date means "Present".
   Wrap one key result per bullet in **double asterisks** to highlight it. */
export interface BulletGroup {
  readonly label: string;
  readonly bullets: readonly string[];
}

export interface JourneyRole {
  readonly id: string;
  readonly role: string;
  readonly organisation: string;
  readonly location: string;
  readonly startDate: string;
  readonly endDate: string | null;
  readonly logo: string;
  readonly logoBackground: string;
  readonly tagline: string;
  readonly isCompact?: boolean;
  readonly bulletGroups?: readonly BulletGroup[];
  readonly bullets?: readonly string[];
  readonly chips: readonly string[];
}

export interface JourneySummary {
  readonly experience: string;
  readonly availability: string;
}

export interface EducationEntry {
  readonly degree: string;
  readonly institution: string;
  readonly location: string;
  readonly period: string;
  readonly gpa: string;
}

export const JOURNEY_SUMMARY: JourneySummary = {
  experience: "2+ yrs",
  availability: "Open to opportunities"
};

export const JOURNEY_ROLES: readonly JourneyRole[] = [
  {
    id: "zessta",
    role: "Software Engineer I",
    organisation: "Zessta Software Services",
    location: "Hyderabad, India",
    startDate: "2024-09",
    endDate: null,
    logo: "/assets/images/logos/zessta-logo.svg",
    tagline: "Building full-stack apps, backend systems and property research tools for a large-scale commercial real estate platform in Australia.",
    bulletGroups: [
      {
        label: "Media at scale",
        bullets: [
          "Built a fault-tolerant uploader for 4K drone videos and SRT files (S3 multipart, Web Workers, IndexedDB) with pause/resume and network recovery, processing **3+ TB of media monthly**.",
          "Designed an event-driven AWS pipeline (Lambda, MediaConvert, EventBridge, SQS) that turns raw footage into adaptive-bitrate HLS streams in HD and SD.",
          "Built SQS-based status-tracking APIs with retries and dead-letter queues to keep the frontend in sync with video processing in real time."
        ]
      },
      {
        label: "Secure access",
        bullets: [
          "Moved a suite of apps to centralized Keycloak with MFA, session management and single-device login, **ending unauthorized account sharing**.",
          "Customized Keycloak auth flows and login themes for one consistent sign-in across business-critical applications."
        ]
      },
      {
        label: "Modernization & AI",
        bullets: [
          "Migrating legacy Node.js and MySQL stored-procedure services to modular Spring Boot microservices using the Strangler Fig pattern.",
          "Designed a Claude Opus multi-agent workflow that reads schema changes and auto-updates **1,400+ stored procedures** across 7 schemas.",
          "Cut bug resolution time by **nearly 50%** in large-scale bug bashes using GitHub Copilot, Claude and AI-powered VS Code tools."
        ]
      }
    ],
    chips: [
      "Java",
      "Spring Boot",
      "Node.js",
      "Angular",
      "TypeScript",
      "MySQL",
      "AWS S3",
      "Lambda",
      "MediaConvert",
      "EventBridge",
      "SQS",
      "HLS",
      "Web Workers",
      "IndexedDB",
      "Keycloak",
      "MFA",
      "Claude",
      "GitHub Copilot"
    ],
    logoBackground: "rgba(20,20,30,0.85)"
  },
  {
    id: "opentext",
    role: "Software Engineer Intern",
    organisation: "OpenText Technologies",
    location: "Bangalore, India",
    startDate: "2023-08",
    endDate: "2024-02",
    logo: "/assets/images/logos/opentext-logo.svg",
    tagline: "Worked on features, bug fixes and automated tests for the OpenText AppWorks platform.",
    bullets: [
      "Built features and client-specific enhancements for the OpenText AppWorks platform.",
      "Fixed frontend and backend issues and wrote automated tests across multiple platform versions."
    ],
    chips: [
      "Java",
      "Spring Boot",
      "JavaScript",
      "Automated Testing",
      "AppWorks"
    ],
    isCompact: true,
    logoBackground: "rgba(255,255,255,0.92)"
  }
];

export const EDUCATION_ENTRY: EducationEntry = {
  degree: "B.Tech — Computer Science (Data Science)",
  institution: "Jain (Deemed-to-be University)",
  location: "Bangalore, India",
  period: "July 2019 — June 2023",
  gpa: "8.8"
};
