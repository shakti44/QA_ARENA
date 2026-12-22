import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Renders our own Markdown (challenge statements). Raw HTML is not rendered. */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="space-y-3 text-[14.5px] leading-7 text-fg-mid [&_strong]:text-fg-hi">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: (p) => <p {...p} />,
          ul: (p) => <ul className="list-disc space-y-1 pl-5 marker:text-accent/70" {...p} />,
          ol: (p) => <ol className="list-decimal space-y-1 pl-5 marker:font-mono marker:text-accent" {...p} />,
          code: ({ className, children, ...p }) => className
            ? <code className={`${className} block`} {...p}>{children}</code>
            : <code className="rounded bg-bg-3 px-1.5 py-0.5 font-mono text-[0.85em] text-fg-hi" {...p}>{children}</code>,
          pre: (p) => <pre className="overflow-x-auto rounded-lg border border-line bg-bg-0 p-3 font-mono text-[13px] leading-6 text-fg-hi" {...p} />,
          table: (p) => <div className="overflow-x-auto"><table className="w-full text-left text-sm" {...p} /></div>,
          th: (p) => <th className="border-b border-line py-1.5 pr-4 font-medium text-fg-hi" {...p} />,
          td: (p) => <td className="border-b border-line/60 py-1.5 pr-4" {...p} />,
          a: ({ href, ...p }) => <a href={href} className="text-accent underline-offset-2 hover:underline" rel="noreferrer" {...p} />,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
