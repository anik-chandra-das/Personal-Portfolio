import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { defaultProfile } from "@/config/site";
import { AdminLoading } from "@/components/admin/admin-loading";
import { PageHeader } from "@/components/admin/form-ui";
import { ProfileForm } from "./profile-form";
import { ResumeUpload } from "./resume-upload";

export const metadata = { title: "Profile & Resume" };

// The header renders instantly; data streams inside Suspense so navigations and
// server-action refreshes (updateTag/refresh) never block on the database.
export default function ProfilePage() {
  return (
    <Suspense fallback={<><PageHeader title={"Profile & Resume"} /><AdminLoading /></>}>
      <ProfileContent />
    </Suspense>
  );
}

async function ProfileContent() {
  const row = await prisma.profile.findUnique({ where: { id: "main" } });
  const profile = row ?? { ...defaultProfile, id: "main", updatedAt: new Date(0) };
  return (
    <>
      <PageHeader title="Profile & Resume" description="Edit the hero, about, contact and footer content, and manage your downloadable resume." />
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <ProfileForm profile={profile} />
        <ResumeUpload resumeUrl={row?.resumeUrl ?? null} fileName={row?.resumeFileName ?? null} hasProfile={!!row} />
      </div>
    </>
  );
}
