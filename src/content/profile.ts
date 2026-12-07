/**
 * Single source of truth for all portfolio content.
 * Parsed from resume.pdf (Nov 2026). Both Read mode and Explore mode read from here.
 * Anything not present in the resume is marked TODO and listed in docs/TODO.md.
 *
 * Privacy: the phone number is intentionally NOT stored here or shown on the page.
 * (The downloadable public/resume.pdf does include it, by Nisha's choice: docs/DECISIONS.md #30.)
 * The email is stored encoded only (see `emailEncoded`) so it never appears as
 * plain text in server-rendered HTML or JS bundles.
 */

export type ThemeName = "day" | "evening" | "night";

export interface Link {
  label: string;
  /** null = not available yet → UI renders a "Link coming soon" state */
  href: string | null;
}

export interface Profile {
  name: string;
  nameKatakana: string;
  role: string;
  tagline: string;
  location: string;
  /** Char codes shifted by +3, then reversed. Decoded client-side only. */
  emailEncoded: string;
  links: {
    github: Link;
    linkedin: Link;
    /** public/resume.pdf (null = "coming soon" state) */
    resume: Link;
  };
  seoDescription: string;
}

export interface About {
  /** Dialogue pages: each string is one RPG text box. */
  dialogue: string[];
  summary: string;
  softSkills: string[];
}

export type ProjectStatus = "completed" | "ongoing";
export type ProjectBadge = "LIVE" | "PATENT FILED";

export interface Project {
  id: string;
  name: string;
  /** Long form name as written in the resume, if any. */
  fullName?: string;
  tagline: string;
  description: string;
  role: string;
  stack: string[];
  status: ProjectStatus;
  badges: ProjectBadge[];
  repoUrl: string | null;
  demoUrl: string | null;
  highlights: string[];
  /** Arcade cabinet body colour (token name from tokens.css). */
  cabinetColor: "vermilion" | "cyan" | "moss" | "magenta";
  /** Year shown on the Journey gate. null = TODO. */
  year: string | null;
}

export type SkillCategory = "Languages" | "Backend" | "Frontend & Databases" | "Cloud & Tools" | "AI & Data";

export interface Skill {
  name: string;
  category: SkillCategory;
  /** File name (without extension) in public/assets/icons/ */
  iconKey: string;
  /** Project ids (or free text) where it was used, from the resume. */
  usedIn: string[];
  /** Front-shelf items in the tech shop. */
  featured?: boolean;
  /** Sub-items shown on the item card (e.g. AWS services). */
  details?: string[];
}

export interface JourneyStop {
  id: string;
  kind: "education" | "experience" | "project" | "milestone";
  title: string;
  org?: string;
  place?: string;
  /** Display date. null = TODO (not in resume). */
  date: string | null;
  summary: string;
}

export interface Achievement {
  id: string;
  title: string;
  /** Short text written on the ema plaque. */
  plaque: string;
  detail: string;
  /** Unknown details are TODO, never invented. */
  todo?: string;
}

// ---------------------------------------------------------------------------

/** encode helper used once to produce `emailEncoded`; kept for reference. */
export function encodeEmail(email: string): string {
  return [...email]
    .map((c) => String.fromCharCode(c.charCodeAt(0) + 3))
    .reverse()
    .join("");
}
export function decodeEmail(encoded: string): string {
  return [...encoded]
    .reverse()
    .map((c) => String.fromCharCode(c.charCodeAt(0) - 3))
    .join("");
}

export const profile: Profile = {
  name: "Nisha D",
  nameKatakana: "ニシャ",
  role: "Full-Stack Developer",
  tagline: "Full-Stack Developer · Java · Spring Boot · React",
  location: "Chennai, Tamil Nadu, India",
  emailEncoded: "prf1oldpjC;5qdod|dgdkvlq",
  links: {
    github: { label: "GitHub", href: "https://github.com/Nishadayalan" },
    linkedin: { label: "LinkedIn", href: "https://www.linkedin.com/in/nisha-d-a28511290" },
    resume: { label: "Resume", href: "/resume.pdf" },
  },
  seoDescription:
    "Nisha D — final-year B.Tech (AI & Data Science) student and full-stack developer building role-based web applications with Java, Spring Boot, Spring Security, React and PostgreSQL.",
};

