import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-fg md:text-3xl">
        That page does not exist
      </h1>
      <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted">
        The link may be out of date. The projects and engineering notes are the
        best places to start.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/">Home</ButtonLink>
        <ButtonLink href="/projects" variant="secondary">
          Projects
        </ButtonLink>
        <ButtonLink href="/notes" variant="secondary">
          Engineering notes
        </ButtonLink>
      </div>
    </div>
  );
}
