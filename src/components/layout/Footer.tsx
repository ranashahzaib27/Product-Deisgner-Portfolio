import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { site } from "@/lib/site";
import { FooterName } from "./FooterName";

export function Footer() {
  return (
    <footer id="site-footer" className="border-t border-surface-3">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="title-3">{site.name}</p>
          <p className="body-6 mt-1 text-muted">{site.role}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
          <a
            href={`mailto:${site.email}`}
            className="body-3 inline-flex min-h-11 items-center break-all text-fg underline decoration-surface-3 underline-offset-4 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:decoration-white"
          >
            {site.email}
          </a>
          <CopyEmailButton />
          </div>
        </div>
        <div className="flex flex-col gap-4 md:items-end">
          <ul className="flex flex-wrap gap-x-6">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="body-5 group inline-flex min-h-11 items-center gap-1 text-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-fg"
                >
                  {s.label}
                  <ArrowUpRight
                    size={14}
                    aria-hidden
                    className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="caption-2 flex flex-wrap items-center gap-x-6 text-muted">
            <span>© 2026 {site.name}</span>
            {site.cvUrl && (
              <a href={site.cvUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center hover:text-fg">
                Resume
              </a>
            )}
            <Link href="/privacy" className="inline-flex min-h-11 items-center hover:text-fg">
              Privacy
            </Link>
          </div>
        </div>
      </div>
      <FooterName name={site.name} />
    </footer>
  );
}
