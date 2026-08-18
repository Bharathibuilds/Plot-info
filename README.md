# Bharathi D — Portfolio

My personal engineering portfolio. Next.js 15 (App Router), TypeScript, Tailwind
CSS v4. Fully statically generated, dark-first with a light theme, and no runtime
dependencies beyond React.

Live at: _(add URL once deployed)_

## Running locally

```bash
npm install
npm run dev          # http://localhost:3000
```

## Checks

```bash
npm run typecheck    # tsc --noEmit
npm run lint         # eslint .
npm run build        # production build (also type-checks)
npm start            # serve the production build
```

## Deploying

Vercel:

```bash
npm i -g vercel
vercel               # first run links the project
vercel --prod
```

`NEXT_PUBLIC_SITE_URL` needs to be set to the real domain in the project's
environment variables, otherwise canonical URLs, the sitemap and the Open Graph
tags all point at the fallback origin.

Any Node host works too: `npm run build && npm start`.

## Content model

All content is typed data. No MDX, no CMS. Components read from these files, so
adding a project or a note never means touching a component.

| File | Contains |
|---|---|
| `data/profile.ts` | Name, contact details, bio, headline metrics, photo flag |
| `data/experience.ts` | Roles, highlights, the Asksolique.ai case study |
| `data/projects.ts` | Project case studies (the bulk of the content) |
| `data/articles.ts` | Engineering Notes |
| `data/skills.ts` | Skill groups and proficiency levels |
| `lib/types.ts` | The shape of all of the above |
| `lib/seo.ts` | Site URL, keywords, metadata and JSON-LD builders |

Adding a project means appending one object to the `projects` array; TypeScript
enforces the required fields. That single entry generates the detail page at
`/projects/<slug>`, a card on the projects grid, filter chips for its type and
technologies, a command-palette entry, a sitemap URL and its JSON-LD.
`featured: true` also surfaces it on the homepage.

Engineering Notes follow the same pattern in `data/articles.ts`. The
`relatedProjects` and `relatedArticles` slug arrays cross-link the two, and the
links render on both sides.

## Design decisions

- **Diagrams are HTML and CSS, not Mermaid at runtime.** Rendering Mermaid in the
  browser costs roughly half a megabyte of JavaScript, which is a lot for a few
  boxes and arrows. These render at zero runtime cost, inherit the theme and
  reflow on mobile. The Mermaid source stays in the data and is shown in a
  disclosure under each diagram, so it remains portable into docs or slides.
- **No live GitHub repository listing.** The API sorts by last-updated, so it
  surfaces whatever was pushed most recently, directly beneath the case studies,
  and it cannot be curated without editing the site on every push.
  `components/github-link.tsx` links to the profile instead.
- **Proficiency is never "expert".** Levels are `strong` / `working` /
  `familiar`, with a legend on the About page.
- **Metrics carry qualifiers.** Every number states the dataset or the role it
  came from, so nothing reads as an aggregate career total.
- **Motion degrades safely.** Scroll reveals and count-ups render their final
  state server-side and are skipped entirely under `prefers-reduced-motion`, so
  content is never withheld from a reader or a crawler.
