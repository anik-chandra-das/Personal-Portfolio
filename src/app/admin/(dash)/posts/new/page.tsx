import { PageHeader } from "@/components/admin/form-ui";
import { PostForm } from "../post-form";

export const metadata = { title: "New post" };

export default function NewPostPage() {
  return (
    <>
      <PageHeader title="New post" />
      <PostForm />
    </>
  );
}
