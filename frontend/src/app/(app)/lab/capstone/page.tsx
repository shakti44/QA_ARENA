import type { Metadata } from "next";
import { Capstone } from "@/components/lab/capstone/capstone";

export const metadata: Metadata = { title: "Capstone: UI, API and database" };

export default function Page() {
  return (
    <div className="-mx-4 -mt-8 -mb-24 md:-mx-8 lg:-mb-12">
      <Capstone />
    </div>
  );
}