export const about: About = {
  summary:
    "Final-year B.Tech student in Artificial Intelligence and Data Science and full-stack developer with hands-on experience building role-based web applications using Java, Spring Boot, Spring Security, React and PostgreSQL, alongside Python and FastAPI. Skilled in REST API design, JWT authentication, database schema design and Docker, with solid DSA and OOP fundamentals and a filed patent. Seeking a software developer role where I can contribute to well-engineered products from day one and keep growing as a full-stack engineer, from clean APIs and data models to polished user interfaces.",
  dialogue: [
    "Irasshaimase! I'm Nisha, a final-year B.Tech student in Artificial Intelligence and Data Science at Saveetha Engineering College, Chennai.",
    "I'm a full-stack developer. My home kitchen is Java, Spring Boot, Spring Security, React and PostgreSQL, with Python and FastAPI on the side.",
    "I like the parts most people skip: REST API design, JWT authentication, clean database schemas and Docker. DSA and OOP fundamentals keep it all honest.",
    "One of my projects, CHARM, has a filed patent.",
    "Next stop: a software developer role where I can ship well-engineered products from day one and keep growing across the full stack, from back-end services to the UI people actually use.",
  ],
  softSkills: ["Problem Solving", "Teamwork", "Communication"],
};

export const projects: Project[] = [
  {
    id: "reviora",
    name: "Reviora",
    fullName: "Reviora – DSA Code Analysis Platform",
    tagline: "Big-O complexity detection across 8 languages, without an LLM.",
    description:
      "A full-stack platform that detects the Big-O time and space complexity of submitted code across 8 languages using static AST-level analysis and loop-nesting depth tracking, without an LLM. Deployed on Vercel and Render.",
    role: "Full-stack developer",
    stack: ["Java", "Spring Boot", "React", "TypeScript", "PostgreSQL", "Redis", "Docker"],
    status: "completed",
    badges: [],
    repoUrl: null, // TODO: GitHub repo URL
    demoUrl: null, // TODO: live demo URL (Vercel)
    highlights: [
      "Static AST-level analysis with loop-nesting depth tracking detects time and space complexity across 8 languages; no LLM in the detection path.",
      "Secure Spring Boot REST APIs with JWT authentication, Redis caching, Bucket4j rate limiting and Flyway-managed PostgreSQL migrations on Neon.",
      "Untrusted user code isolated in a self-hosted, Dockerized Piston sandbox; runtime growth charted from n = 10 to 10,000.",
      "LLM-generated optimisation reviews added on top of the static analysis.",
    ],
    cabinetColor: "cyan",
    year: null, // TODO
  },
  {
    id: "task-manager",
    name: "Employee Task Management Platform",
    tagline: "Role-based task & project management with a Kanban board.",
    description:
      "A full-stack task and project management platform on a modular Spring Boot REST API and a React + TypeScript frontend, with role-based access for Admin, Manager and Employee users.",
    role: "Full-stack developer",
    stack: ["Java", "Spring Boot", "Spring Security", "PostgreSQL", "React", "TypeScript", "Docker"],
    status: "completed",
    badges: [],
    repoUrl: null, // TODO
    demoUrl: null,
    highlights: [
      "Role-based access for Admin, Manager and Employee users on a modular Spring Boot REST API.",
      "Stateless JWT authentication with Spring Security.",
      "JPA/Hibernate PostgreSQL schema design, with the database containerised in Docker.",
      "Kanban board for assigning tasks and tracking status across Admin, Manager and Employee views.",
    ],
    cabinetColor: "vermilion",
    year: null, // TODO
  },
  {
    id: "charm",
    name: "CHARM",
    fullName: "CHARM – Care, Health and AI-based Regimen Manager",
    tagline: "Personalised meal & workout plans from your health profile.",
    description:
      "A full-stack diet, nutrition and fitness web application that generates personalised meal and workout plans from user health profiles. Patent filed.",
    role: "Full-stack developer",
    stack: ["React", "FastAPI", "PostgreSQL", "Pandas"],
    status: "completed",
    badges: ["PATENT FILED"],
    repoUrl: null, // TODO
    demoUrl: null,
    highlights: [
      "FastAPI endpoints and a PostgreSQL schema to store and validate profile data (age, BMI, activity level, diet preferences).",
      "BMR/TDEE-based nutrient-scoring algorithm in Pandas that ranks recipes and routines.",
      "Responsive React interface with light and dark themes that renders each personalised plan in real time.",
    ],
    cabinetColor: "moss",
    year: null, // TODO
  },
  {
    id: "schemesense",
    name: "SchemeSense",
    fullName: "SchemeSense – Explainable Scheme Eligibility Platform",
    tagline: "Explainable eligibility for Indian government schemes & scholarships.",
    description:
      "A platform that checks eligibility for Indian government schemes and scholarships with a three-valued rule engine and RAG answers grounded in official criteria.",
    role: "Full-stack developer",
    stack: ["FastAPI", "PostgreSQL", "pgvector", "RAG"],
    status: "completed",
    badges: [],
    repoUrl: null, // TODO
    demoUrl: null,
    highlights: [
      "Three-valued rule engine: eligible, not eligible, or needs more information.",
      "RAG answers grounded in official scheme criteria (pgvector).",
      "What-if analysis, smart follow-up questions and application readiness checklists.",
      "Hindi and Tamil support.",
    ],
    cabinetColor: "magenta",
    year: null, // TODO
  },
];

