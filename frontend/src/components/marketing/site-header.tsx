import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-bg-0/70 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-6">
        <Logo />
        <nav className="hidden items-center gap-1 text-sm md:flex">
          <Button asChild variant="ghost" size="sm"><Link href="/#categories">Categories</Link></Button>
          <Button asChild variant="ghost" size="sm"><Link href="/challenges">Challenges</Link></Button>
          <Button asChild variant="ghost" size="sm"><Link href="/#leaderboard">Leaderboard</Link></Button>
          <Button asChild variant="ghost" size="sm"><Link href="/learn">Learning hub</Link></Button>
          <Button asChild variant="ghost" size="sm"><Link href="/tools">QA tools</Link></Button>
        </nav>
        <Button asChild size="sm"><Link href="/interview">Start practising</Link></Button>
      </div>
    </header>
  );
}
