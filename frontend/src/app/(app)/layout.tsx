import { Suspense } from "react";
import { Logo } from "@/components/brand/logo";
import { MobileNav, Sidebar } from "@/components/app/sidebar";
import { TopbarSearch } from "@/components/app/topbar-search";
import { AccountMenu } from "@/components/account/account-menu";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh">
      <Suspense fallback={<div className="hidden h-dvh w-60 shrink-0 border-r border-line bg-bg-1/60 lg:block" />}><Sidebar /></Suspense>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b border-line bg-bg-0/80 px-4 backdrop-blur-xl md:px-8">
          <Logo className="lg:hidden" />
          <TopbarSearch />
          <div className="ml-auto"><AccountMenu /></div>
        </header>
        <main className="flex-1 px-4 pt-8 pb-24 md:px-8 lg:pb-12">{children}</main>
      </div>
      <Suspense><MobileNav /></Suspense>
    </div>
  );
}
