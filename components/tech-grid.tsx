/**
 * Technology grid.
 *
 * Brand-coloured monogram tiles rather than reproduced vendor logos: redrawing
 * trademarked marks from memory tends to produce subtly wrong artwork, and
 * inaccurate logos read worse than none. The colours are each project's own,
 * so the grid still scans as a recognisable stack at a glance.
 */

interface Tech {
  name: string;
  short: string;
  colour: string;
}

const STACK: { group: string; items: Tech[] }[] = [
  {
    group: "Core",
    items: [
      { name: "Python", short: "Py", colour: "#3776AB" },
      { name: "FastAPI", short: "FA", colour: "#009688" },
      { name: "Django", short: "Dj", colour: "#0C4B33" },
      { name: "PostgreSQL", short: "Pg", colour: "#4169E1" },
      { name: "OpenSearch", short: "OS", colour: "#005EB8" },
    ],
  },
  {
    group: "Crawling & documents",
    items: [
      { name: "Selenium", short: "Se", colour: "#43B02A" },
      { name: "Scrapy", short: "Sc", colour: "#60A839" },
      { name: "BeautifulSoup", short: "BS", colour: "#8B5A2B" },
      { name: "PyMuPDF", short: "Mu", colour: "#C1272D" },
      { name: "Tesseract", short: "Ts", colour: "#4A90D9" },
    ],
  },
  {
    group: "Pipelines & platform",
    items: [
      { name: "Prefect", short: "Pf", colour: "#0052FF" },
      { name: "Pandas", short: "Pd", colour: "#150458" },
      { name: "Docker", short: "Dk", colour: "#2496ED" },
      { name: "Linux", short: "Lx", colour: "#E95420" },
      { name: "AWS", short: "AW", colour: "#FF9900" },
      { name: "Nginx", short: "Ng", colour: "#009639" },
      { name: "Git", short: "Gt", colour: "#F05032" },
      { name: "Ollama", short: "Ol", colour: "#7C3AED" },
    ],
  },
];

export function TechGrid() {
  return (
    <div className="space-y-8">
      {STACK.map((section) => (
        <div key={section.group}>
          <h3 className="mb-4 font-mono text-[11px] uppercase tracking-[0.12em] text-faint">
            {section.group}
          </h3>
          <ul className="flex flex-wrap gap-2.5">
            {section.items.map((t) => (
              <li key={t.name}>
                <span className="group flex items-center gap-2.5 rounded-lg border border-border bg-surface py-2 pl-2 pr-3.5 transition-colors hover:border-border-strong hover:bg-surface-2">
                  <span
                    aria-hidden="true"
                    className="grid size-7 shrink-0 place-items-center rounded-md font-mono text-[11px] font-semibold text-white"
                    style={{ backgroundColor: t.colour }}
                  >
                    {t.short}
                  </span>
                  <span className="text-[13px] text-fg">{t.name}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
