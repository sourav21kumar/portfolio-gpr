import { Mode } from "../core/mode.service";

export interface RouteSeo {
  readonly path: string;
  readonly title: string;
  readonly description: string;
  readonly image: string;
  readonly imageAlt: string;
  readonly about?: string;
}

export const SITE_ORIGIN = "https://gayanipolireddy.com";
export const SITE_NAME = "Gayani Polireddy";
export const SITE_LOCALE = "en_IN";

export const ROUTE_SEO: Readonly<Record<Mode, RouteSeo>> = {
  developer: {
    path: "/",
    title: "Gayani Polireddy | Full-Stack Engineer & Content Creator",
    description: "Gayani Polireddy, full-stack software engineer in Hyderabad. I build scalable apps with Java, Spring Boot, Angular and AWS, and share stories as a creator.",
    image: "/assets/images/og-image.png",
    imageAlt: "Gayani Polireddy, Full-Stack Software Engineer"
  },
  creator: {
    path: "/creator",
    title: "Gayani on Screen | Content Creator (@just.gayani_)",
    description: "Everyday stories on film by Gayani Polireddy, a Hyderabad software engineer who films life for the love of it. Unscripted, unfiltered, entirely her.",
    image: "/assets/images/og-image-creator.png",
    imageAlt: "Gayani Polireddy, content creator",
    about: "Content creation"
  },
};

export const WEBSITE_NODE = {
  "@type": "WebSite",
  "@id": "https://gayanipolireddy.com/#website",
  url: "https://gayanipolireddy.com/",
  name: "Gayani Polireddy",
  alternateName: [
    "Gayani Reddy",
    "just.gayani_"
  ],
  inLanguage: "en"
};

export const PERSON_NODE = {
  "@type": "Person",
  "@id": "https://gayanipolireddy.com/#person",
  name: "Gayani Polireddy",
  alternateName: "Gayani Reddy",
  url: "https://gayanipolireddy.com/",
  image: "https://gayanipolireddy.com/assets/images/portrait.jpeg",
  jobTitle: "Full-Stack Software Engineer",
  worksFor: {
    "@type": "Organization",
    name: "Zessta Software Services",
    url: "https://zessta.com"
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Jain (Deemed-to-be University)"
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Hyderabad",
    addressCountry: "IN"
  },
  knowsAbout: [
    "Java",
    "Spring Boot",
    "Spring Security",
    "Angular",
    "TypeScript",
    "Node.js",
    "AWS",
    "MySQL",
    "PostgreSQL",
    "Keycloak",
    "Microservices",
    "Content creation"
  ],
  email: "mailto:gayanis.work@gmail.com",
  sameAs: [
    "https://github.com/Gayanireddy",
    "https://www.linkedin.com/in/gayani-reddy-profile",
    "https://www.instagram.com/just.gayani_/"
  ]
};