export const skills: Skill[] = [
  // Languages
  { name: "Java", category: "Languages", iconKey: "java", featured: true, usedIn: ["reviora", "task-manager"] },
  { name: "Python", category: "Languages", iconKey: "python", usedIn: ["charm", "schemesense"] },
  { name: "SQL", category: "Languages", iconKey: "sql", usedIn: ["reviora", "task-manager", "charm", "schemesense"] },
  { name: "JavaScript", category: "Languages", iconKey: "javascript", usedIn: [] },
  { name: "TypeScript", category: "Languages", iconKey: "typescript", usedIn: ["reviora", "task-manager"] },
  { name: "C", category: "Languages", iconKey: "c", usedIn: [] },
  // Backend
  {
    name: "Spring Boot",
    category: "Backend",
    iconKey: "springboot",
    featured: true,
    usedIn: ["reviora", "task-manager"],
  },
  { name: "Spring Security", category: "Backend", iconKey: "springsecurity", usedIn: ["task-manager"] },
  { name: "JPA / Hibernate", category: "Backend", iconKey: "hibernate", usedIn: ["task-manager"] },
  { name: "Node.js", category: "Backend", iconKey: "nodejs", usedIn: [] },
  { name: "Express.js", category: "Backend", iconKey: "express", usedIn: [] },
  { name: "FastAPI", category: "Backend", iconKey: "fastapi", usedIn: ["charm", "schemesense"] },
  { name: "Flask", category: "Backend", iconKey: "flask", usedIn: [] },
  { name: "REST APIs", category: "Backend", iconKey: "rest", usedIn: ["reviora", "task-manager", "charm"] },
  { name: "JWT", category: "Backend", iconKey: "jwt", usedIn: ["reviora", "task-manager"] },
  // Frontend & Databases
  {
    name: "React",
    category: "Frontend & Databases",
    iconKey: "react",
    featured: true,
    usedIn: ["reviora", "task-manager", "charm"],
  },
  { name: "HTML5", category: "Frontend & Databases", iconKey: "html5", usedIn: [] },
  { name: "CSS3", category: "Frontend & Databases", iconKey: "css3", usedIn: [] },
  {
    name: "PostgreSQL",
    category: "Frontend & Databases",
    iconKey: "postgresql",
    featured: true,
    usedIn: ["reviora", "task-manager", "charm", "schemesense"],
  },
  { name: "MySQL", category: "Frontend & Databases", iconKey: "mysql", usedIn: [] },
  { name: "MongoDB", category: "Frontend & Databases", iconKey: "mongodb", usedIn: [] },
  { name: "Redis", category: "Frontend & Databases", iconKey: "redis", usedIn: ["reviora"] },
  // Cloud & Tools
  {
    name: "AWS",
    category: "Cloud & Tools",
    iconKey: "aws",
    usedIn: ["AWS Solutions Architect learning path"],
    details: ["EC2", "S3", "IAM", "Lambda"],
  },
  { name: "Docker", category: "Cloud & Tools", iconKey: "docker", usedIn: ["reviora", "task-manager"] },
  { name: "Git", category: "Cloud & Tools", iconKey: "git", usedIn: [] },
  { name: "GitHub", category: "Cloud & Tools", iconKey: "github", usedIn: [] },
  { name: "Postman", category: "Cloud & Tools", iconKey: "postman", usedIn: [] },
  { name: "CI/CD", category: "Cloud & Tools", iconKey: "cicd", usedIn: [] },
  // AI & Data
  { name: "Pandas", category: "AI & Data", iconKey: "pandas", usedIn: ["charm"] },
  { name: "NumPy", category: "AI & Data", iconKey: "numpy", usedIn: [] },
  { name: "Scikit-learn", category: "AI & Data", iconKey: "sklearn", usedIn: [] },
  { name: "TensorFlow", category: "AI & Data", iconKey: "tensorflow", usedIn: [] },
  { name: "PyTorch", category: "AI & Data", iconKey: "pytorch", usedIn: [] },
  { name: "RAG", category: "AI & Data", iconKey: "rag", usedIn: ["schemesense"] },
];

