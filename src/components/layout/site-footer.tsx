import Link from "next/link";
import { mainNavItems, siteConfig } from "@/lib/site-config";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/70 bg-surface-soft/50">
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-2 lg:grid-cols-3 lg:px-8">
        <div className="space-y-3">
          <h2 className="text-base font-semibold text-text">{siteConfig.name}</h2>
          <p className="max-w-xs text-sm text-text-muted">{siteConfig.description}</p>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-text">Explore</h2>
          <ul className="space-y-2">
            {mainNavItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="rounded px-1 py-0.5 text-sm text-text-muted transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-text">Contact</h2>
          <ul className="space-y-2 text-sm text-text-muted">
            <li>{siteConfig.address}</li>
            <li>
              <a
                href={`tel:${siteConfig.phone}`}
                className="rounded px-1 py-0.5 transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {siteConfig.phone}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${siteConfig.email}`}
                className="rounded px-1 py-0.5 transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {siteConfig.email}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
