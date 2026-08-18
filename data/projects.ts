import type { Project } from "@/lib/types";

/**
 * Project case studies.
 *
 * Each entry generates its own detail page, filter chips, command-palette
 * entry, sitemap URL and JSON-LD.
 *
 * `repoUrl: null` is deliberate wherever the work was done under employment
 * and the source is not mine to publish. `repoNote` says so plainly rather
 * than leaving a dead link or implying a repo exists.
 */
export const projects: Project[] = [
  // ---------------------------------------------------------------------
  {
    slug: "government-tax-legal-crawling-platform",
    name: "Government Tax & Legal Document Crawling Platform",
    tagline:
      "Large-scale document ingestion and crawling system for tax and legal content.",
    summary:
      "A multi-source crawling platform that collects tax and legal documents, Acts, Rules, Circulars, Notifications, Forms, Master Directions and more, from government and regulatory websites, then extracts, normalises and indexes them for search. Built to survive the reality of the sources: inconsistent markup, JavaScript-rendered listings, PDF viewers and scanned files.",
    primaryLanguage: "Python",
    tech: [
      "Python",
      "Requests",
      "BeautifulSoup",
      "Selenium",
      "Scrapy",
      "PostgreSQL",
      "OpenSearch",
      "Docker",
      "Linux",
      "Git",
    ],
    type: "Web Scraping",
    complexity: "Advanced",
    status: "Production (prior role)",
    scaleIndicator: "20,000+ circular & notification records",
    period: "2025 — 2026",
    organisation: "Asksolique.ai",
    featured: true,
    repoUrl: null,
    repoNote:
      "Built under employment; source is not publicly available. Happy to walk through the architecture and specific crawler code in an interview.",

    problem: {
      heading: "Problem",
      body: [
        "Tax and legal information in India is authoritative, public, and almost unusable in its published form. It is spread across many government and regulatory websites, Income Tax, FEMA, SEBI, Customs, Excise and others, each with its own navigation, its own document taxonomy, and its own idea of what a web page should be. Some publish clean HTML tables. Some render listings entirely in JavaScript. Some hand you a PDF viewer with no direct file link. Some serve documents that are scanned images of paper.",
        "A professional researching a specific circular has to know which site publishes it, navigate that site's particular pagination, and read the document in whatever form it arrives. There is no cross-source search, because there is no cross-source dataset.",
        "The goal was to build that dataset: crawl these sources continuously, extract the text regardless of the format it arrives in, normalise it into a consistent structure, and make the whole collection searchable from one place.",
      ],
      bullets: [
        "Sources do not share markup, taxonomy or URL conventions",
        "Document types span Acts, Rules, Regulations, Circulars, Notifications, Forms, Master Directions, Guidelines, Orders and Sections",
        "Content updates continuously and unpredictably: there is no change feed",
        "A meaningful share of documents are PDFs, and some of those are scans",
      ],
    },

    systemOverview: {
      heading: "System Overview",
      body: [
        "The platform is a staged pipeline rather than a set of scripts. Each stage has one job, writes its output somewhere durable, and can be re-run independently, which matters because the failure modes at each stage are completely different and you do not want a PDF that fails to parse to invalidate a crawl that succeeded.",
        "A source registry describes each website: its base URLs, which document types it publishes, which crawl strategy it needs, and how its listing pages paginate. Adding a source means adding a configuration entry and a parser, not forking the pipeline.",
      ],
      bullets: [
        "Discovery: walk listing pages, resolve pagination, collect document URLs and metadata",
        "Fetch: retrieve the document itself, whether HTML or a PDF behind a viewer",
        "Extract: pull text out, with an OCR path for scanned files",
        "Normalise: consistent fields, dates, types and identifiers across every source",
        "Store: PostgreSQL as the system of record, OpenSearch as the search index",
      ],
    },

    diagrams: [
      {
        title: "Crawl-to-index pipeline",
        caption:
          "Each stage persists its output, so a failure downstream never forces a re-crawl upstream.",
        stages: [
          {
            nodes: [
              { id: "src", label: "Source Websites", detail: "Income Tax · FEMA · SEBI · Customs · Excise", description: "The authoritative publishers: Income Tax, FEMA, SEBI, Customs, Excise and others. Each has its own navigation, document taxonomy and URL conventions, and none of them offer a change feed." },
            ],
          },
          {
            edgeLabel: "strategy per source",
            nodes: [
              { id: "static", label: "Requests + BeautifulSoup", detail: "Static HTML", tone: "accent", description: "The default path. Plain HTTP with BeautifulSoup parsing is an order of magnitude cheaper than a browser, parallelises easily, and is sufficient for most listing pages." },
              { id: "dynamic", label: "Selenium", detail: "JS-rendered pages", tone: "accent", description: "For sources that build their listings client-side. Selenium drives a real browser and waits on the specific elements that signal the listing has rendered, rather than sleeping a fixed number of seconds." },
              { id: "structured", label: "Scrapy", detail: "Structured multi-page crawls", tone: "accent", description: "Used where a source warranted structured multi-page crawling, bringing its own scheduling, concurrency and retry handling rather than rebuilding those mechanics by hand." },
            ],
          },
          {
            edgeLabel: "document URLs + metadata",
            nodes: [{ id: "fetch", label: "Fetch Layer", detail: "Retry · backoff · viewer handling", description: "Retrieves the document itself. Carries timeouts and bounded retries with backoff, and resolves files that sit behind viewers where the anchor does not point at the PDF." }],
          },
          {
            edgeLabel: "raw documents",
            nodes: [{ id: "extract", label: "Extraction", detail: "PyMuPDF → OCR fallback", description: "Pulls text out of whatever arrived. Direct extraction runs first; documents that fail the quality gate escalate to rasterisation and OCR." }],
          },
          {
            edgeLabel: "raw text",
            nodes: [{ id: "norm", label: "Normalisation", detail: "Fields · dates · types · dedup keys", description: "Maps every source into one shared schema, document type, dates, identifiers, while retaining the original source values so provenance survives normalisation." }],
          },
          {
            edgeLabel: "structured records",
            nodes: [
              { id: "pg", label: "PostgreSQL", detail: "System of record", description: "The system of record. Constraints live here: a unique index on the normalised source URL is what makes deduplication a database guarantee rather than a hopeful check in application code." },
              { id: "os", label: "OpenSearch", detail: "Search index", description: "The derived search index. Rebuildable from PostgreSQL at any time, which is what turns reindexing and mapping changes into routine operations rather than risky ones." },
            ],
          },
          {
            edgeLabel: "query",
            nodes: [{ id: "app", label: "Search Application", tone: "muted", description: "Where a researcher actually searches across every source at once, with each result traceable back to its authoritative original." }],
          },
        ],
        mermaid: `flowchart TD
    A[Source Websites<br/>Income Tax · FEMA · SEBI · Customs · Excise] --> B{Crawl strategy}
    B -->|Static HTML| C[Requests + BeautifulSoup]
    B -->|JS-rendered| D[Selenium]
    B -->|Structured crawl| E[Scrapy]
    C --> F[Fetch Layer<br/>retry · backoff · viewer handling]
    D --> F
    E --> F
    F --> G[Extraction<br/>PyMuPDF → OCR fallback]
    G --> H[Normalisation<br/>fields · dates · types · dedup keys]
    H --> I[(PostgreSQL<br/>system of record)]
    I --> J[(OpenSearch<br/>search index)]
    J --> K[Search Application]`,
      },
    ],

    challenges: [
      {
        title: "JavaScript-rendered listings",
        problem:
          "Several sources build their document listings client-side. The HTML returned by a plain HTTP request contains the page shell and no documents at all, so a requests-based crawler reports success and collects nothing.",
        approach:
          "Those sources were routed to a Selenium strategy that drives a real browser and waits on the specific elements that indicate the listing has rendered, rather than waiting a fixed number of seconds. Selenium is slower and heavier, so it is used only where it is actually required. The strategy is a per-source setting, not a global default.",
        tech: ["Selenium", "Explicit waits"],
      },
      {
        title: "Pagination past page 1,000",
        problem:
          "Some listings paginate far deeper than expected — ranges extending beyond page 1,000. Naive crawlers either stop at an assumed limit and silently miss data, or walk every page on every run and waste hours re-reading pages that have not changed.",
        approach:
          "Pagination is walked until a termination condition is met, an empty result set or a page yielding no new document URLs, rather than a hardcoded page cap. Combined with incremental crawling, ordered listings can stop early once a run reaches documents that are already stored.",
        tech: ["Pagination handling", "Early termination"],
      },
      {
        title: "PDF viewers with no direct link",
        problem:
          "Some sources present documents inside an embedded viewer. The anchor a user clicks does not point at a PDF; the real file URL is constructed by scripts, or the document is streamed through an intermediate endpoint.",
        approach:
          "For these sources the crawler inspects the requests the page actually makes to obtain the document, and resolves the underlying file URL from that rather than from the anchor markup. Where the file could only be obtained through the browser session, retrieval happened in that session.",
        tech: ["Selenium", "Network inspection"],
      },
      {
        title: "Scanned, image-only documents",
        problem:
          "Text extraction returns empty or near-empty output for scanned PDFs. Without a check, these become indexed records with no searchable content — present in the database, invisible in search.",
        approach:
          "Extraction quality is evaluated before a record is accepted. When the text layer is insufficient, pages are rasterised and passed through OCR. See the dedicated PDF & Document Extraction Pipeline case study for the full fallback design.",
        tech: ["PyMuPDF", "pdf2image", "Tesseract OCR"],
      },
      {
        title: "Broken pages, timeouts and protection layers",
        problem:
          "Government sites go down, respond slowly under load, return partial pages, or sit behind protection layers that reject automated traffic. A long crawl will encounter all of these, and a single unhandled failure should not end the run.",
        approach:
          "Requests carry timeouts and bounded retries with backoff. Failures are recorded per-URL with their reason rather than aborting the batch, so a run completes and produces a concrete list of what to retry. Crawls were paced to be considerate of the source rather than maximising throughput.",
        tech: ["Retry + backoff", "Per-URL failure log"],
      },
      {
        title: "Inconsistent document taxonomy",
        problem:
          "One source's 'Notification' is another's 'Order'. Dates appear in several formats. Identifiers follow different conventions per source and sometimes per document type.",
        approach:
          "Normalisation happens in a dedicated stage after extraction. Each source has a mapping into a shared internal taxonomy, dates are parsed into a single format, and identifiers are stored alongside the raw source values so nothing is lost in translation.",
        tech: ["Pandas", "PostgreSQL"],
      },
    ],

    implementation: {
      heading: "Implementation",
      body: [
        "Crawlers are organised per source, each implementing the same interface, discover, fetch, parse, so the orchestration layer treats them uniformly. What differs between them is entirely inside the implementation: which strategy retrieves the page, which selectors find the documents, how that source paginates.",
        "The three strategies serve distinct cases. Requests with BeautifulSoup parsing is the default: fast, cheap, easy to parallelise, and sufficient for the majority of listings. Selenium handles sources whose content only exists after scripts run. Scrapy was used where a source warranted structured multi-page crawling with its built-in scheduling and throughput handling.",
        "Runs execute in Docker on Linux, which keeps the browser drivers, OCR binaries and Python dependencies pinned together, a meaningful benefit when the pipeline depends on system-level tools like Tesseract that are painful to keep consistent across machines.",
      ],
      bullets: [
        "One crawler module per source, behind a shared interface",
        "Crawl strategy selected per source, not globally",
        "Failures recorded per URL with a reason, enabling targeted retries",
        "Docker images pin Python packages alongside system binaries (browser drivers, Tesseract)",
      ],
    },

    dataFlow: {
      heading: "Data Flow",
      body: [
        "A document moves through the system in one direction, and every stage leaves a durable trace. Discovery writes candidate URLs with their metadata. The fetch stage records whether retrieval succeeded. Extraction records which method produced the text and whether the OCR fallback was used. Normalisation produces the final structured record, which is written to PostgreSQL and then indexed into OpenSearch.",
        "Keeping these stages separate means a failure has a blast radius of one stage. If OCR fails on a batch of scanned files, the crawl results are still stored and the extraction can be re-run against them without touching the source site again, which matters both for speed and for being a considerate client of a government server.",
      ],
    },

    scale: {
      metrics: [
        {
          value: "20,000+",
          label: "Circular & notification records",
          qualifier: "crawled across the platform's tax and legal source datasets",
        },
        {
          value: "1,000+",
          label: "Pagination depth handled",
          qualifier: "pages, on the deepest listings encountered",
        },
        {
          value: "Multiple",
          label: "Government / regulatory sources",
          qualifier: "Income Tax, FEMA, SEBI, Customs, Excise and others",
        },
      ],
      note: "These figures describe this crawling platform specifically. They are not career-wide totals.",
    },

    reliability: {
      heading: "Reliability",
      body: [
        "The design assumption is that every external call can fail, and that the expensive failure is the silent one. A crawler that crashes gets noticed within a day; a crawler that runs cleanly and quietly stores empty text is discovered weeks later, after the search index has been serving incomplete results.",
        "So checks are explicit. Extraction output is evaluated before a record is accepted rather than assumed valid. Listing pages that parse to zero documents are treated as a signal worth investigating, since that usually means the source changed its markup, not that it published nothing. Failed URLs accumulate in a retryable list rather than disappearing into a log.",
      ],
      bullets: [
        "Timeouts and bounded retries with backoff on every network call",
        "Extraction quality gate before a record is accepted",
        "Zero-result listing pages flagged as suspicious rather than treated as empty",
        "Per-URL failure records that make re-runs targeted instead of total",
      ],
    },

    results: [
      "A cross-source collection of tax and legal documents in a single normalised schema, searchable from one interface instead of many websites.",
      "Crawlers covering multiple government and regulatory sources, each handling its own markup, pagination and document delivery method.",
      "Document text available for search regardless of whether the source published clean HTML, a text-layer PDF or a scan.",
      "Re-runnable stages that made recovery from source outages and parser breakages routine rather than disruptive.",
    ],

    learned: [
      "Choose the crawl strategy per source. Defaulting everything to a browser is the expensive mistake; defaulting everything to plain HTTP is the silent one.",
      "A crawler that returns zero results is more dangerous than one that raises an exception. Assert on expected shape, not just on the absence of errors.",
      "Persist between stages. Re-fetching a government website because your parser had a bug is slow, rude, and entirely avoidable.",
      "Normalisation deserves to be its own stage. Mixing it into parsers spreads source-specific assumptions across the codebase where you cannot find them later.",
      "Pin system binaries with the application. OCR and browser drivers are where 'works on my machine' actually happens.",
    ],

    relatedArticles: [
      "building-reliable-scrapers-for-dynamic-websites",
      "designing-an-incremental-web-crawling-pipeline",
      "selenium-vs-requests-vs-beautifulsoup",
      "processing-large-legal-document-collections",
    ],
  },

  // ---------------------------------------------------------------------
  {
    slug: "incremental-crawling-pipeline",
    name: "Incremental Crawling Pipeline",
    tagline:
      "Re-crawl only what changed — deduplication, crawl state and failure recovery.",
    summary:
      "An incremental ingestion design that identifies genuinely new documents instead of re-processing everything on every run. Uses URL-based deduplication, release-date filtering, database existence checks and persisted crawl state, with targeted retries for failed pages.",
    primaryLanguage: "Python",
    tech: ["Python", "PostgreSQL", "Prefect", "Requests", "Selenium", "OpenSearch"],
    type: "Data Pipeline",
    complexity: "Advanced",
    status: "Production (prior role)",
    scaleIndicator: "Daily runs across multiple sources",
    period: "2025 — 2026",
    organisation: "Asksolique.ai",
    featured: true,
    repoUrl: null,
    repoNote:
      "Built under employment; source is not publicly available. The design is described in full above.",

    problem: {
      heading: "Problem",
      body: [
        "The first version of any crawler does a full crawl: walk every listing page, fetch every document, extract everything, store it all. That is correct, and it is fine exactly once.",
        "Run it daily and the arithmetic turns hostile. A source holding several thousand circulars might publish two new ones this week. A full crawl re-reads every one of them to find those two — re-downloading documents already stored, re-running OCR on scans already processed, and hammering a government server for content that has not changed. Runtime grows with the size of the archive rather than the size of the update, so the pipeline gets slower every day it succeeds.",
        "It is also risky. Every unnecessary re-fetch is another chance to hit a timeout, trip a protection layer, or overwrite a good record with a bad parse.",
      ],
      bullets: [
        "Cost scales with total archive size, not with what actually changed",
        "Re-processing repeats the most expensive stages, download and OCR, for no benefit",
        "Unnecessary load on source infrastructure that we do not own",
        "More external calls means more opportunities to fail",
      ],
    },

    systemOverview: {
      heading: "System Overview",
      body: [
        "Incremental crawling answers one question per candidate document: have we already got this? Everything else follows from how cheaply and how reliably that question can be answered.",
        "The pipeline answers it in layers, cheapest first. An in-run seen-set catches duplicates within a single crawl. A database existence check on the document URL catches anything stored in a previous run. Release-date filtering lets an ordered listing stop early instead of walking to the end. Only documents that survive all three get fetched.",
      ],
      bullets: [
        "In-memory seen-set: duplicates within the current run",
        "URL uniqueness in PostgreSQL: duplicates across runs, enforced by the database",
        "Release-date threshold: early termination on date-ordered listings",
        "Persisted crawl state: where the last run got to, and what it failed on",
      ],
    },

    diagrams: [
      {
        title: "Incremental decision path",
        caption:
          "Cheap checks run first. A document is only fetched once it has survived every one of them.",
        stages: [
          { nodes: [{ id: "listing", label: "Listing Page", detail: "Paginated document index", description: "A paginated index of documents. Some of these run past page 1,000, so walking all of them on every run is exactly the cost incremental crawling exists to avoid." }] },
          {
            edgeLabel: "candidate URL + metadata",
            nodes: [{ id: "seen", label: "Seen in this run?", detail: "In-memory set", tone: "accent", description: "The cheapest check: an in-memory set catching duplicates inside the current run, such as a document appearing on two listing pages." }],
          },
          {
            edgeLabel: "no",
            nodes: [{ id: "db", label: "Exists in PostgreSQL?", detail: "Unique index on source URL", tone: "accent", description: "One indexed lookup on the normalised URL. It runs against every candidate on every page, so it has to stay an index hit rather than anything cleverer." }],
          },
          {
            edgeLabel: "no",
            nodes: [{ id: "date", label: "Newer than watermark?", detail: "Release-date filter", tone: "accent", description: "A release-date watermark letting an ordered listing stop early. Termination requires a run of consecutive known documents, not a single one, to tolerate ordering irregularities." }],
          },
          {
            edgeLabel: "yes — genuinely new",
            nodes: [{ id: "fetch", label: "Fetch + Extract", detail: "The expensive path" }],
          },
          {
            edgeLabel: "on success / on failure",
            nodes: [
              { id: "store", label: "Store + Index", description: "Written to PostgreSQL, then indexed into OpenSearch under a deterministic ID so re-indexing overwrites rather than duplicates." },
              { id: "retry", label: "Failure Queue", detail: "Retried next run", tone: "muted", description: "Failures are persisted per document with the stage and reason. The next run drains this queue first, so transient problems clear themselves without anyone intervening." },
            ],
          },
        ],
        mermaid: `flowchart TD
    A[Listing Page] --> B{Seen in this run?}
    B -->|yes| Z[Skip]
    B -->|no| C{Exists in PostgreSQL?}
    C -->|yes| Z
    C -->|no| D{Newer than watermark?}
    D -->|no| Z
    D -->|yes| E[Fetch + Extract]
    E -->|success| F[(Store + Index)]
    E -->|failure| G[Failure Queue<br/>retried next run]
    G -.-> E`,
      },
    ],

    challenges: [
      {
        title: "What counts as identity?",
        problem:
          "Deduplicating on the document URL is simple and mostly right — until a source appends session parameters, serves the same document under two paths, or changes its URL scheme, at which point identical documents look distinct and get stored twice.",
        approach:
          "URLs are normalised before comparison — consistent casing on the host, tracking and session parameters stripped, trailing-slash differences resolved. The normalised URL carries a unique constraint in PostgreSQL, so deduplication is enforced by the database rather than trusted to application logic that might be bypassed by a new code path.",
        tech: ["PostgreSQL", "URL normalisation"],
      },
      {
        title: "Knowing when to stop paginating",
        problem:
          "On a listing ordered newest-first, an incremental run should stop as soon as it reaches documents it already has. But some sources are not strictly ordered, and some publish backdated documents, so stopping at the first known document silently misses them.",
        approach:
          "Early termination requires a run of consecutive already-seen documents rather than a single one, which tolerates minor ordering irregularities. On sources known to publish backdated content, early termination is disabled and a periodic deeper sweep runs instead. This is an explicit trade-off between run cost and completeness, decided per source rather than globally.",
        tech: ["Pagination", "Watermarking"],
      },
      {
        title: "Failure recovery without full re-runs",
        problem:
          "A document can fail at fetch, at extraction, or at index time, and each needs a different response. Re-running the whole crawl to retry a handful of failures is exactly the waste incremental crawling was meant to eliminate.",
        approach:
          "Failures are persisted per document with the stage and reason. The next run processes that queue before crawling new content, so transient problems, a timeout, a slow response, a temporary outage, clear themselves without intervention. Repeated failures on the same document stop being retried indefinitely and get surfaced for a human to look at, because a document that has failed the same way ten times has a real problem.",
        tech: ["PostgreSQL", "Prefect"],
      },
      {
        title: "Detecting updates to existing documents",
        problem:
          "Deduplication assumes a document is immutable once stored. Sources sometimes replace a file at the same URL — a corrected circular, a re-issued notification, and a pure URL check would skip it forever.",
        approach:
          "Where a source exposes a last-modified signal or a revision marker, it is stored with the record and compared on subsequent runs, so a changed document is re-fetched rather than skipped. Where a source exposes nothing usable, that limitation is recorded rather than papered over — periodic re-checks cover the gap at a cost that is chosen deliberately.",
        tech: ["Change detection"],
      },
    ],

    implementation: {
      heading: "Implementation",
      body: [
        "The existence check is a single indexed lookup against PostgreSQL on the normalised URL. Keeping it cheap is the entire point — it runs against every candidate on every page of every run, so it has to be an index hit rather than anything cleverer.",
        "Crawl state is stored per source: the last successful run, the watermark date reached, and the outstanding failure queue. Storing it in the database rather than in memory means a run that is interrupted halfway resumes from where it stopped instead of starting over.",
        "Prefect schedules the runs and provides retry behaviour and run history at the orchestration level, which separates two kinds of retry that are easy to conflate: retrying a whole pipeline run, and retrying an individual document that failed inside a run. Both are needed, and they are not the same mechanism.",
      ],
      bullets: [
        "Unique index on the normalised source URL — dedup enforced by the database",
        "Per-source crawl state: last run, watermark, failure queue",
        "Document-level retries inside a run; run-level retries in Prefect",
        "Retry ceiling per document, after which it is surfaced rather than looped on",
      ],
    },

    dataFlow: {
      heading: "Data Flow",
      body: [
        "Each run begins by loading the source's crawl state and draining its failure queue. It then walks listing pages, applying the three dedup checks to each candidate. Documents that pass are fetched, extracted, normalised, written to PostgreSQL and indexed into OpenSearch. Documents that fail land back in the queue with their stage and reason. The run ends by writing the new watermark and run summary.",
      ],
    },

    scale: {
      metrics: [
        { value: "20,000+", label: "Circular & notification records", qualifier: "crawled incrementally across source datasets" },
        { value: "1,000+", label: "Pages of pagination", qualifier: "on the deepest listings, walked with early termination" },
        { value: "Daily", label: "Run cadence", qualifier: "scheduled through Prefect" },
      ],
      note: "Figures describe this pipeline's source datasets, not aggregate career totals.",
    },

    reliability: {
      heading: "Reliability",
      body: [
        "The trade-off at the centre of this design is between cost and completeness, and it is worth stating plainly rather than pretending it does not exist. Aggressive early termination makes runs fast and risks missing backdated documents. Conservative full sweeps guarantee completeness and cost hours of unnecessary work.",
        "The resolution was to make it a per-source decision informed by how each source actually behaves, and to schedule periodic deeper sweeps as a safety net for the sources where early termination is enabled. Fast runs handle the common case; the sweep catches what the fast path is known to be able to miss.",
      ],
      bullets: [
        "Consecutive-match threshold before early termination, not a single match",
        "Periodic deep sweeps as a completeness backstop",
        "Failure queue drained at the start of each run",
        "Retry ceilings so a permanently broken document does not consume every run",
      ],
    },

    results: [
      "Daily runs whose cost tracks the size of the update rather than the size of the archive.",
      "Deduplication enforced at the database level, so no application code path can bypass it.",
      "Transient failures, timeouts, slow responses, brief outages, recovering without manual intervention.",
      "Substantially reduced repeat load on source websites we do not own.",
    ],

    learned: [
      "Make deduplication a database constraint. Application-level checks are correct until someone adds a second write path.",
      "Normalise URLs before comparing them, or the same document arrives twice wearing different query strings.",
      "'Stop at the first document I recognise' is too aggressive for real sources. Require a run of matches.",
      "Separate document-level retries from run-level retries. Conflating them means one bad PDF can fail an entire scheduled run.",
      "Cap retries. A document that has failed identically ten times is a bug report, not a transient error.",
    ],

    relatedArticles: [
      "designing-an-incremental-web-crawling-pipeline",
      "deduplication-strategies-for-web-crawled-data",
      "designing-failure-tolerant-crawling-pipelines",
    ],
  },

  // ---------------------------------------------------------------------
  {
    slug: "pdf-document-extraction-pipeline",
    name: "PDF & Document Extraction Pipeline",
    tagline:
      "Text extraction with an OCR fallback path for scanned and image-based documents.",
    summary:
      "A document-processing pipeline that extracts text from PDFs, detects when the extracted text is insufficient, and falls back to rasterising pages and running OCR. Handles the reality that a meaningful share of official documents are scans of paper.",
    primaryLanguage: "Python",
    tech: [
      "Python",
      "PyMuPDF",
      "PyMuPDF4LLM",
      "pdf2image",
      "Tesseract OCR",
      "pytesseract",
      "Docling",
      "Docker",
    ],
    type: "Document Processing",
    complexity: "Advanced",
    status: "Production (prior role)",
    scaleIndicator: "Multiple extraction strategies with quality gating",
    period: "2025 — 2026",
    organisation: "Asksolique.ai",
    featured: true,
    repoUrl: null,
    repoNote: "Built under employment; source is not publicly available.",

    problem: {
      heading: "Problem",
      body: [
        "A PDF is not a document format so much as a description of how to draw a page. Two files that look identical on screen can be structurally opposite: one carries a real text layer that can be read programmatically, the other is a photograph of a printed page wrapped in PDF packaging. Official and government archives contain plenty of both, because older documents were digitised by scanning them.",
        "Standard extraction handles the first case well and fails silently on the second. It does not raise an error: there is genuinely no text to find, so it returns an empty string. Without an explicit check, that empty string flows through the pipeline and becomes an indexed record with no searchable content: present in the database, invisible in search, and undetectable without going back and looking.",
        "The pipeline needed to tell these cases apart automatically and take a different path for each.",
      ],
      bullets: [
        "Scanned PDFs contain images, not text — extraction returns nothing",
        "The failure is silent, so nothing surfaces it without an explicit gate",
        "OCR is far more expensive than text extraction and cannot be the default",
        "Extraction quality varies with layout: tables, columns and footnotes all degrade it",
      ],
    },

    systemOverview: {
      heading: "System Overview",
      body: [
        "The pipeline tries the cheap, accurate path first and escalates only when it has to. Direct text extraction with PyMuPDF handles documents with a usable text layer at a fraction of the cost of OCR and with better fidelity — OCR introduces character errors that direct extraction simply does not have.",
        "The decision point between the two is a quality gate. If the extracted text falls short of what the document's structure suggests it should contain, the document is escalated: its pages are rasterised to images and passed through Tesseract. Escalation is per document, so a collection of a thousand text-layer PDFs and forty scans costs OCR time for forty documents, not a thousand.",
      ],
      bullets: [
        "PyMuPDF / PyMuPDF4LLM for direct text extraction, the default path",
        "A quality gate that decides whether that output is sufficient",
        "pdf2image + Tesseract via pytesseract as the fallback path",
        "Docling for documents needing richer structural conversion",
        "Cleaning and normalisation before anything is stored",
      ],
    },

    diagrams: [
      {
        title: "Extraction with OCR fallback",
        caption:
          "The quality gate is what makes the fallback possible, and what prevents empty documents reaching the index.",
        stages: [
          { nodes: [{ id: "pdf", label: "PDF Document", description: "A PDF describes how to draw a page — whether that includes extractable text is an implementation detail of whatever produced the file." }] },
          {
            edgeLabel: "attempt direct extraction",
            nodes: [{ id: "mupdf", label: "PyMuPDF / PyMuPDF4LLM", detail: "Text layer extraction", tone: "accent", description: "The cheap, accurate path. Far faster than OCR and without the character errors OCR introduces, but it returns nothing at all for a scanned document." }],
          },
          {
            edgeLabel: "extracted text",
            nodes: [{ id: "gate", label: "Quality Gate", detail: "Is this text sufficient?", tone: "accent", description: "The decision that makes the whole design work. It compares extracted text against what the page's own structure implies, judged per page so mixed documents are caught too." }],
          },
          {
            edgeLabel: "insufficient → escalate",
            nodes: [
              { id: "raster", label: "pdf2image", detail: "Rasterise pages", description: "Renders pages to images. Resolution is chosen deliberately, since input image quality dominates OCR accuracy, and pages stream so peak memory tracks page size not document length." },
              { id: "ocr", label: "Tesseract OCR", detail: "via pytesseract", description: "The fallback path. Slower and lossier than direct extraction, which is precisely why it only runs on documents that failed the gate." },
            ],
          },
          {
            edgeLabel: "text from either path",
            nodes: [{ id: "clean", label: "Clean + Normalise", detail: "Whitespace · hyphenation · encoding", description: "Handles the artefacts OCR reliably produces: hyphenation broken across line breaks, spurious whitespace, mangled column ordering." }],
          },
          {
            edgeLabel: "structured content",
            nodes: [
              { id: "pg", label: "PostgreSQL" },
              { id: "os", label: "OpenSearch" },
            ],
          },
        ],
        mermaid: `flowchart TD
    A[PDF Document] --> B[PyMuPDF / PyMuPDF4LLM<br/>text layer extraction]
    B --> C{Quality gate:<br/>is the text sufficient?}
    C -->|yes| G[Clean + Normalise]
    C -->|no| D[pdf2image<br/>rasterise pages]
    D --> E[Tesseract OCR<br/>via pytesseract]
    E --> G
    G --> H[(PostgreSQL)]
    H --> I[(OpenSearch)]`,
      },
    ],

    challenges: [
      {
        title: "Deciding when extraction is 'insufficient'",
        problem:
          "The gate needs to catch scans without misfiring on documents that are legitimately sparse, a one-line notification, a form that is mostly blank fields. A fixed character-count threshold gets both wrong: too low and scans slip through, too high and short real documents get sent for pointless OCR.",
        approach:
          "The check compares extracted text against what the document's own structure implies. A page carrying full-page images and yielding almost no characters is a scan. A short page with little imagery and little text is simply short. Judging per page rather than per document also catches mixed files, where a scanned annexure is appended to a digitally generated document.",
        tech: ["PyMuPDF"],
      },
      {
        title: "OCR accuracy on official documents",
        problem:
          "OCR output is never as clean as a real text layer. Legal and tax documents are dense with section numbers, statutory references and tabular figures, exactly the content where a misread character changes meaning, and exactly the content people search for.",
        approach:
          "Rasterisation resolution was chosen to give OCR a fair chance rather than accepting the default, since input image quality dominates OCR quality. Output passes through a cleaning stage for the artefacts OCR reliably produces: broken hyphenation across line breaks, spurious whitespace, mangled column ordering. Records also retain which extraction method produced them, so OCR-derived text is identifiable downstream instead of being indistinguishable from direct extraction.",
        tech: ["Tesseract OCR", "pytesseract", "pdf2image"],
      },
      {
        title: "Processing time and memory",
        problem:
          "Rasterising a long document produces large images, and holding a full document's worth of them in memory at once is how a pipeline gets killed by the OOM reaper on a modest VPS — particularly when a crawl is running concurrently on the same box.",
        approach:
          "Pages are processed in a bounded stream rather than materialised all at once, so peak memory tracks page size rather than document length. Because OCR only runs on documents that failed the gate, the aggregate cost stays proportional to the number of scans, not the size of the collection.",
        tech: ["pdf2image", "Streaming"],
      },
      {
        title: "Layout-heavy documents",
        problem:
          "Multi-column layouts, tables and footnotes extract in the wrong reading order. Text technically comes out; it just comes out interleaved in a way that makes it poor input for search and worse input for an LLM.",
        approach:
          "PyMuPDF4LLM was used where output needed to preserve structure in a form suited to downstream language-model consumption, and Docling for documents requiring richer structural conversion. Not every document needs this treatment: it is applied where layout genuinely carries meaning rather than uniformly.",
        tech: ["PyMuPDF4LLM", "Docling"],
      },
    ],

    implementation: {
      heading: "Implementation",
      body: [
        "Each extraction strategy sits behind a common interface returning both the text and metadata about how it was produced — method used, whether the fallback fired, per-page outcomes. That metadata is genuinely useful later: when search results look wrong, knowing whether a document came from OCR or direct extraction is usually the first thing worth checking.",
        "The whole pipeline runs in Docker. This matters more here than elsewhere in the stack because OCR depends on system binaries — Tesseract and its language data, plus the rendering libraries pdf2image relies on. Pinning those alongside the Python dependencies is what stops extraction quality from silently differing between a developer machine and production.",
      ],
      bullets: [
        "Common interface across extraction strategies",
        "Per-document record of method used and whether fallback fired",
        "Bounded-memory page streaming during rasterisation",
        "System binaries pinned with application dependencies in the image",
      ],
    },

    scale: {
      metrics: [
        { value: "3", label: "Extraction paths", qualifier: "direct, OCR fallback, structural conversion" },
        { value: "Per-page", label: "Quality gating", qualifier: "catches mixed text/scanned documents" },
        { value: "Multiple", label: "Document types processed", qualifier: "Acts, Rules, Circulars, Notifications, Forms, Orders" },
      ],
      note: "Throughput and accuracy figures are deliberately not published here — they were not measured under conditions rigorous enough to quote.",
    },

    reliability: {
      heading: "Reliability",
      body: [
        "Every document leaves the pipeline in one of three states: extracted successfully, extracted via OCR, or failed with a recorded reason. There is no fourth state where something quietly produced nothing and moved on — that was the specific failure this pipeline was built to eliminate.",
        "Documents that fail both paths are recorded rather than dropped. A corrupt file, a password-protected PDF or a truncated download is a fact about the source worth keeping, and it belongs in a queue someone can look at rather than in a log line nobody reads.",
      ],
      bullets: [
        "Three explicit terminal states, none of them silent",
        "Extraction method retained on every record",
        "Failed documents queued with a reason rather than discarded",
        "Bounded memory so one large document cannot take down a shared host",
      ],
    },

    results: [
      "Scanned and image-based documents made searchable rather than stored as empty records.",
      "OCR cost kept proportional to the number of documents that actually need it.",
      "Extraction provenance available on every record for downstream debugging.",
      "Reproducible extraction behaviour across environments through pinned system binaries.",
    ],

    learned: [
      "The dangerous PDF failure is the quiet one. An exception gets fixed; an empty string gets indexed.",
      "Escalate, do not default. OCR everything and you burn hours; OCR nothing and you lose whole document classes.",
      "Judge extraction quality per page. Mixed documents, digital text with a scanned annexure, are common and a document-level check misses them.",
      "Record how each document was extracted. It is the first question worth asking when search results look wrong.",
      "Stream pages during rasterisation. Peak memory should follow page size, not document length.",
    ],

    relatedArticles: [
      "handling-pdfs-in-data-engineering-pipelines",
      "ocr-fallback-architecture-for-scanned-documents",
      "processing-large-legal-document-collections",
    ],
  },

  // ---------------------------------------------------------------------
  {
    slug: "tax-browser-data-platform",
    name: "Tax Browser Data Platform",
    tagline:
      "Ingestion-to-search ecosystem turning scattered tax and legal sources into one research environment.",
    summary:
      "The platform layer that ties crawling, extraction, storage and search into a single research environment across Income Tax, FEMA, SEBI, Customs, Excise, DTAA and related domains. Describes how the components fit together rather than any single component.",
    primaryLanguage: "Python",
    tech: [
      "Python",
      "FastAPI",
      "Prefect",
      "PostgreSQL",
      "OpenSearch",
      "Selenium",
      "BeautifulSoup",
      "Docker",
      "Linux",
      "Nginx",
    ],
    type: "Backend / API",
    complexity: "Advanced",
    status: "Production (prior role)",
    scaleIndicator: "Multiple tax & legal domains unified",
    period: "2025 — 2026",
    organisation: "Asksolique.ai",
    featured: true,
    repoUrl: null,
    repoNote: "Built under employment; source is not publicly available.",

    problem: {
      heading: "Problem",
      body: [
        "The individual pieces, a crawler, an extractor, a database, a search index, are each tractable on their own. The platform problem is different: making them behave as one system, where a document published on a government website this morning becomes a searchable, correctly-attributed result this afternoon without anyone touching anything.",
        "Domains do not align neatly either. Income Tax, FEMA, SEBI, Customs, Excise and DTAA each have their own document types, their own issuing bodies and their own conventions. A researcher wants to search across all of them at once and still know exactly which authority issued what, and when.",
      ],
      bullets: [
        "Many sources, one expected search experience",
        "Domain-specific taxonomies that must coexist in a shared schema",
        "Provenance must survive normalisation, every result traceable to its source",
        "The whole path from publication to searchable must run unattended",
      ],
    },

    systemOverview: {
      heading: "System Overview",
      body: [
        "The platform is a linear ingestion path with two storage systems at the end serving different jobs. PostgreSQL is the system of record — authoritative, constrained, the thing you rebuild from. OpenSearch is a derived index — optimised for retrieval and, importantly, disposable: it can be rebuilt from Postgres, which makes mapping changes and reindexing a routine operation rather than a risk.",
        "Orchestration sits above all of it. Prefect schedules the pipelines, retries them, and provides run history, so 'did the SEBI crawl run last night, and what happened' is a question with an answer.",
      ],
      bullets: [
        "Crawlers per source, strategy chosen per source",
        "Shared extraction and normalisation stages across every source",
        "PostgreSQL as the authoritative store; OpenSearch as a rebuildable index",
        "FastAPI serving the search and retrieval layer behind Nginx",
        "Prefect scheduling, retrying and recording every run",
      ],
    },

    diagrams: [
      {
        title: "Platform architecture",
        caption:
          "Postgres is authoritative; OpenSearch is derived. That separation is what makes reindexing safe.",
        stages: [
          {
            nodes: [
              { id: "src", label: "Source Websites", detail: "Income Tax · FEMA · SEBI · Customs · Excise · DTAA" },
            ],
          },
          { edgeLabel: "scheduled by Prefect", nodes: [{ id: "crawl", label: "Crawler Layer", detail: "Requests · Selenium · Scrapy", tone: "accent", description: "One crawler per source behind a shared interface, with the fetch strategy chosen per source rather than globally." }] },
          { edgeLabel: "raw documents", nodes: [{ id: "extract", label: "Document Extraction", detail: "PyMuPDF · OCR fallback", tone: "accent" }] },
          { edgeLabel: "raw text", nodes: [{ id: "norm", label: "Normalisation", detail: "Shared taxonomy · dates · provenance", tone: "accent" }] },
          { edgeLabel: "structured records", nodes: [{ id: "pg", label: "PostgreSQL", detail: "System of record" }] },
          { edgeLabel: "index / reindex", nodes: [{ id: "os", label: "OpenSearch", detail: "Derived, rebuildable index" }] },
          { edgeLabel: "queries", nodes: [{ id: "api", label: "FastAPI + Nginx", detail: "Search & retrieval API", description: "The serving layer. FastAPI behind Nginx, returning results with provenance attached so every answer points back at an authoritative original." }] },
          { edgeLabel: "results", nodes: [{ id: "app", label: "Research Application", tone: "muted" }] },
        ],
        mermaid: `flowchart TD
    A[Source Websites<br/>Income Tax · FEMA · SEBI · Customs · Excise · DTAA] --> B[Crawler Layer<br/>Requests · Selenium · Scrapy]
    B --> C[Document Extraction<br/>PyMuPDF · OCR fallback]
    C --> D[Normalisation<br/>shared taxonomy · dates · provenance]
    D --> E[(PostgreSQL<br/>system of record)]
    E --> F[(OpenSearch<br/>derived index)]
    F --> G[FastAPI + Nginx<br/>search & retrieval API]
    G --> H[Research Application]
    P[Prefect<br/>scheduling · retries · run history] -.orchestrates.-> B
    P -.orchestrates.-> C
    P -.orchestrates.-> D`,
      },
    ],

    challenges: [
      {
        title: "One schema across unlike domains",
        problem:
          "A SEBI circular, a Customs notification and a DTAA agreement share almost no structure. Forcing them into one rigid table loses domain meaning; giving each its own table makes cross-domain search a painful union query.",
        approach:
          "A shared core of fields that genuinely apply to every document, source, issuing authority, document type, reference identifier, dates, title, extracted text, resolved URL — with domain-specific attributes kept alongside rather than flattened away. Cross-domain search works on the shared core; domain detail stays available when it is needed.",
        tech: ["PostgreSQL"],
      },
      {
        title: "Keeping provenance intact",
        problem:
          "Normalisation makes documents comparable, and in doing so it can erase the source-specific detail a professional relies on. Someone reading a search result needs to know exactly which authority issued the document, under what reference, and where the original lives.",
        approach:
          "Original source values are retained alongside their normalised equivalents rather than replaced by them. Every record keeps its resolved source URL, so any result can be traced back to the authoritative original — non-negotiable for legal and tax content, where a paraphrase is not a citation.",
        tech: ["PostgreSQL", "OpenSearch"],
      },
      {
        title: "Reindexing without downtime",
        problem:
          "Search mappings change, a new field, a different analyser, an added vector. Reindexing 200,000+ documents while the application keeps serving queries cannot mean an empty index for the duration.",
        approach:
          "Because PostgreSQL is authoritative and OpenSearch is derived, the index can be rebuilt from source data rather than reconstructed by re-crawling. Building into a new index and switching the alias once it is ready means the application keeps serving the old index until the new one is complete.",
        tech: ["OpenSearch", "PostgreSQL"],
      },
      {
        title: "Unattended operation",
        problem:
          "A platform that needs someone to check on it every morning is not really automated. But a platform that runs silently is one where a broken crawler goes unnoticed for weeks.",
        approach:
          "Prefect provides scheduling, retries and run history, so every run has a recorded outcome. Combined with the per-URL failure records from the crawl layer, the daily question is not 'did anything break' but 'here is precisely what failed and why', which is a question that can be answered without re-running anything.",
        tech: ["Prefect"],
      },
    ],

    implementation: {
      heading: "Implementation",
      body: [
        "The ingestion path is deliberately linear, crawl, extract, normalise, store, index, with each stage persisting its output. That structure is what allows any stage to be re-run in isolation, which in turn is what makes the platform maintainable when a single source changes its markup.",
        "The serving layer is FastAPI behind Nginx, which handles reverse proxying and port routing across the services on each host. Deployment ran across 2–3 servers on Vultr VPS and AWS EC2, with S3 for object storage.",
      ],
      bullets: [
        "Linear, restartable ingestion stages",
        "Shared normalisation applied to every source",
        "FastAPI search API behind Nginx reverse proxy",
        "Deployed across Vultr VPS and AWS EC2, with S3 for object storage",
      ],
    },

    dataFlow: {
      heading: "Data Flow",
      body: [
        "Source websites are crawled on a schedule. Retrieved documents pass through extraction, which produces text via the direct path or the OCR fallback. Normalisation maps everything into the shared schema while retaining original source values. Records are written to PostgreSQL, then indexed into OpenSearch. The FastAPI layer queries OpenSearch and returns results with provenance attached, so every answer points back at an authoritative original.",
      ],
    },

    scale: {
      metrics: [
        { value: "200,000+", label: "Documents in OpenSearch", qualifier: "ingested via incremental workflows at Asksolique.ai" },
        { value: "20+", label: "Automated pipelines", qualifier: "orchestrated with Prefect" },
        { value: "50+", label: "API endpoints delivered", qualifier: "FastAPI, end-to-end including deployment" },
        { value: "2–3", label: "Production servers managed", qualifier: "Vultr VPS and AWS EC2 / S3" },
      ],
    },

    reliability: {
      heading: "Reliability",
      body: [
        "The architectural decision that bought the most reliability was making OpenSearch derived rather than authoritative. It means the index is never precious. It can be rebuilt, remapped, or thrown away and regenerated from PostgreSQL without touching a source website, which turns a category of frightening operations into routine ones.",
        "The second was persisting between stages. When a source changes its HTML and the parser breaks, the fix is a parser change and a re-run of one stage, not a re-crawl of an entire archive.",
      ],
      bullets: [
        "Rebuildable index — reindexing never requires re-crawling",
        "Alias switching so reindexes do not interrupt serving",
        "Stage isolation limits the blast radius of any single failure",
        "Prefect run history gives every scheduled run a recorded outcome",
      ],
    },

    results: [
      "A single searchable environment spanning Income Tax, FEMA, SEBI, Customs, Excise and DTAA content.",
      "200,000+ documents ingested into OpenSearch through incremental workflows.",
      "Every search result traceable back to its authoritative source document.",
      "Index rebuilds and mapping changes performed without re-crawling source websites.",
    ],

    learned: [
      "Decide early which store is authoritative. Once the search index is derived and rebuildable, a whole class of operations stops being frightening.",
      "Normalise for comparability, but never at the cost of provenance. For legal content, the citation is the product.",
      "A shared core schema with domain detail alongside it beats both a rigid universal table and a table per domain.",
      "Orchestration is not scheduling. The value of Prefect was run history and retry semantics, not the cron replacement.",
      "Owning deployment changes how you write pipelines — you stop treating memory and disk as somebody else's problem.",
    ],

    relatedArticles: [
      "postgresql-opensearch-for-searchable-document-platforms",
      "building-a-production-oriented-document-ingestion-pipeline",
      "designing-failure-tolerant-crawling-pipelines",
    ],
  },

  // ---------------------------------------------------------------------
  {
    slug: "opensearch-data-and-search-pipeline",
    name: "OpenSearch Data & Search Pipeline",
    tagline:
      "Structured storage in PostgreSQL, retrieval in OpenSearch, including hybrid keyword and vector search.",
    summary:
      "The storage and retrieval half of the platform: how normalised records move from PostgreSQL into OpenSearch, how the index is kept consistent with the source of truth, and how BM25 keyword scoring was combined with vector similarity to improve relevance.",
    primaryLanguage: "Python",
    tech: ["Python", "OpenSearch", "PostgreSQL", "FastAPI", "Ollama", "RAG"],
    type: "Search / Retrieval",
    complexity: "Advanced",
    status: "Production (prior role)",
    scaleIndicator: "200,000+ documents indexed",
    period: "2025 — 2026",
    organisation: "Asksolique.ai",
    featured: true,
    repoUrl: null,
    repoNote: "Built under employment; source is not publicly available.",

    problem: {
      heading: "Problem",
      body: [
        "Getting documents into a database is only half of a search platform. The other half is retrieval, and retrieval on legal and technical content has a specific difficulty: users search in two incompatible modes and expect both to work.",
        "Sometimes they know the exact term, a section number, a circular reference, a defined statutory phrase, and they want documents containing precisely that string. Keyword search is excellent here and vector search is unreliable, because semantic similarity will happily return a document that means something similar and lacks the exact reference they need.",
        "Other times they describe what they want in their own words, using none of the terminology the document uses. Keyword search returns nothing useful. Vector search handles this well.",
        "A system that only does one of these fails half its queries, and users cannot tell in advance which half they are in.",
      ],
      bullets: [
        "Exact-term queries need lexical matching",
        "Descriptive queries need semantic matching",
        "The index must stay consistent with PostgreSQL as records change",
        "Duplicate documents in an index are worse than in a database, the user sees them",
      ],
    },

    systemOverview: {
      heading: "System Overview",
      body: [
        "PostgreSQL holds normalised records. An indexing stage reads from it and writes into OpenSearch, which serves every query the application makes. Nothing writes to OpenSearch except this stage, a rule worth enforcing, because the moment two paths write to an index, reasoning about consistency stops being possible.",
        "On top of the index sits a retrieval layer offering keyword search, vector search, and a hybrid of the two, plus a RAG path that retrieves candidate passages and passes them to a locally hosted LLM through Ollama for document question-answering.",
      ],
      bullets: [
        "Single writer into OpenSearch, the indexing stage, nothing else",
        "Deterministic document IDs derived from the record identity",
        "BM25 keyword scoring for exact terminology",
        "Vector similarity for descriptive, paraphrased queries",
        "Hybrid retrieval combining both signals",
      ],
    },

    diagrams: [
      {
        title: "Storage, indexing and retrieval",
        caption:
          "One writer into the index; deterministic IDs make re-indexing idempotent.",
        stages: [
          { nodes: [{ id: "norm", label: "Normalised Records", detail: "Output of the ingestion pipeline" }] },
          { edgeLabel: "insert / upsert", nodes: [{ id: "pg", label: "PostgreSQL", detail: "System of record · unique constraints", tone: "accent" }] },
          { edgeLabel: "read for indexing", nodes: [{ id: "idx", label: "Indexing Stage", detail: "Deterministic IDs · bulk writes", tone: "accent", description: "The only process that writes to the index. Enforcing a single writer is what keeps OpenSearch genuinely derived, and therefore safe to rebuild." }] },
          {
            edgeLabel: "index documents",
            nodes: [
              { id: "bm25", label: "Keyword Index", detail: "BM25 scoring", description: "Lexical scoring. Excellent when someone searches an exact section number or statutory phrase, and unreliable when they paraphrase." },
              { id: "vec", label: "Vector Index", detail: "Embedding similarity", description: "Embedding similarity. Handles descriptive queries that use none of the document's terminology, and can drift from documents containing the precise term typed." },
            ],
          },
          { edgeLabel: "combined scoring", nodes: [{ id: "hybrid", label: "Hybrid Retrieval", detail: "BM25 + vector", tone: "accent", description: "Combining both scores so a document strong on either signal surfaces, and one strong on both ranks highest. The gain lands exactly where single-method retrieval was weak." }] },
          {
            edgeLabel: "top passages",
            nodes: [
              { id: "api", label: "Search API", detail: "FastAPI" },
              { id: "rag", label: "RAG + Ollama", detail: "Document Q&A", tone: "muted", description: "Retrieves candidate passages and passes them to an LLM served locally through Ollama, which keeps document content inside our own infrastructure." },
            ],
          },
        ],
        mermaid: `flowchart TD
    A[Normalised Records] --> B[(PostgreSQL<br/>system of record)]
    B --> C[Indexing Stage<br/>deterministic IDs · bulk writes]
    C --> D[(OpenSearch)]
    D --> E[Keyword Index<br/>BM25]
    D --> F[Vector Index<br/>embeddings]
    E --> G[Hybrid Retrieval<br/>BM25 + vector]
    F --> G
    G --> H[Search API<br/>FastAPI]
    G --> I[RAG pipeline<br/>Ollama LLM]`,
      },
    ],

    challenges: [
      {
        title: "Keeping the index consistent with the database",
        problem:
          "Two data stores drift. A record updated in PostgreSQL but not reindexed means search returns stale content, and the failure is invisible until someone notices a search result contradicting the document it links to.",
        approach:
          "Documents are indexed under deterministic IDs derived from their identity in PostgreSQL rather than randomly assigned ones. Re-indexing the same record overwrites its document instead of creating a second one, which makes the indexing stage idempotent — safe to re-run after a partial failure without producing duplicates.",
        tech: ["OpenSearch", "PostgreSQL"],
      },
      {
        title: "Duplicates surfacing to users",
        problem:
          "A duplicate row in a database is a data quality issue. The same duplicate in a search index is a visible product defect, the user sees the same circular twice and trusts the system less.",
        approach:
          "Deduplication is enforced upstream by the unique constraint on the normalised source URL in PostgreSQL, and reinforced downstream by deterministic document IDs. Two mechanisms, at different layers, so a gap in one does not surface to a user.",
        tech: ["PostgreSQL", "OpenSearch"],
      },
      {
        title: "Neither keyword nor vector search alone was sufficient",
        problem:
          "Keyword search missed paraphrased questions entirely. Vector search sometimes drifted away from documents containing the precise statutory term the user had typed — semantically close, practically wrong.",
        approach:
          "Hybrid retrieval combines BM25 keyword scoring with vector similarity so a document strong on either signal can surface, and one strong on both ranks highest. This improved relevance specifically on the queries where a single method was weak, which is where the complaints came from.",
        tech: ["OpenSearch", "BM25", "Vector search"],
      },
      {
        title: "Retrieval quality for RAG",
        problem:
          "An LLM answering from retrieved passages is bounded by what retrieval hands it. Retrieve the wrong passages and the model produces a fluent, confident, wrong answer, which is worse than no answer, because it is harder to detect.",
        approach:
          "Effort went into retrieval quality rather than prompt tuning, on the reasoning that better candidates matter more than better instructions. Vector search reached 85%+ accuracy on the internal evaluation set. Running the model locally through Ollama kept document content within our own infrastructure and made per-query cost predictable.",
        tech: ["Ollama", "RAG", "OpenSearch"],
      },
    ],

    implementation: {
      heading: "Implementation",
      body: [
        "Indexing runs in bulk batches rather than per document. Batch size is a real tuning decision: too small wastes round trips, too large risks request timeouts and memory pressure on a modest host. Partial batch failures are handled per document, since one malformed record should not reject the other several hundred alongside it.",
        "Index mappings are explicit. Letting OpenSearch infer types works right up until a field that is usually a date arrives as a string in one source and the mapping locks in the wrong type — after which the fix is a reindex. Because PostgreSQL is authoritative, that reindex is inconvenient rather than dangerous.",
      ],
      bullets: [
        "Bulk indexing with per-document failure handling inside a batch",
        "Explicit mappings rather than dynamic type inference",
        "Deterministic IDs making re-indexing idempotent",
        "Alias-based index switching for zero-interruption rebuilds",
      ],
    },

    scale: {
      metrics: [
        { value: "200,000+", label: "Documents indexed", qualifier: "in OpenSearch at Asksolique.ai" },
        { value: "85%+", label: "Vector search accuracy", qualifier: "measured on the internal evaluation set" },
        { value: "2", label: "Retrieval modes combined", qualifier: "BM25 keyword + vector similarity" },
      ],
      note: "Query latency and throughput benchmarks are not published here — they were not measured rigorously enough to quote.",
    },

    reliability: {
      heading: "Reliability",
      body: [
        "Idempotence is what makes this layer safe to operate. Because indexing the same record twice produces the same document rather than two, a failed run can simply be run again, no reconciliation step, no cleanup, no wondering whether a partial batch left duplicates behind.",
        "The single-writer rule supports the same goal. When exactly one process writes to the index and it derives everything from PostgreSQL, any inconsistency has one possible cause and one fix: reindex from source.",
      ],
      bullets: [
        "Idempotent indexing via deterministic document IDs",
        "One writer into the index, no exceptions",
        "Alias switching so rebuilds never leave an empty index serving",
        "Full rebuild always available from PostgreSQL without re-crawling",
      ],
    },

    results: [
      "200,000+ documents indexed and searchable in OpenSearch.",
      "Hybrid retrieval improving relevance on queries where keyword or vector search alone performed poorly.",
      "85%+ vector search accuracy on the internal evaluation set, supporting a RAG question-answering path.",
      "Reindexing and mapping changes performed as routine operations rather than risky ones.",
    ],

    learned: [
      "Deterministic document IDs are the cheapest reliability decision in the whole indexing layer. Idempotence follows from them for free.",
      "Enforce deduplication at more than one layer. Users see index duplicates; they never see database ones.",
      "Set explicit mappings from the start. Dynamic inference guesses wrong exactly once and then you are reindexing.",
      "For RAG, retrieval quality dominates prompt quality. Bad candidates produce confident, fluent, wrong answers.",
      "Keyword and vector search fail on opposite query types, which is precisely why combining them helps.",
    ],

    relatedArticles: [
      "postgresql-opensearch-for-searchable-document-platforms",
      "deduplication-strategies-for-web-crawled-data",
      "building-a-production-oriented-document-ingestion-pipeline",
    ],
  },

  // ---------------------------------------------------------------------
  {
    slug: "asksolique-ai-backend",
    name: "Asksolique.ai — AI Platform Backend",
    tagline:
      "FastAPI backend, Prefect pipelines and RAG retrieval for an AI-driven product.",
    summary:
      "End-to-end ownership of an AI product's backend: 50+ FastAPI endpoints for partner integrations, 20+ Prefect data pipelines feeding PostgreSQL and OpenSearch, a RAG pipeline over locally hosted LLMs, and the production infrastructure it all runs on.",
    primaryLanguage: "Python",
    tech: [
      "Python",
      "FastAPI",
      "Prefect",
      "PostgreSQL",
      "OpenSearch",
      "Ollama",
      "RAG",
      "Nginx",
      "AWS (EC2, S3)",
      "Vultr",
      "Selenium",
      "Pandas",
    ],
    type: "Backend / API",
    complexity: "Advanced",
    status: "Production (prior role)",
    scaleIndicator: "50+ endpoints · 20+ pipelines · 200,000+ documents",
    period: "June 2025 — July 2026",
    organisation: "Asksolique.ai",
    featured: true,
    repoUrl: null,
    repoNote: "Built under employment; source is not publicly available.",

    problem: {
      heading: "Problem",
      body: [
        "An AI product is only as good as the data reaching it. The backend had to do three things at once: expose a stable API surface to external partners, keep a large document corpus current through automated ingestion, and serve retrieval good enough that an LLM could answer questions from it accurately.",
        "These pull in different directions. Partner integrations want a stable, well-defined contract. Ingestion pipelines want to change constantly, because the sources they read from do. Retrieval quality depends on decisions made much earlier, in cleaning and normalisation, where their effect is not yet visible.",
      ],
    },

    systemOverview: {
      heading: "System Overview",
      body: [
        "The backend splits into three layers that share storage but not lifecycle. The API layer is FastAPI behind Nginx, serving partner integrations and the product's own search. The pipeline layer is 20+ Prefect flows performing scheduled ingestion from web sources and partner APIs. The retrieval layer sits over OpenSearch, offering keyword, vector and hybrid search plus a RAG path through Ollama.",
        "Sharing storage while separating lifecycle is deliberate: a pipeline can be rewritten and redeployed without touching the API contract partners depend on.",
      ],
      bullets: [
        "50+ FastAPI endpoints, owned from configuration through to production",
        "20+ Prefect pipelines combining Selenium scraping with Pandas cleaning",
        "PostgreSQL for structured records, OpenSearch for retrieval",
        "RAG over locally hosted LLMs via Ollama",
        "2–3 production servers on Vultr VPS and AWS EC2 with S3",
      ],
    },

    diagrams: [
      {
        title: "Backend architecture",
        caption: "Three layers sharing storage, deployed and evolved independently.",
        stages: [
          {
            nodes: [
              { id: "web", label: "Web Sources", detail: "Selenium scraping", description: "Scraped with Selenium where content only exists after scripts run, and with plain HTTP where it does not." },
              { id: "partner", label: "Partner APIs", detail: "Per-partner adapters", description: "Each partner returns its own field names and nesting. A thin adapter maps each into one internal shape before anything downstream sees it." },
            ],
          },
          { edgeLabel: "20+ scheduled flows", nodes: [{ id: "prefect", label: "Prefect Pipelines", detail: "Scrape · clean · ingest", tone: "accent", description: "Scheduling, retries and run history for every pipeline, so a failure is a recorded event with a reason, not something inferred later from missing data." }] },
          { edgeLabel: "cleaned records", nodes: [{ id: "pg", label: "PostgreSQL" }, { id: "os", label: "OpenSearch", detail: "200,000+ documents" }] },
          {
            edgeLabel: "queries",
            nodes: [
              { id: "api", label: "FastAPI", detail: "50+ endpoints", tone: "accent" },
              { id: "rag", label: "RAG Layer", detail: "Ollama · hybrid retrieval", tone: "accent" },
            ],
          },
          { edgeLabel: "reverse proxy", nodes: [{ id: "nginx", label: "Nginx", detail: "Routing · TLS termination", description: "Reverse proxy and per-service port routing across the production hosts. Configuring this myself meant debugging across the whole request path rather than handing problems over at a boundary." }] },
          { edgeLabel: "served from", nodes: [{ id: "infra", label: "Vultr VPS · AWS EC2 / S3", tone: "muted", description: "2–3 production servers across Vultr VPS and AWS EC2, with S3 for object storage. Owning the box changes how you write the pipeline that runs on it." }] },
        ],
        mermaid: `flowchart TD
    A[Web Sources<br/>Selenium] --> C[Prefect Pipelines<br/>20+ scheduled flows]
    B[Partner APIs<br/>per-partner adapters] --> C
    C --> D[(PostgreSQL)]
    C --> E[(OpenSearch<br/>200,000+ documents)]
    D --> F[FastAPI<br/>50+ endpoints]
    E --> F
    E --> G[RAG Layer<br/>Ollama · hybrid retrieval]
    F --> H[Nginx<br/>routing · TLS]
    G --> H
    H --> I[Vultr VPS · AWS EC2 / S3]`,
      },
    ],

    challenges: [
      {
        title: "Partner data arriving in incompatible shapes",
        problem:
          "Each external partner returned data in its own structure — different field names, different nesting, different conventions for dates and identifiers. Handling those differences inside the pipeline would have spread partner-specific assumptions throughout the codebase.",
        approach:
          "Each partner got a thin adapter that mapped its response into one internal shape before anything downstream saw it. Onboarding a new partner then means writing one adapter, not modifying the pipeline. Working with 1–2 partner teams directly to agree on those shapes made the adapters simpler than reverse-engineering would have.",
        tech: ["FastAPI", "Pandas"],
      },
      {
        title: "Owning the full delivery lifecycle",
        problem:
          "Writing an endpoint is a fraction of shipping one. It needs a route, a port, a reverse-proxy entry, a deployment, and confirmation that it behaves the same in production as locally, and with no separate infrastructure team, that was all mine.",
        approach:
          "I configured Nginx routing and port assignments per service and ran the release cycle across the production servers myself. The practical benefit was a much shorter feedback loop: when a partner reported a problem, I could follow it from their request through Nginx into the application without waiting on anyone.",
        tech: ["Nginx", "AWS EC2", "Vultr"],
      },
      {
        title: "Pipelines against sources that change without warning",
        problem:
          "Twenty-plus pipelines reading from external websites and APIs will break regularly, because the things they read from change and nobody tells you.",
        approach:
          "Prefect gave every pipeline retries and recorded run history, so failures were visible rather than discovered by their downstream effects. Scraping and cleaning were kept as separate stages, which meant a markup change required a fix in one place instead of a rewrite of the flow.",
        tech: ["Prefect", "Selenium", "Pandas"],
      },
      {
        title: "Making LLM answers trustworthy",
        problem:
          "A RAG system that retrieves poorly still answers — fluently and wrongly. That is worse than failing, because a confident wrong answer is harder to spot than an obvious error.",
        approach:
          "Investment went into retrieval quality and into cleaning the corpus before indexing, on the basis that no prompt recovers from bad candidate passages. Hybrid search improved candidate quality; vector search reached 85%+ accuracy on the internal evaluation set. Local inference through Ollama kept documents inside our infrastructure.",
        tech: ["Ollama", "OpenSearch", "RAG"],
      },
    ],

    implementation: {
      heading: "Implementation",
      body: [
        "FastAPI was a good fit for this shape of work — type hints producing request validation and generated API documentation meant partner teams had something concrete to integrate against without a separate document to maintain, which matters when the person maintaining that document is also the person writing the endpoints.",
        "Pipelines follow a consistent internal structure: acquire, clean, load. Selenium handles acquisition where scraping is needed, Pandas handles the cleaning stage, and loading writes to PostgreSQL and OpenSearch. Keeping every pipeline shaped the same way made them far easier to maintain than twenty-odd bespoke scripts would have been.",
      ],
      bullets: [
        "Type-hinted FastAPI endpoints producing validation and generated docs",
        "Consistent acquire / clean / load structure across all 20+ pipelines",
        "Per-partner adapters isolating external contracts",
        "Nginx reverse proxy with per-service port routing",
      ],
    },

    scale: {
      metrics: [
        { value: "50+", label: "FastAPI endpoints", qualifier: "delivered end-to-end" },
        { value: "20+", label: "Prefect pipelines", qualifier: "automated and scheduled" },
        { value: "200,000+", label: "Documents ingested", qualifier: "into OpenSearch" },
        { value: "2–3", label: "Production servers", qualifier: "Vultr VPS, AWS EC2 and S3" },
      ],
    },

    reliability: {
      heading: "Reliability",
      body: [
        "Reliability here came mostly from separation. Pipelines failing did not take the API down. A partner adapter breaking affected one source rather than the ingestion layer. The API and the pipelines shared a database and nothing else.",
        "Prefect's run history meant a failed pipeline was a recorded event with a reason attached, not something inferred later from missing data, which is the difference between fixing a problem and archaeology.",
      ],
      bullets: [
        "Pipeline failures isolated from API availability",
        "Per-partner adapters containing external contract changes",
        "Recorded run outcomes for every scheduled pipeline",
        "Incremental ingestion so re-runs are cheap and safe",
      ],
    },

    results: [
      "50+ FastAPI endpoints in production serving external partner integrations.",
      "20+ automated pipelines keeping the corpus current without manual intervention.",
      "200,000+ documents ingested into OpenSearch through incremental workflows.",
      "RAG-based document question-answering with 85%+ vector search accuracy on the internal evaluation set.",
      "Full deployment and release ownership across 2–3 production servers.",
    ],

    learned: [
      "Adapters at the boundary are worth writing on the first integration, not the third. Partner-specific logic leaks everywhere if you let it.",
      "Owning deployment makes you a better backend engineer. You debug across the whole path instead of handing problems over at a boundary.",
      "Keep acquisition and cleaning in separate stages. Sources change constantly; cleaning logic rarely needs to.",
      "For RAG, corpus quality beats prompt engineering. Clean data before clever instructions.",
      "Consistent structure across twenty-plus pipelines is worth more than each one being individually optimal.",
    ],

    relatedArticles: [
      "building-a-production-oriented-document-ingestion-pipeline",
      "postgresql-opensearch-for-searchable-document-platforms",
      "designing-failure-tolerant-crawling-pipelines",
    ],
  },

  // ---------------------------------------------------------------------
  {
    slug: "lms-leasing-management-system",
    name: "LMS — Leasing Management System",
    tagline: "Frontend for a B2B industrial machine leasing platform.",
    summary:
      "Built the frontend for five machine service categories, Buy, Sell, Finance, Tools and Services, on a B2B industrial leasing platform, with full REST API integration against a Django backend.",
    primaryLanguage: "JavaScript",
    tech: ["HTML", "CSS", "JavaScript", "Bootstrap", "jQuery", "Django REST"],
    type: "Frontend",
    complexity: "Intermediate",
    status: "Production (prior role)",
    scaleIndicator: "5 machine-category features",
    period: "2024 — 2025",
    organisation: "Origa Technologies",
    featured: false,
    repoUrl: null,
    repoNote: "Built under employment; source is not publicly available.",

    problem: {
      heading: "Problem",
      body: [
        "Industrial machine leasing involves several distinct transaction types, each with its own data and its own flow. Buying a machine, selling one, arranging finance, and booking tools or services are related enough that users expect one coherent platform, and different enough that a single generic interface serves none of them well.",
      ],
    },

    systemOverview: {
      heading: "System Overview",
      body: [
        "Five category features sharing a component vocabulary and a consistent interaction model, each integrated against its own REST endpoints on the Django backend. Shared components kept the categories visually and behaviourally coherent; category-specific logic stayed local to each.",
      ],
    },

    diagrams: [],

    challenges: [
      {
        title: "Consistency across five distinct flows",
        problem:
          "Five categories built independently drift apart — different validation behaviour, different loading states, different error handling, and the platform starts to feel like five products.",
        approach:
          "Shared, reusable UI components handled the patterns common to every category, with category-specific behaviour layered on top. Responsive layout was built in from the start rather than retrofitted.",
        tech: ["Bootstrap", "JavaScript"],
      },
      {
        title: "Integrating against an evolving API",
        problem:
          "Frontend and backend were built in parallel, so endpoint shapes changed during development.",
        approach:
          "Worked directly with the Django backend developers to agree on response shapes, and kept API interaction isolated from rendering so a contract change touched one layer instead of every view. This is where backend work started to interest me more than the interface layer.",
        tech: ["REST APIs", "jQuery"],
      },
    ],

    implementation: {
      heading: "Implementation",
      body: [
        "Built with HTML, CSS, JavaScript, Bootstrap and jQuery, consuming REST endpoints from the Django backend. Emphasis on responsive behaviour across device sizes and on consistent handling of loading and error states across all five categories.",
      ],
    },

    scale: {
      metrics: [
        { value: "5", label: "Machine-category features", qualifier: "Buy, Sell, Finance, Tools, Services" },
      ],
    },

    reliability: {
      heading: "Reliability",
      body: [
        "Consistent handling of loading and error states across categories, so a slow or failed API call produced predictable feedback rather than a blank screen.",
      ],
    },

    results: [
      "Five machine-category features delivered with full API integration.",
      "Responsive interface across device sizes.",
      "Shared component vocabulary keeping the categories coherent.",
    ],

    learned: [
      "Isolate API interaction from rendering. When the contract changes, and it will, the change stays in one layer.",
      "Shared components are what stop parallel features from becoming separate products.",
      "Integrating against an API is the fastest way to develop opinions about API design.",
    ],

    relatedArticles: [],
  },

  // ---------------------------------------------------------------------
  {
    slug: "ogq-olympic-gold-quest",
    name: "OGQ — Olympic Gold Quest",
    tagline: "Performance and UI work on an Olympic athlete management application.",
    summary:
      "Contributed to performance optimisation and responsive UI development for OGQ, a national-level Olympic athlete management and tracking application.",
    primaryLanguage: "JavaScript",
    tech: ["HTML", "CSS", "JavaScript", "jQuery", "REST API"],
    type: "Frontend",
    complexity: "Intermediate",
    status: "Production (prior role)",
    scaleIndicator: "National-level athlete tracking application",
    period: "2024 — 2025",
    organisation: "Origa Technologies",
    featured: false,
    repoUrl: null,
    repoNote: "Built under employment; source is not publicly available.",

    problem: {
      heading: "Problem",
      body: [
        "An athlete management application handling records for a national programme has to stay responsive on ordinary devices and connections. Interfaces that perform well on a developer machine with a fast connection often do not for the people actually using them.",
      ],
    },

    systemOverview: {
      heading: "System Overview",
      body: [
        "Worked on the frontend layer, responsive UI development and performance improvements, for an application tracking athlete data across a national programme.",
      ],
    },

    diagrams: [],

    challenges: [
      {
        title: "Performance on real devices",
        problem:
          "Interface responsiveness degrades as data volume grows, and the degradation is invisible during development where datasets are small and connections are fast.",
        approach:
          "Focused on rendering and interaction performance in the areas handling the most data, and on responsive behaviour across the range of screen sizes the application is actually used on.",
        tech: ["JavaScript", "jQuery"],
      },
    ],

    implementation: {
      heading: "Implementation",
      body: [
        "Frontend development with HTML, CSS, JavaScript and jQuery against REST APIs, focused on responsive layout and interaction performance.",
      ],
    },

    scale: {
      metrics: [
        { value: "National", label: "Programme scope", qualifier: "Olympic athlete management and tracking" },
      ],
      note: "User and traffic figures for this application are not published here — they were not measured by me.",
    },

    reliability: {
      heading: "Reliability",
      body: [
        "Responsive behaviour verified across device sizes rather than assumed from a single development viewport.",
      ],
    },

    results: [
      "Performance and UX improvements to a national-level athlete management application.",
      "Responsive UI development across device sizes.",
    ],

    learned: [
      "Test on realistic data volumes. Small development datasets hide every performance problem you have.",
      "A fast development machine is the worst place to judge whether an interface feels fast.",
    ],

    relatedArticles: [],
  },

  // ---------------------------------------------------------------------
  {
    slug: "pen-click-cipher",
    name: "Pen Click Cipher",
    tagline: "Morse-code pen clicks converted into emergency SMS messages.",
    summary:
      "An accessibility-focused tool that interprets Morse code entered through pen-click input and converts it into emergency SMS messages, designed for people with physical disabilities who cannot use a conventional interface.",
    primaryLanguage: "C",
    tech: ["Embedded Systems", "IoT", "SMS Gateway", "C"],
    type: "Embedded / IoT",
    complexity: "Foundational",
    status: "Completed",
    scaleIndicator: "Accessibility prototype",
    period: "Academic project",
    organisation: "B.E. Electronics and Communication Engineering",
    featured: false,
    repoUrl: null,
    repoNote:
      "Built as an academic project during my B.E. in Electronics and Communication Engineering. The source is not published — happy to talk through the decoding logic and the timing-tolerance design.",

    problem: {
      heading: "Problem",
      body: [
        "Emergency communication assumes a level of motor control that not everyone has. Someone unable to operate a phone interface reliably has no fast way to signal for help, and the situations where that matters most are exactly the ones where it matters most.",
      ],
    },

    systemOverview: {
      heading: "System Overview",
      body: [
        "A single-input device interprets the timing of pen clicks as Morse code, short and long presses, with pauses separating characters and words, decodes them into text, and dispatches the result as an SMS through a gateway. One input mechanism, minimal motor demand.",
      ],
    },

    diagrams: [
      {
        title: "Input to message",
        stages: [
          { nodes: [{ id: "click", label: "Pen Click Input", detail: "Short / long press timing", description: "A single repeatable physical action, the only input the device needs, chosen to keep motor demand minimal." }] },
          { edgeLabel: "timing analysis", nodes: [{ id: "decode", label: "Morse Decoder", detail: "Characters and word breaks", tone: "accent", description: "Maps press durations and gaps to Morse symbols. Thresholds tolerate variation in timing, because precision is exactly what cannot be assumed from the intended users." }] },
          { edgeLabel: "decoded text", nodes: [{ id: "sms", label: "SMS Gateway", detail: "Emergency dispatch", description: "Dispatches the decoded message. For an emergency tool, a message that takes longer but arrives correctly beats a fast wrong one." }] },
        ],
        mermaid: `flowchart LR
    A[Pen Click Input<br/>short / long press timing] --> B[Morse Decoder<br/>characters and word breaks]
    B --> C[SMS Gateway<br/>emergency dispatch]`,
      },
    ],

    challenges: [
      {
        title: "Reliable timing thresholds",
        problem:
          "Distinguishing a short press from a long one depends on timing thresholds, and those thresholds vary between people, particularly among users with limited motor control, who are the intended users.",
        approach:
          "Threshold handling was built to tolerate variation in input timing rather than assuming uniform, precise clicks, since precision is exactly what cannot be assumed here.",
        tech: ["Embedded Systems"],
      },
    ],

    implementation: {
      heading: "Implementation",
      body: [
        "An embedded input handler measures press durations and gaps, maps them to Morse symbols, assembles characters and words, and triggers an SMS through a gateway once a complete message is decoded.",
      ],
    },

    scale: {
      metrics: [{ value: "1", label: "Input mechanism", qualifier: "designed for minimal motor demand" }],
    },

    reliability: {
      heading: "Reliability",
      body: [
        "Input tolerance was the priority over decoding speed. For an emergency tool, a message that takes longer but arrives correctly is unambiguously better than a fast, wrong one.",
      ],
    },

    results: [
      "A working prototype converting pen-click Morse input into emergency SMS messages.",
      "An input method requiring only a single, repeatable physical action.",
    ],

    learned: [
      "Accessibility constraints are design constraints. Designing for one reliable input is a different problem from simplifying a normal interface.",
      "Where a system exists for emergencies, correctness beats speed every time.",
    ],

    relatedArticles: [],
  },
];

export const featuredProjects = projects.filter((p) => p.featured);

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

/** All distinct technologies across projects — powers the filter chips. */
export const projectTech = Array.from(
  new Set(projects.flatMap((p) => p.tech))
).sort();

/** All distinct project types — powers the type filter. */
export const projectTypes = Array.from(new Set(projects.map((p) => p.type))).sort();
