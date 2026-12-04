/* One entry for each row. The icon is a key in tech-icons.data.ts ('dot' for items with no logo).
   The color is the brand color on hover. */
export interface TechItem {
  readonly name: string;
  readonly icon: string;
  readonly color: string;
}

export interface TechCategory {
  readonly id: string;
  readonly label: string;
  readonly items: readonly TechItem[];
}

export const TECH_CATEGORIES: readonly TechCategory[] = [
  {
    id: "lang",
    label: "Languages",
    items: [
      {
        name: "Java",
        icon: "java",
        color: "#F89820"
      },
      {
        name: "JavaScript",
        icon: "javascript",
        color: "#F7DF1E"
      },
      {
        name: "TypeScript",
        icon: "typescript",
        color: "#3178C6"
      }
    ]
  },
  {
    id: "backend",
    label: "Backend",
    items: [
      {
        name: "Spring Boot",
        icon: "springboot",
        color: "#6DB33F"
      },
      {
        name: "Spring Security",
        icon: "springsecurity",
        color: "#6DB33F"
      },
      {
        name: "Node.js",
        icon: "nodejs",
        color: "#5FA04E"
      },
      {
        name: "REST APIs",
        icon: "dot",
        color: "var(--accent-text)"
      }
    ]
  },
  {
    id: "frontend",
    label: "Frontend",
    items: [
      {
        name: "Angular",
        icon: "angular",
        color: "#DD0031"
      },
      {
        name: "HTML5",
        icon: "html5",
        color: "#E34F26"
      },
      {
        name: "CSS3",
        icon: "css",
        color: "#3B9BE3"
      }
    ]
  },
  {
    id: "data",
    label: "Data & DevOps",
    items: [
      {
        name: "MySQL",
        icon: "database",
        color: "#F29111"
      },
      {
        name: "PostgreSQL",
        icon: "postgresql",
        color: "#5B85E8"
      },
      {
        name: "Docker",
        icon: "docker",
        color: "#2496ED"
      },
      {
        name: "Nginx",
        icon: "nginx",
        color: "#2BB673"
      },
      {
        name: "Git",
        icon: "git",
        color: "#F05032"
      }
    ]
  },
  {
    id: "cloud",
    label: "Cloud (AWS)",
    items: [
      {
        name: "S3",
        icon: "aws-s3",
        color: "#FF9900"
      },
      {
        name: "Lambda",
        icon: "aws-lambda",
        color: "#FF9900"
      },
      {
        name: "SQS",
        icon: "aws-sqs",
        color: "#FF9900"
      },
      {
        name: "MediaConvert",
        icon: "aws-mediaconvert",
        color: "#FF9900"
      },
      {
        name: "EventBridge",
        icon: "aws-eventbridge",
        color: "#FF9900"
      }
    ]
  },
  {
    id: "auth",
    label: "Auth & Tools",
    items: [
      {
        name: "Keycloak",
        icon: "keycloak",
        color: "#33A8E0"
      },
      {
        name: "OAuth2",
        icon: "dot",
        color: "var(--accent-text)"
      },
      {
        name: "JWT",
        icon: "jwt",
        color: "#FB015B"
      },
      {
        name: "Postman",
        icon: "postman",
        color: "#FF6C37"
      },
      {
        name: "Jira",
        icon: "jira",
        color: "#2684FF"
      }
    ]
  },
  {
    id: "ai",
    label: "AI Tools",
    items: [
      {
        name: "Claude",
        icon: "claude",
        color: "#D97757"
      },
      {
        name: "GitHub Copilot",
        icon: "githubcopilot",
        color: "var(--accent-text)"
      }
    ]
  }
];
