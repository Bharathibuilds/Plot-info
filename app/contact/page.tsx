import type { Metadata } from "next";
import { profile } from "@/data/profile";
import { ButtonLink, Section } from "@/components/ui";
import { RevealGroup } from "@/components/reveal";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: `Get in touch with ${profile.name} — data engineer and backend developer based in ${profile.location}.`,
  path: "/contact",
});

const CHANNELS = [
  {
    label: "Email",
    value: profile.email,
    href: `mailto:${profile.email}`,
    hint: "Fastest way to reach me",
    external: false,
  },
  {
    label: "LinkedIn",
    value: "linkedin.com/in/bharathi-d-183214265",
    href: profile.linkedin,
    hint: "Professional profile",
    external: true,
  },
  {
    label: "GitHub",
    value: `github.com/${profile.githubUsername}`,
    href: profile.github,
    hint: "Public repositories",
    external: true,
  },
  {
    label: "Phone",
    value: profile.phone,
    href: `tel:${profile.phone.replace(/\s/g, "")}`,
    hint: "Calls and WhatsApp",
    external: false,
  },
];

export default function ContactPage() {
  return (
    <>
      <div className="border-b border-border">
        <div className="container-page py-16 md:py-20">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-accent">
            Contact
          </p>
          <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-fg md:text-4xl">
            Get in touch
          </h1>
          <p className="mt-5 max-w-2xl text-[15.5px] leading-relaxed text-muted">
            {profile.availability}. Based in {profile.location}, and open to
            remote work. Email is the quickest route — I read everything.
          </p>
        </div>
      </div>

      <Section>
        <RevealGroup className="grid max-w-4xl gap-4 sm:grid-cols-2" stagger={70}>
          {CHANNELS.map((c) => (
            <a
              key={c.label}
              href={c.href}
              {...(c.external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className="group block h-full rounded-card border border-border bg-surface p-6 transition-colors hover:border-border-strong hover:bg-surface-2"
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-faint">
                {c.label}
              </p>
              <p className="mt-2.5 break-words text-[15px] font-medium text-fg transition-colors group-hover:text-accent">
                {c.value}
              </p>
              <p className="mt-1.5 text-[12.5px] text-muted">{c.hint}</p>
            </a>
          ))}
        </RevealGroup>

        <div className="mt-10 max-w-4xl rounded-card border border-border bg-surface p-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-faint">
            Location
          </p>
          <p className="mt-2.5 text-[15px] font-medium text-fg">
            {profile.location}
          </p>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">
            Available for roles in Chennai, elsewhere in India, and remote.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href={`mailto:${profile.email}`} external>
            Send an email
          </ButtonLink>
          <ButtonLink href={profile.resumePath} variant="secondary" download>
            Download resume (PDF)
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
