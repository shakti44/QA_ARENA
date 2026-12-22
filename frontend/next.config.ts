import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== "production";
const origin = (u: string | undefined) => { try { return u ? new URL(u).origin : ""; } catch { return ""; } };
const api = origin(process.env.NEXT_PUBLIC_API_BASE_URL) || "http://localhost:8000";
const supabase = origin(process.env.NEXT_PUBLIC_SUPABASE_URL);

/** Content Security Policy. Inline scripts are allowed because Next.js streams them; there is no eval in
 * production ('wasm-unsafe-eval' is only for the in-browser Python runner). The lab's sample apps and
 * the simulated phone are iframes served by the API, so the API is the only framed origin. */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' ${api}${supabase ? ` ${supabase} ${supabase.replace(/^http/, "ws")}` : ""}${dev ? " ws:" : ""}`,
  "worker-src 'self' blob:",
  `frame-src 'self' ${api}`,
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  ...(dev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  output: "standalone",
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
