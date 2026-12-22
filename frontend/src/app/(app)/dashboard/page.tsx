import type { Metadata } from "next";
import { DashboardView } from "@/components/progress/dashboard-view";

export const metadata: Metadata = { title: "Dashboard" };

export default function Page() {
  return <div className="mx-auto max-w-6xl"><DashboardView /></div>;
}
