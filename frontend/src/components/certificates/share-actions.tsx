"use client";
import { useState } from "react";
import { Check, Copy, Printer, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Copy link, add to LinkedIn (its "add certification" form, pre-filled) and print. */
export function ShareActions({ code, title, issued }: { code: string; title: string; issued: string }) {
  const [copied, setCopied] = useState(false);
  const url = () => `${window.location.origin}/certificate/${code}`;
  function linkedIn() {
    const d = new Date(issued);
    const p = new URLSearchParams({ startTask: "CERTIFICATION_NAME", name: `${title} certificate`, organizationName: "QA Arena",
      issueYear: String(d.getFullYear()), issueMonth: String(d.getMonth() + 1), certUrl: url(), certId: code });
    window.open(`https://www.linkedin.com/profile/add?${p}`, "_blank", "noopener");
  }
  return (
    <div className="flex flex-wrap justify-center gap-2 print:hidden">
      <Button onClick={linkedIn}><Share2 /> Add to LinkedIn</Button>
      <Button variant="secondary" onClick={async () => { await navigator.clipboard.writeText(url()); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>
        {copied ? <Check /> : <Copy />} {copied ? "Link copied" : "Copy link"}
      </Button>
      <Button variant="ghost" onClick={() => window.print()}><Printer /> Print</Button>
    </div>
  );
}
