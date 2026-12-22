import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-6", className)} aria-hidden>
      <rect x="1" y="1" width="22" height="22" rx="6" fill="#10B981" fillOpacity=".12" stroke="#10B981" strokeOpacity=".5" />
      <path d="M7 12.5l3.2 3.2L17 8.8" fill="none" stroke="#34D399" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={cn("flex items-center gap-2 font-semibold tracking-tight text-fg-hi", className)}>
      <LogoMark />
      <span>
        QA<span className="text-accent-hi"> Arena</span>
      </span>
    </Link>
  );
}
