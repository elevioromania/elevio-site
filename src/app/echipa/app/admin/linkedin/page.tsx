import type { Metadata } from "next";
import LinkedinOutreach from "./LinkedinOutreach";

export const metadata: Metadata = { title: "LinkedIn" };

export default function Page() {
  return <LinkedinOutreach />;
}
