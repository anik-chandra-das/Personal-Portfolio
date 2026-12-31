-- Student portfolio: additive changes only (no data is dropped).

-- AlterEnum
ALTER TYPE "TimelineKind" ADD VALUE 'ACTIVITY';
ALTER TYPE "TimelineKind" ADD VALUE 'AWARD';
ALTER TYPE "TimelineKind" ADD VALUE 'CERTIFICATION';

-- CreateEnum
CREATE TYPE "SkillLevel" AS ENUM ('COMFORTABLE', 'LEARNING');
CREATE TYPE "ProjectCategory" AS ENUM ('PERSONAL', 'COURSE', 'HACKATHON', 'RESEARCH');

-- AlterTable
ALTER TABLE "Project" ADD COLUMN "category" "ProjectCategory" NOT NULL DEFAULT 'PERSONAL';

ALTER TABLE "Skill" ADD COLUMN "level" "SkillLevel" NOT NULL DEFAULT 'COMFORTABLE',
ALTER COLUMN "proficiency" SET DEFAULT 0;

ALTER TABLE "Profile" ADD COLUMN "university" TEXT,
ADD COLUMN "department" TEXT,
ADD COLUMN "degree" TEXT,
ADD COLUMN "currentSemester" TEXT,
ADD COLUMN "cgpa" TEXT,
ADD COLUMN "showCgpa" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "expectedGraduation" TEXT,
ADD COLUMN "keyCourses" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "researchInterests" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "lookingFor" TEXT;

-- Existing skills: lower proficiency becomes "Learning".
UPDATE "Skill" SET "level" = 'LEARNING' WHERE "proficiency" < 60;
