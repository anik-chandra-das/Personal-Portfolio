import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { PageViewTracker } from "@/components/analytics/page-view-tracker";
import { getProfile } from "@/lib/data";
import { academicLine } from "@/lib/student";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const profile = await getProfile();
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar name={profile.name} initials={profile.initials} subtitle={academicLine({ ...profile, currentSemester: null })} />
      <main id="main" className="flex-1">{children}</main>
      <Footer profile={profile} />
      <PageViewTracker />
    </div>
  );
}
