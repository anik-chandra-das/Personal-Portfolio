import { PageHeader } from "@/components/admin/form-ui";
import { TimelineForm } from "../timeline-form";

export const metadata = { title: "Add timeline entry" };

export default function NewTimelinePage() {
  return (
    <>
      <PageHeader title="Add experience or education" />
      <TimelineForm />
    </>
  );
}
