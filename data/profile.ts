/**
 * Personal and contact details.
 *
 * Kept in sync with my resume so the site never contradicts the PDF.
 */

export const profile = {
  name: "Bharathi D",
  /** Rotating words in the hero. Data/backend first, AI as a strength. */
  roles: [
    "Data Engineer",
    "Backend Developer",
    "Python Developer",
    "Web Scraping Engineer",
    "Data Pipeline Engineer",
  ],
  title: "Data Engineer · Backend Developer",
  subtitle: "Python · Data Pipelines · Web Scraping · Search Systems",
  location: "Chennai, India",
  email: "bharu038@gmail.com",
  phone: "+91 82487 90096",
  github: "https://github.com/Bharathibuilds",
  githubUsername: "Bharathibuilds",
  linkedin: "https://www.linkedin.com/in/bharathi-d-183214265",
  resumePath: "/Bharathi_D_Resume.pdf",
  resumeFileName: "Bharathi_D_Resume.pdf",

  /**
   * Headshot. Used only as a modest avatar on the About page, deliberately
   * not in the homepage hero, so the technical work stays above the fold.
   * `showPhoto: false` removes it everywhere.
   */
  showPhoto: true,
  photoPath: "/bharathi-d.jpg",
  photoAlt: "Bharathi D",

  tagline:
    "I build data pipelines, web crawlers, backend systems, and document-processing workflows that turn complex web and document sources into structured, searchable data.",

  /** Used for the About page and the JSON-LD description. */
  about: [
    "I work on the part of a system that most people never see: the ingestion layer. Getting data out of websites that were never designed to be read by machines, out of PDFs that are really just scanned images, and into a database and a search index where an application can actually use it.",
    "Most of my experience is in Python. I have built crawlers against static HTML, JavaScript-rendered pages and PDF viewers; document-extraction pipelines with an OCR fallback path for scanned files; and incremental ingestion workflows that re-crawl only what has genuinely changed. The storage and retrieval side has been PostgreSQL for structured records and OpenSearch for search, including hybrid keyword-plus-vector retrieval feeding an LLM.",
    "The work I find most interesting is the unglamorous kind. A source site changes its markup and a crawler that ran for months silently starts writing empty rows. A PDF extracts fine for 900 documents and returns nothing for the next 40 because they were scanned. A pagination range runs past page 1,000 and the last request times out. Handling those cases — detecting them, recovering from them, and making the failure visible instead of silent — is most of what production data engineering actually is.",
    "I came to this from a B.E. in Electronics and Communication Engineering, and started out on the frontend before moving into backend and data work. That path means I am comfortable reading a rendered page and a network tab as carefully as I read a stack trace, which turns out to be a useful skill when the thing you are debugging is someone else's website.",
  ],

  /** Short version used in the hero + meta description. */
  shortBio:
    "Backend and data engineer in Chennai building Python data pipelines, web crawlers, document-processing workflows and search systems on PostgreSQL and OpenSearch.",

  openToWork: true,
  availability: "Open to Data Engineer, Backend and Python roles",
} as const;

export const education = [
  {
    qualification: "B.E. Electronics and Communication Engineering",
    institution: "RMD Engineering College",
    period: "2020 — 2024",
    result: "CGPA 8.95 / 10",
  },
  {
    qualification: "Higher Secondary (Class XII)",
    institution: "St. Anne's Girls Higher Secondary School",
    period: "2019 — 2020",
    result: "57%",
  },
  {
    qualification: "Secondary (Class X)",
    institution: "St. Anne's Girls Higher Secondary School",
    period: "2017 — 2018",
    result: "69%",
  },
];

/**
 * Homepage stat strip.
 *
 * Every entry is traceable to the resume or to a specific crawl dataset.
 * `qualifier` exists so none of these read as a career-wide total.
 */
export const headlineMetrics = [
  {
    value: "200,000+",
    label: "Documents ingested into OpenSearch",
    qualifier: "via incremental ingestion workflows at Asksolique.ai",
  },
  {
    value: "50+",
    label: "FastAPI endpoints delivered",
    qualifier: "end-to-end, including Nginx routing and deployment",
  },
  {
    value: "20+",
    label: "Automated data pipelines",
    qualifier: "built with Prefect, Selenium and Pandas",
  },
  {
    value: "20,000+",
    label: "Circular & notification records crawled",
    qualifier: "across tax and legal source datasets",
  },
];
