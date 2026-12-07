export type ProjectCategory = "Agents & LLMs" | "Computer Vision" | "Health & Science" | "Machine Learning";

export interface Project {
  id: string;
  title: string;
  /** One line that says what it does. */
  tagline: string;
  problem: string;
  approach: string;
  stack: string[];
  /** Repository name under the GitHub user. Used for live stars and dates. */
  repo: string;
  categories: ProjectCategory[];
  year: string;
  featured?: boolean;
  /** Stages drawn as the animated diagram on featured cards. */
  pipeline?: string[];
  demoUrl?: string;
  /** Optional screenshot in /public, shown instead of the diagram. */
  image?: string;
}

export interface Experience {
  id: string;
  /** Leave out to show only the organization. */
  role?: string;
  organization: string;
  url?: string;
  period: string;
  location?: string;
  points: string[];
  stack: string[];
}

export interface Achievement {
  title: string;
  event: string;
  description: string;
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export interface SocialLink {
  name: string;
  url: string;
  handle: string;
}

export interface PortfolioData {
  name: string;
  shortName: string;
  role: string;
  location: string;
  timezone: string;
  status: string;
  email: string;
  github: string;
  githubUser: string;
  linkedin: string;
  twitter: string;
  /** Cal.com booking link, e.g. "your-username/intro-call". Empty falls back to email. */
  calLink: string;
  intro: string;
  experiences: Experience[];
  achievements: Achievement[];
  skills: SkillGroup[];
  socials: SocialLink[];
}
