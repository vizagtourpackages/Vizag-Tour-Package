/** Re-mounts on every navigation. A short slide only, so content is readable before any script runs. */
export default function PublicTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
