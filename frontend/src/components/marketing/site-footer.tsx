import { Logo } from "@/components/brand/logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-6 py-10 text-sm text-fg-lo md:flex-row md:items-center md:justify-between">
        <Logo />
        <p>Practice. Test. Automate. Prove your skills.</p>
        <p className="font-mono text-xs">milestone 1 · preview build</p>
      </div>
    </footer>
  );
}
