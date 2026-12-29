import {
  Blocks, Briefcase, ClipboardCheck, Coffee, Database, FileCode2, Gauge, GitBranch, Layers, Leaf, MessageSquareText, MousePointerClick,
  Smartphone, Sparkles, Theater, Webhook, Workflow, type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Blocks, Briefcase, ClipboardCheck, Coffee, Database, FileCode2, Gauge, GitBranch, Layers, Leaf, MessageSquareText, MousePointerClick, Smartphone, Sparkles, Theater, Webhook, Workflow,
};

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Sparkles;
  return <Icon className={className} strokeWidth={1.75} />;
}
