import type { Experience } from "@/lib/types";

/**
 * Employment history.
 *
 * Company names, titles and dates match Bharathi_D_Resume_v1.pdf so the site
 * never contradicts the PDF a recruiter is holding.
 */
export const experience: Experience[] = [
  {
    company: "Asksolique.ai",
    role: "Backend & Data Engineer",
    start: "June 2025",
    end: "July 2026",
    location: "Chennai, India",
    context:
      "AI-driven product company. Worked across backend development, data engineering, LLM integration and cloud infrastructure — owning delivery end-to-end rather than a single layer.",
    highlights: [
      "Designed and deployed 50+ FastAPI endpoints end-to-end, including Nginx configuration, port routing and response structuring, for external partner integrations, owning the full API delivery lifecycle from local configuration through to production.",
      "Built 20+ automated data pipelines using Prefect, combining Selenium-based web scraping with Pandas cleaning to ingest daily-updated web content and structured partner-API data into PostgreSQL and OpenSearch.",
      "Ingested 200,000+ documents into OpenSearch through incremental ingestion workflows, structuring and cleaning large datasets so downstream retrieval had consistent fields to work with.",
      "Developed retrieval-augmented generation (RAG) pipelines integrating OpenSearch with locally hosted LLMs via Ollama, reaching 85%+ vector search accuracy on the internal evaluation set for document question-answering.",
      "Implemented hybrid search in OpenSearch, combining BM25 keyword scoring with vector similarity to improve relevance on queries where neither approach worked well alone.",
      "Managed 2–3 production servers across Vultr VPS and AWS (EC2, S3) — owning deployment, monitoring and the release cycle.",
      "Worked with 1–2 external partner teams to onboard and structure shared datasets into pipeline-ready form.",
    ],
    tech: [
      "Python",
      "FastAPI",
      "Prefect",
      "Selenium",
      "BeautifulSoup",
      "Pandas",
      "PostgreSQL",
      "OpenSearch",
      "Ollama",
      "RAG",
      "Nginx",
      "AWS (EC2, S3)",
      "Vultr",
      "Git",
    ],
    caseStudy: [
      {
        heading: "The remit",
        body: [
          "The product needed a steady supply of domain content that was accurate, current and searchable, sourced from public websites and partner APIs, and served to an LLM-backed question-answering layer. That is three engineering problems stacked on top of each other: acquisition, normalisation, and retrieval. I worked across all three.",
          "The constraint that shaped most decisions was that the content updates daily and the sources are not under our control. A pipeline that needs a human to notice it broke is not a pipeline; it is a chore. So the work was less about writing scrapers and more about writing scrapers that fail loudly, resume cleanly, and do not re-do work they have already done.",
        ],
      },
      {
        heading: "Acquisition",
        body: [
          "Sources split into three categories, each needing a different tool. Static HTML pages were fastest to handle with plain HTTP requests and BeautifulSoup parsing, no browser, low overhead, easy to run in parallel. Pages that assembled their content in JavaScript needed Selenium driving a real browser, which is far slower and heavier but the only reliable option when the markup you want does not exist until scripts run.",
          "Partner APIs were the easy case in terms of parsing and the hard case in terms of contract: field names and nesting varied between partners, so each got a small adapter that mapped its response into the same internal shape before anything downstream touched it.",
          "Prefect tied these together into 20+ scheduled pipelines, which gave the runs a retry policy, a history and a place to look when something went wrong, rather than a cron entry and a log file nobody reads.",
        ],
      },
      {
        heading: "Normalisation and storage",
        body: [
          "Extracted content landed in PostgreSQL as structured records, source, identifiers, dates, document type, resolved URLs and extracted text. Postgres was the system of record because it enforces constraints: a unique index on the source URL is what makes deduplication a database guarantee rather than a hopeful check in application code.",
          "Pandas handled the cleaning layer between extraction and insert — whitespace and encoding normalisation, date parsing across inconsistent source formats, dropping records that had no usable text rather than indexing empty documents.",
        ],
      },
      {
        heading: "Retrieval",
        body: [
          "OpenSearch served the search and retrieval layer, holding 200,000+ ingested documents. Keyword-only search handled exact terminology well but missed paraphrased questions; vector-only search caught intent but sometimes drifted away from documents containing the precise term a user typed. Combining BM25 with vector similarity into a hybrid query improved results on the queries where either approach alone was weak.",
          "On top of that, a RAG pipeline retrieved candidate passages from OpenSearch and passed them to an LLM served locally through Ollama. Local inference kept document content inside our own infrastructure and made cost per query predictable. On the internal evaluation set, vector search reached 85%+ accuracy.",
        ],
      },
      {
        heading: "Operations",
        body: [
          "I owned deployment across 2–3 production servers on Vultr VPS and AWS EC2, with S3 for object storage — configuring Nginx as the reverse proxy, routing ports for the API services, and running the release cycle. Owning both the pipeline and the box it runs on changes how you write the pipeline: you stop assuming memory is free and start caring what happens when a long crawl and a large document conversion run at the same time.",
        ],
      },
    ],
  },
  {
    company: "Origa Technologies",
    role: "Junior Frontend Developer",
    start: "July 2024",
    end: "June 2025",
    location: "Chennai, India",
    context:
      "Contributed to two products: a B2B Leasing Management System (LMS) and OGQ (Olympic Gold Quest), an athlete management application.",
    highlights: [
      "Built and maintained responsive UI components using HTML, CSS, JavaScript, Bootstrap and jQuery.",
      "Integrated RESTful APIs and worked closely with the Django/Python backend developers, the point at which backend work started to interest me more than the interface layer.",
      "Implemented five machine-category features (Buy, Sell, Finance, Tools, Services) for the LMS platform.",
      "Worked on performance and UX improvements for OGQ, an Olympic athlete management and tracking application.",
    ],
    tech: [
      "HTML",
      "CSS",
      "JavaScript",
      "Bootstrap",
      "jQuery",
      "REST APIs",
      "Django REST (integration)",
      "Git",
    ],
  },
];
