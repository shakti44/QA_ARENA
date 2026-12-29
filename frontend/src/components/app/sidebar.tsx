"use client";
import { useSyncExternalStore } from "react";

const noop = () => () => {};
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Award, BarChart3, Bookmark, BookOpen, Code2, FlaskConical, LayoutDashboard, Mic, Repeat, ShieldCheck, Swords, Trophy, Wrench, type LucideIcon,
} from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";
import { useAccount } from "@/lib/account";

type NavItem = { href: string; label: string; icon: LucideIcon; ready: boolean };

// `ready: false` items are shown so the product map is visible, but they are not links
// until the page exists. No dead buttons.
const NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, ready: true },
  { href: "/learn", label: "Learning hub", icon: BookOpen, ready: true },
  { href: "/skill-check", label: "Skill check", icon: Compass, ready: true },
  { href: "/interview", label: "Interview practice", icon: Mic, ready: true },
  { href: "/revision", label: "Smart revision", icon: Repeat, ready: true },
  { href: "/challenges", label: "Coding challenges", icon: Code2, ready: true },
  { href: "/lab", label: "Virtual QA Lab", icon: FlaskConical, ready: true },
  { href: "/tools", label: "QA tools", icon: Wrench, ready: true },
  { href: "/contests", label: "Weekly contest", icon: Swords, ready: true },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy, ready: true },
  { href: "/certificates", label: "Certificates", icon: Award, ready: true },
  { href: "/bookmarks", label: "Bookmarks", icon: Bookmark, ready: true },
  { href: "/progress", label: "Progress", icon: BarChart3, ready: true },
];

const ADMIN: NavItem = { href: "/admin", label: "Admin", icon: ShieldCheck, ready: true };

export function Sidebar() {
  const pathname = usePathname();
  const { me } = useAccount();
  // the account can load before this hydrates; adding the link only after mount keeps server and client HTML equal
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const nav = mounted && me?.is_admin ? [...NAV, ADMIN] : NAV;
  // Reading a lesson: the app menu shrinks to an icon rail so the lesson list is the main navigation.
  const compact = /^\/learn\/[^/]+\/[^/]+/.test(pathname);
  return (
    <aside className={cn("sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-bg-1/60 lg:flex", compact ? "w-16" : "w-60")}>
      <div className={cn("flex h-14 items-center border-b border-line", compact ? "justify-center" : "px-5")}>
        {compact ? <Link href="/" aria-label="QA Arena home"><LogoMark /></Link> : <Logo />}
      </div>
      <nav className={cn("flex flex-1 flex-col gap-0.5 text-sm", compact ? "items-center p-2" : "p-3")}>
        {nav.map((n) => {
          const active = n.ready && pathname.startsWith(n.href);
          const inner = (
            <>
              <n.icon className={cn("size-4", active ? "text-accent-hi" : "text-fg-lo")} strokeWidth={1.75} />
              <span className={cn(compact && "sr-only")}>{n.label}</span>
              {!compact && !n.ready && <span className="ml-auto font-mono text-[10px] uppercase tracking-wider text-fg-lo/70">soon</span>}
            </>
          );
          const cls = cn(
            "flex h-9 items-center gap-3 rounded-md transition-colors",
            compact ? "w-10 justify-center" : "px-3",
            active ? "bg-bg-2 text-fg-hi shadow-[inset_2px_0_0_var(--accent)]" : "text-fg-mid",
            n.ready ? "hover:bg-bg-2 hover:text-fg-hi" : "cursor-default opacity-60",
          );
          return n.ready
            ? <Link key={n.href} href={n.href} className={cls} title={compact ? n.label : undefined}>{inner}</Link>
            : <div key={n.href} className={cls} aria-disabled="true" title="Coming in a later build">{inner}</div>;
        })}
      </nav>
      {!compact && (
        <div className="m-3 rounded-lg border border-line bg-bg-2/60 p-3 text-xs text-fg-lo">
          Preview build. More disciplines and features are on the way.
        </div>
      )}
    </aside>
  );
}

// Five fit a phone's width; interview practice and progress are one tap away on the dashboard.
const MOBILE = [["/dashboard", "Home"], ["/learn", "Learn"], ["/challenges", "Coding"], ["/lab", "Lab"], ["/leaderboard", "Ranks"]] as const;

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex h-14 items-center justify-around border-t border-line bg-bg-1/95 backdrop-blur lg:hidden">
      {MOBILE.map(([href, label]) => {
        const n = NAV.find((x) => x.href === href)!;
        return (
          <Link key={href} href={href}
            className={cn("flex min-w-0 flex-1 flex-col items-center gap-0.5 text-[11px]", pathname.startsWith(href) ? "text-accent-hi" : "text-fg-lo")}>
            <n.icon className="size-5" strokeWidth={1.75} />{label}
          </Link>
        );
      })}
    </nav>
  );
}
