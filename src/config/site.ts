export type SiteProfile = {
  name: string;
  initials: string;
  role: string;
  roles: string[];
  tagline: string;
  about: string;
  location: string | null;
  email: string;
  githubUrl: string | null;
  linkedinUrl: string | null;
  twitterUrl: string | null;
  openToWork: boolean;
  resumeUrl: string | null;
  resumeFileName: string | null;
  university: string | null;
  department: string | null;
  degree: string | null;
  currentSemester: string | null;
  cgpa: string | null;
  showCgpa: boolean;
  expectedGraduation: string | null;
  keyCourses: string[];
  researchInterests: string[];
  lookingFor: string | null;
};

// Default profile used to seed the database and as a fallback before seeding.
// The live values are edited from the admin dashboard (Admin → Profile & Resume).
export const defaultProfile: SiteProfile = {
  name: "Md Hasibul Islam",
  initials: "MH",
  role: "CSE Student",
  roles: ["Web development", "Databases", "Software engineering"],
  tagline:
    "Computer Science student who learns by building — full-stack web apps, database-backed tools and course projects that solve real problems.",
  about:
    "I'm a Computer Science & Engineering student who enjoys turning what I learn in class into working software. I like web development and databases most, and I write about what I learn on my blog. I'm looking for an internship where I can learn from experienced engineers and contribute to real products.",
  location: "Dhaka, Bangladesh",
  email: "2252091148@uttara.ac.bd",
  githubUrl: "https://github.com/mohammadhasibul",
  linkedinUrl: "https://www.linkedin.com/in/your-username",
  twitterUrl: null,
  openToWork: true,
  resumeUrl: null,
  resumeFileName: null,
  university: "Uttara University",
  department: "CSE",
  degree: "B.Sc. in Computer Science & Engineering",
  currentSemester: null,
  cgpa: null,
  showCgpa: false,
  expectedGraduation: null,
  keyCourses: ["Data Structures", "Algorithms", "Database Systems", "Operating Systems", "Computer Networks", "Software Engineering"],
  researchInterests: [],
  lookingFor: "Software engineering internship",
};

export const siteUrl = process.env.SITE_URL ?? "http://localhost:3000";

export const navLinks = [
  { href: "/#about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/#journey", label: "Journey" },
  { href: "/blog", label: "Blog" },
  { href: "/#contact", label: "Contact" },
];
