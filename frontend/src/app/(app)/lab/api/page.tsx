import type { Metadata } from "next";
import { ApiLab } from "@/components/lab/api-lab";

export const metadata: Metadata = { title: "API Testing Lab" };

export default function Page() {
  return (
    <div className="-mx-4 -mt-8 -mb-24 md:-mx-8 lg:-mb-12">
      <ApiLab />
    </div>
  );
}
