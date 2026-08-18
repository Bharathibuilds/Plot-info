import Link from "next/link";
import { profile } from "@/data/profile";

const LINKS = [
  { href: "/projects", label: "Projects" },
  { href: "/notes", label: "Engineering Notes" },
  { href: "/experience", label: "Experience" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface/40">
      <div className="container-page py-12">
        <div className="flex flex-col gap-8 md:flex-row md:justify-between">
          <div className="max-w-sm">
            <p className="text-sm font-semibold text-fg">{profile.name}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {profile.title} based in {profile.location}. {profile.availability}.
            </p>
          </div>

          <div className="flex gap-12">
            <nav aria-label="Footer">
              <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                Site
              </p>
              <ul className="space-y-2">
                {LINKS.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm text-muted transition-colors hover:text-fg"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                Elsewhere
              </p>
              <ul className="space-y-2">
                <li>
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-muted transition-colors hover:text-fg"
                  >
                    GitHub
                  </a>
                </li>
                <li>
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-muted transition-colors hover:text-fg"
                  >
                    LinkedIn
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${profile.email}`}
                    className="text-sm text-muted transition-colors hover:text-fg"
                  >
                    Email
                  </a>
                </li>
                <li>
                  <a
                    href={profile.resumePath}
                    download
                    className="text-sm text-muted transition-colors hover:text-fg"
                  >
                    Resume (PDF)
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-xs text-faint">
            © {new Date().getFullYear()} {profile.name}
          </p>
          <p className="font-mono text-xs text-faint">
            Built with Next.js, TypeScript and Tailwind CSS
          </p>
        </div>
      </div>
    </footer>
  );
}