export const skillCategories: SkillCategory[] = [
  "Languages",
  "Backend",
  "Frontend & Databases",
  "Cloud & Tools",
  "AI & Data",
];

/** "Manuals" shelf in the tech shop: core CS concepts from the resume. */
export const coreConcepts: string[] = [
  "Data Structures",
  "Algorithms",
  "OOP",
  "DBMS",
  "Operating Systems",
  "Computer Networks",
];

export const journey: JourneyStop[] = [
  {
    id: "saveetha",
    kind: "education",
    title: "B.Tech, Artificial Intelligence & Data Science",
    org: "Saveetha Engineering College",
    place: "Chennai, Tamil Nadu",
    date: "2023",
    summary: "Started the B.Tech programme in AI & Data Science (2023 – 2027). CGPA 8.36/10.",
  },
  {
    id: "connect-infosystems",
    kind: "experience",
    title: "Web Application Development Trainee",
    org: "Connect Infosystems",
    place: "Maduravoyal, Chennai",
    date: "Jul 2024",
    summary:
      "Completed one month of course-related, hands-on training in web application development, building and testing web application features.",
  },
  ...projects.map<JourneyStop>((p) => ({
    id: `project-${p.id}`,
    kind: "project",
    title: p.name,
    date: p.year,
    summary: p.tagline,
  })),
  {
    id: "graduation",
    kind: "milestone",
    title: "Graduation",
    org: "Saveetha Engineering College",
    date: "2027",
    summary: "Expected completion of the B.Tech in Artificial Intelligence & Data Science.",
  },
];

export const achievements: Achievement[] = [
  {
    id: "patent",
    title: "Patent filed: CHARM",
    plaque: "Patent filed",
    detail: "Patent filed for CHARM, the Care, Health and AI-based Regimen Manager.",
    todo: "Patent application number / filing date",
  },
  {
    id: "aws",
    title: "AWS Cloud Solutions Architect Learning Path",
    plaque: "AWS Architect path",
    detail:
      "AWS, Coursera: Cloud Technical Essentials, Architecting Solutions on AWS, Building Data Lakes on AWS, Exam Prep for AWS Certified Solutions Architect – Associate.",
  },
  {
    id: "cgpa",
    title: "CGPA 8.36 / 10",
    plaque: "CGPA 8.36",
    detail: "B.Tech in Artificial Intelligence & Data Science, Saveetha Engineering College (2023 – 2027).",
  },
];

/** File name visitors get when they download the resume. */
export const RESUME_FILENAME = "Nisha_D_Resume.pdf";

export const site = {
  /** TODO: set to the production domain once deployed. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://nisha-portfolio.vercel.app",
  title: "Nisha D · Full-Stack Developer",
  titleJp: "ニシャ",
};
