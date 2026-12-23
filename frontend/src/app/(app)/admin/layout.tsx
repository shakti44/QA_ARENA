import type { Metadata } from "next";
import { AdminGate } from "@/components/admin/admin-gate";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Nothing in the admin area (titles, descriptions, tabs) renders until the account is confirmed as an admin.
 *  The API refuses admin requests from everyone else as well. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminGate>{children}</AdminGate>;
}
