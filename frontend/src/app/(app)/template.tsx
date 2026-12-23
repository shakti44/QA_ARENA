/** Re-mounted on every navigation inside the app, so each page fades in (220 ms, CSS only, off with reduce motion). */
export default function AppTemplate({ children }: { children: React.ReactNode }) {
  return <div className="qa-page-in">{children}</div>;
}
