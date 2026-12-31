import { cacheLife } from "next/cache";

// Reading the clock must be cached under Cache Components.
export async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
