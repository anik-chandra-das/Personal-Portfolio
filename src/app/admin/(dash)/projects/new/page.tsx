import { PageHeader } from "@/components/admin/form-ui";
import { ProjectForm } from "../project-form";

export const metadata = { title: "New project" };

export default function NewProjectPage() {
  return (
    <>
      <PageHeader title="New project" />
      <ProjectForm />
    </>
  );
}
