import { Braces, Bug, ClipboardList, Compass, Link2, Calculator, Crosshair, Database, Grid3x3, KeyRound, Regex, Terminal, type LucideIcon } from "lucide-react";

export const TOOL_ICONS: Record<string, LucideIcon> = {
  "boundary-values": Calculator, pairwise: Grid3x3, "locator-tester": Crosshair, "curl-converter": Terminal, json: Braces, jwt: KeyRound, regex: Regex, "test-data": Database,
  "test-case-writer": ClipboardList, "bug-report": Bug, "exploratory-session": Compass, "link-checker": Link2,
};
