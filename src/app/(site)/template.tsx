/** Rejoué à chaque navigation : transition d'entrée douce entre les pages. */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
