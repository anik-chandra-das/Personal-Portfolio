import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { readingTime } from "../src/lib/utils";
import { defaultProfile } from "../src/config/site";
import { posts, projects } from "./content";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set to seed the admin user");
  if (password.length < 8) throw new Error("ADMIN_PASSWORD must be at least 8 characters");

  await prisma.user.upsert({
    where: { email: email.toLowerCase() },
    update: { passwordHash: await bcrypt.hash(password, 12) },
    create: { email: email.toLowerCase(), name: "Admin", passwordHash: await bcrypt.hash(password, 12) },
  });
  console.log(`✔ admin user: ${email}`);

  // Profile is created once; afterwards it is edited from the dashboard.
  await prisma.profile.upsert({ where: { id: "main" }, update: {}, create: { id: "main", ...defaultProfile } });
  console.log("✔ profile");

  // Only seed sample content into an empty database so re-running never clobbers real data.
  if ((await prisma.project.count()) > 0) {
    console.log("ℹ content already exists — skipping sample data");
    return;
  }

  // Placeholder student content — edit or replace it from the admin dashboard.
  await prisma.skill.createMany({
    data: [
      { name: "C / C++", category: "Languages", level: "COMFORTABLE", order: 1 },
      { name: "JavaScript / TypeScript", category: "Languages", level: "COMFORTABLE", order: 2 },
      { name: "Python", category: "Languages", level: "LEARNING", order: 3 },
      { name: "SQL", category: "Languages", level: "COMFORTABLE", order: 4 },
      { name: "React", category: "Web", level: "COMFORTABLE", order: 1 },
      { name: "Next.js", category: "Web", level: "COMFORTABLE", order: 2 },
      { name: "Tailwind CSS", category: "Web", level: "COMFORTABLE", order: 3 },
      { name: "Node.js", category: "Web", level: "LEARNING", order: 4 },
      { name: "PostgreSQL", category: "Databases", level: "COMFORTABLE", order: 1 },
      { name: "Prisma", category: "Databases", level: "COMFORTABLE", order: 2 },
      { name: "Git & GitHub", category: "Tools", level: "COMFORTABLE", order: 1 },
      { name: "Docker", category: "Tools", level: "LEARNING", order: 2 },
    ],
  });

  await prisma.timelineEntry.createMany({
    data: [
      {
        kind: "EDUCATION",
        title: "B.Sc. in Computer Science & Engineering",
        organization: "Uttara University",
        location: "Dhaka, Bangladesh",
        startDate: new Date("2022-09-01"),
        endDate: null,
        summary: "Currently studying CSE, focusing on software engineering, databases and web development.",
        details: [
          "Key courses: Data Structures, Algorithms, Database Systems, Operating Systems.",
          "Course projects built with C++, Java and full-stack JavaScript.",
        ],
        order: 1,
      },
      {
        kind: "ACTIVITY",
        title: "Member",
        organization: "Uttara University Programming Club",
        location: "Dhaka, Bangladesh",
        startDate: new Date("2023-01-01"),
        endDate: null,
        summary: "Taking part in programming contests and peer learning sessions.",
        details: ["Regular participant in intra-university programming contests."],
        order: 2,
      },
      {
        kind: "CERTIFICATION",
        title: "Example certificate — replace with your own",
        organization: "Online course provider",
        location: "Online",
        startDate: new Date("2024-03-01"),
        endDate: new Date("2024-03-01"),
        summary: "Add certificates you have earned, with a link in the details.",
        details: [],
        order: 3,
      },
      {
        kind: "EDUCATION",
        title: "Higher Secondary Certificate (Science)",
        organization: "Your college",
        location: "Bangladesh",
        startDate: new Date("2019-07-01"),
        endDate: new Date("2021-12-31"),
        summary: "Science group.",
        details: [],
        order: 4,
      },
    ],
  });

  for (const [i, p] of projects.entries()) {
    await prisma.project.create({ data: { ...p, order: i } });
  }
  for (const p of posts) {
    await prisma.post.create({ data: { ...p, published: true, readingTime: readingTime(p.content) } });
  }

  console.log("✔ starter skills, timeline, projects and posts");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
