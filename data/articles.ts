import type { Article } from "@/lib/types";

/**
 * Engineering Notes.
 *
 * Technical write-ups of work I have actually done, not academic
 * publications, and the UI never presents them as such. No journal, no DOI,
 * no peer review anywhere in this section, by design.
 *
 * `date` is the authoring date.
 */
export const articles: Article[] = [
  {
    slug: "designing-an-incremental-web-crawling-pipeline",
    title: "Designing an Incremental Web Crawling Pipeline",
    abstract:
      "Full crawls are correct exactly once. This note works through the design of an incremental pipeline: layered deduplication checks, watermarking, early termination and persisted crawl state, plus the completeness trade-off hiding at the centre of it.",
    tech: ["Python", "PostgreSQL", "Prefect", "Requests"],
    date: "2026-05-18",
    readingMinutes: 9,
    problem:
      "A daily crawl whose cost scales with the size of the archive rather than the size of the update gets slower every day it succeeds, while repeatedly re-fetching documents that have not changed.",
    approach: [
      "Answer 'have we seen this?' in layers, cheapest check first",
      "Enforce URL uniqueness as a database constraint, not application logic",
      "Use release-date watermarks to terminate ordered listings early",
      "Persist crawl state so interrupted runs resume instead of restarting",
    ],
    lessons: [
      "Deduplication belongs in the database. Application-level checks hold until someone adds a second write path.",
      "Normalise URLs before comparing them, or the same document arrives twice wearing different query strings.",
      "Requiring a run of consecutive known documents before stopping tolerates the ordering irregularities real sources have.",
      "The cost-versus-completeness trade-off cannot be eliminated, only made explicit and decided per source.",
    ],
    sections: [
      {
        heading: "Why full crawls stop working",
        body: [
          "The first crawler you write does a full crawl, and it is the right thing to write. You do not yet know how the source behaves, what its listing structure is, or which documents matter. Walking everything is how you find out.",
          "The problem appears when the crawler goes on a schedule. Consider a source holding several thousand circulars that publishes two new ones this week. A full crawl re-reads every listing page, re-checks every document, and re-downloads content it already has, to discover two new items. The useful work is a rounding error on the run.",
          "That inefficiency is not just slow, it is risky. Every unnecessary request is another chance to hit a timeout, trip a protection layer, or overwrite a good stored record with a bad parse. And the runtime grows monotonically: the pipeline gets slower every single day that it works correctly, which is a strange property for a system to have.",
        ],
      },
      {
        heading: "The layered check",
        body: [
          "Incremental crawling reduces to one question asked per candidate document: have we already got this? The design work is in making that question cheap and making the answer trustworthy.",
          "Three checks, ordered by cost. An in-memory set catches duplicates within the current run — free, and it handles the common case of a document appearing on two listing pages. A database lookup on the normalised URL catches anything stored by a previous run. That is one indexed hit, and it must stay that cheap because it runs against every candidate on every page. A release-date watermark allows an ordered listing to stop early rather than walking to the end.",
          "Only candidates that survive all three reach the expensive path: fetch, extract, normalise, store, index.",
        ],
        bullets: [
          "In-run seen-set: duplicates inside a single crawl",
          "Unique index on the normalised URL: duplicates across runs",
          "Release-date watermark: early termination on ordered listings",
        ],
      },
      {
        heading: "URL normalisation is doing more work than it looks",
        body: [
          "Deduplicating on the raw URL fails quietly. Sources append session parameters, add tracking query strings, vary casing on the host, and serve the same document with and without a trailing slash. Each of these makes an identical document look new, and the pipeline dutifully stores it again.",
          "Normalising before comparison — lowercasing the host, stripping known tracking and session parameters, resolving trailing-slash differences — turns URL equality into something that actually corresponds to document identity. Putting a unique constraint on the normalised value then makes deduplication a property of the schema rather than a behaviour of the code.",
          "That distinction matters more than it sounds. Application-level checks are correct until someone adds a second write path, a backfill script, a manual import, a retry that skips the usual entry point. A database constraint applies to all of them.",
        ],
      },
      {
        heading: "The trade-off nobody escapes",
        body: [
          "Early termination is where incremental crawling earns most of its speed and takes all of its risk. On a newest-first listing, stopping as soon as you recognise a document means you rarely walk past the first page. It also means that a backdated document published below your stopping point is invisible forever.",
          "Two mitigations, neither of which is free. Requiring a run of consecutive already-seen documents before stopping tolerates minor ordering irregularities at the cost of reading a few extra entries. Scheduling periodic deep sweeps catches genuinely backdated content at the cost of one expensive run on a cadence you choose.",
          "The honest framing is that this is a completeness-versus-cost dial, not a solved problem. Set it per source based on how that source actually behaves, and write down which setting each source has and why — otherwise the reasoning is lost and the next person assumes the aggressive setting was an oversight.",
        ],
      },
      {
        heading: "Failure handling belongs in the same design",
        body: [
          "Incremental crawling and failure recovery are the same mechanism viewed from different angles. Both are about knowing precisely what has and has not been processed.",
          "Failures get persisted per document with the stage and the reason. The next run drains that queue before crawling anything new, so transient problems clear themselves without anyone intervening. A retry ceiling stops a permanently broken document from consuming every subsequent run — after enough identical failures it is a bug report, not a transient error, and it should be surfaced to a human instead of retried forever.",
          "One distinction worth keeping sharp: retrying a document inside a run and retrying an entire run are different mechanisms solving different problems. Conflating them means one malformed PDF can fail a scheduled pipeline.",
        ],
      },
    ],
    relatedProjects: ["incremental-crawling-pipeline", "government-tax-legal-crawling-platform"],
  },

  {
    slug: "building-reliable-scrapers-for-dynamic-websites",
    title: "Building Reliable Web Scrapers for Dynamic Websites",
    abstract:
      "A scraper that raises an exception gets fixed. A scraper that returns zero results gets ignored for weeks. Notes on building crawlers against JavaScript-rendered pages, and on making the silent failures loud.",
    tech: ["Selenium", "BeautifulSoup", "Requests", "Python"],
    date: "2026-04-22",
    readingMinutes: 8,
    problem:
      "Content that only exists after JavaScript runs is invisible to HTTP-based scrapers, which report success while collecting nothing.",
    approach: [
      "Choose the crawl strategy per source rather than globally",
      "Wait on specific elements, never on fixed sleeps",
      "Assert on expected result shape, not just on the absence of exceptions",
      "Treat a zero-result listing page as a defect signal",
    ],
    lessons: [
      "The most expensive scraper bug returns an empty list and exits zero.",
      "Fixed sleeps are simultaneously too slow on good days and too short on bad ones.",
      "Browser automation should be the exception you justify, not the default you reach for.",
      "Selector fragility is unavoidable; undetected selector fragility is a choice.",
    ],
    sections: [
      {
        heading: "The failure that costs the most",
        body: [
          "When a scraper crashes, someone notices within a day. The stack trace names the file, the fix is usually small, and the data gap is bounded by how quickly you deploy.",
          "When a scraper silently returns nothing, nobody notices. The run completes. The exit code is zero. The logs say it finished. Weeks later someone asks why a search returns no results from a particular source, and the answer is that the site changed its markup in March.",
          "Designing for dynamic websites means designing for this specific failure, because it is exactly what happens when a page you expected to be server-rendered starts building itself client-side. Your parser looks for elements that will never exist, finds none, and returns an empty list, which is, technically, what it was asked to do.",
        ],
      },
      {
        heading: "Strategy per source",
        body: [
          "Plain HTTP with BeautifulSoup parsing should be the default. It is an order of magnitude cheaper than a browser, trivially parallelisable, and sufficient for most listings. Selenium exists for the cases where the markup you need genuinely does not exist until scripts execute.",
          "The mistake in both directions is making one choice globally. Route everything through a browser and a crawl that should take minutes takes hours, with memory pressure to match. Route everything through plain HTTP and the JavaScript-rendered sources silently return nothing, the failure from the previous section.",
          "So strategy becomes a per-source configuration value, set after actually checking what each source returns to a plain request. That check takes minutes and saves a great deal of confusion later.",
        ],
      },
      {
        heading: "Waiting properly",
        body: [
          "The instinct with a browser is to sleep for a few seconds and hope the page has loaded. This is wrong in both directions at once. On a fast day it wastes seconds on every page, which across thousands of pages is hours. On a slow day it is not long enough, and the scraper reads an incomplete DOM and reports zero results.",
          "Explicit waits on the specific elements that indicate the content has rendered solve both problems. The crawler proceeds the instant the listing appears, and waits longer when the source is slow. When the element never appears, the wait times out, an actual, catchable, loggable failure rather than a silent empty parse.",
          "That last property is the important one. A timeout is a signal. A sleep followed by an empty result is not.",
        ],
      },
      {
        heading: "Making silence loud",
        body: [
          "The defence against silent failure is to state what you expect and check it. A listing page that parses to zero documents is suspicious, sources rarely publish an empty page. Treating that as a condition worth flagging, rather than as a legitimate empty result, catches markup changes in the run where they happen instead of in a support ticket weeks later.",
          "Recording per-source result counts across runs turns this into something you can actually see. A source that yielded 40 documents a day for a month and yields 0 today has not stopped publishing; its markup changed. That is not a subtle inference, but nothing surfaces it unless you keep the counts.",
        ],
        bullets: [
          "Flag zero-result listing pages rather than accepting them",
          "Track per-source result counts across runs",
          "Time out on missing elements instead of sleeping and hoping",
          "Log the reason for every skipped or failed document",
        ],
      },
      {
        heading: "Being a considerate client",
        body: [
          "Crawlers run against infrastructure you do not own and do not pay for. Pacing requests, setting sensible timeouts, backing off on errors and avoiding re-fetching content you already have are partly ethical and partly self-interested: a source that starts refusing your traffic is a source you have lost.",
          "This is also the strongest practical argument for incremental crawling. The most considerate request is the one you never send because you already have the document.",
        ],
      },
    ],
    relatedProjects: ["government-tax-legal-crawling-platform", "incremental-crawling-pipeline"],
  },

  {
    slug: "handling-pdfs-in-data-engineering-pipelines",
    title: "Handling PDFs in Data Engineering Pipelines",
    abstract:
      "PDF is a description of how to draw a page, not a document format. What that means for extraction pipelines, why identical-looking files behave completely differently, and where the quiet failures hide.",
    tech: ["PyMuPDF", "PyMuPDF4LLM", "Docling", "Python"],
    date: "2026-03-30",
    readingMinutes: 8,
    problem:
      "PDFs vary enormously in internal structure, and extraction failures are frequently silent rather than loud.",
    approach: [
      "Treat extraction as a stage with explicit quality gates",
      "Judge quality per page, not per document",
      "Record which method produced each document's text",
      "Use structure-preserving extraction only where layout carries meaning",
    ],
    lessons: [
      "Empty extraction output is not an empty document; it is an unanswered question.",
      "Mixed documents, digital text plus a scanned annexure, are common and defeat document-level checks.",
      "Reading order in multi-column layouts is a correctness problem, not a formatting one.",
      "Extraction provenance is the first thing you want when search results look wrong.",
    ],
    sections: [
      {
        heading: "What a PDF actually is",
        body: [
          "A PDF describes how to render marks on a page. That is close to its whole job. Whether those marks correspond to selectable, extractable text is an implementation detail of whatever produced the file.",
          "So two files that are visually indistinguishable can be structurally opposite. A PDF exported from a word processor carries a text layer that extracts cleanly. A PDF produced by scanning the printed version of that same document contains a photograph of the page and no text at all. Both render identically. Only one is readable by a program.",
          "Official and government archives contain a great deal of the second kind, because a large amount of the historical record was digitised by putting paper through a scanner.",
        ],
      },
      {
        heading: "The silent failure",
        body: [
          "Run text extraction on a scanned PDF and it does not raise. There is genuinely no text to find, so it returns an empty string, which is an accurate answer to the question asked.",
          "Without a check, that empty string propagates. It gets normalised, written to the database, and indexed. The result is a record that exists, has correct metadata, links to the right file, and contains nothing searchable. It is present in every count and invisible in every search.",
          "This is why the extraction stage needs a quality gate rather than a try/except. The exception path is not where the problem lives.",
        ],
      },
      {
        heading: "Gating per page",
        body: [
          "The obvious gate is a minimum character count per document, and it is wrong in both directions. Set it low and scans slip past. Set it high and legitimately short documents, a one-line notification, a mostly-blank form, get sent for expensive OCR they do not need.",
          "A better check compares extracted text against what the page's own structure implies. A page carrying full-page images and yielding almost no characters is a scan. A page with little imagery and little text is simply short. The page's composition tells you which situation you are in.",
          "Doing this per page rather than per document also catches the mixed case, which is more common than expected: a digitally generated document with a scanned annexure appended. Document-level checks pass it, there is plenty of text overall, while the annexure silently contributes nothing.",
        ],
      },
      {
        heading: "Layout and reading order",
        body: [
          "Multi-column layouts, tables and footnotes extract in an order that reflects how the content was drawn, not how it is meant to be read. Text comes out; it comes out interleaved. For search this degrades relevance. As input to a language model it is worse, because the model will confidently interpret scrambled text.",
          "Structure-preserving extraction helps here, and it costs more, so it is worth applying where layout genuinely carries meaning rather than uniformly across a corpus. Tabular data and heavily formatted legal documents justify it; a single-column circular does not.",
        ],
      },
      {
        heading: "Keep the provenance",
        body: [
          "Every extracted record should carry how it was extracted, which method, whether a fallback fired, what happened per page. This costs a column and repays it constantly.",
          "When a search result looks wrong, the first useful question is whether that document came from a clean text layer or from OCR. Without provenance, answering that means re-processing the file to find out. With it, the answer is a query.",
        ],
      },
    ],
    relatedProjects: ["pdf-document-extraction-pipeline", "government-tax-legal-crawling-platform"],
  },

  {
    slug: "ocr-fallback-architecture-for-scanned-documents",
    title: "OCR Fallback Architecture for Scanned Documents",
    abstract:
      "OCR is expensive and lossy, so it cannot be the default. It is also the only option for scanned documents, so it cannot be omitted. Notes on building the escalation path between those two facts.",
    tech: ["Tesseract OCR", "pytesseract", "pdf2image", "PyMuPDF"],
    date: "2026-03-12",
    readingMinutes: 7,
    problem:
      "Scanned documents need OCR, but OCR everything and processing cost and error rates both become unacceptable.",
    approach: [
      "Escalate to OCR per document rather than applying it uniformly",
      "Choose rasterisation resolution deliberately — it dominates OCR quality",
      "Clean the artefacts OCR reliably produces",
      "Stream pages so peak memory tracks page size, not document length",
    ],
    lessons: [
      "OCR quality is mostly decided before OCR runs, by the resolution of the image you hand it.",
      "OCR-derived text should be identifiable downstream, not indistinguishable from clean extraction.",
      "Escalation keeps aggregate cost proportional to the number of scans, not the size of the corpus.",
      "Memory, not CPU, is what kills rasterisation on a modest host.",
    ],
    sections: [
      {
        heading: "Two things that are both true",
        body: [
          "OCR is significantly more expensive than text extraction and produces worse output — character errors, mangled reading order, artefacts that direct extraction simply does not have. That argues for avoiding it.",
          "For a scanned document, OCR is the only way to obtain any text at all. That argues for using it.",
          "The resolution is not to choose one, but to build an escalation path: try the cheap accurate method, evaluate what it produced, and fall back only when that output is insufficient. Cost then scales with the number of documents that genuinely need OCR rather than with the size of the collection. A corpus of a thousand text-layer PDFs and forty scans costs OCR time for forty documents.",
        ],
      },
      {
        heading: "Resolution is the decision that matters",
        body: [
          "Most OCR quality is determined before the OCR engine runs. Rasterise a page too small and character shapes lose the detail the engine needs to distinguish them; no amount of post-processing recovers information that was discarded during rendering.",
          "Rasterise too large and you pay in both memory and processing time for detail that does not improve recognition. There is a range where accuracy plateaus, and choosing a value in that range deliberately, rather than accepting a library default, is one of the decisions that matters most in the pipeline.",
        ],
      },
      {
        heading: "Cleaning what OCR reliably breaks",
        body: [
          "OCR produces a consistent set of artefacts, which makes them worth handling systematically rather than case by case. Hyphenated words split across line breaks come back as two fragments. Whitespace appears where the engine perceived a gap. Multi-column pages interleave. Numbers and section references, precisely the content that matters most in legal and tax documents, are where a single misread character changes meaning.",
          "A cleaning stage handling the predictable artefacts improves downstream search noticeably. What it cannot do is repair a genuine misrecognition, which is the argument for retaining the extraction method on every record: consumers can then treat OCR-derived text with appropriate caution rather than assuming uniform fidelity across the corpus.",
        ],
      },
      {
        heading: "Memory is the real constraint",
        body: [
          "Rasterising a long document produces a lot of large images. Materialising all of them before running OCR is how a pipeline gets terminated by the OOM killer, particularly on a modest VPS where a crawl is running concurrently on the same host.",
          "Processing pages in a bounded stream keeps peak memory proportional to page size rather than document length. A 400-page document then costs the same peak memory as a 4-page one, just more time. On shared infrastructure that difference is the difference between a pipeline that runs and one that takes the box down.",
        ],
      },
      {
        heading: "Three terminal states, none of them silent",
        body: [
          "Every document should leave the pipeline in a recorded state: extracted directly, extracted via OCR, or failed with a reason. There should be no fourth state where something quietly produced nothing and moved on.",
          "Documents failing both paths, corrupt files, password-protected PDFs, truncated downloads, belong in a queue someone can inspect. They are facts about the source, and they are worth keeping rather than logging and forgetting.",
        ],
      },
    ],
    relatedProjects: ["pdf-document-extraction-pipeline"],
  },

  {
    slug: "selenium-vs-requests-vs-beautifulsoup",
    title: "Selenium vs Requests vs BeautifulSoup: Choosing a Scraping Strategy",
    abstract:
      "These three tools are constantly compared and only two of them are alternatives. A practical guide to what each actually does, and how to decide per source instead of globally.",
    tech: ["Selenium", "Requests", "BeautifulSoup", "Scrapy"],
    date: "2026-02-19",
    readingMinutes: 6,
    problem:
      "Choosing one scraping approach for every source is wrong in one of two expensive ways.",
    approach: [
      "Separate the fetching decision from the parsing decision",
      "Default to HTTP; justify the browser",
      "Check what a plain request actually returns before deciding",
      "Reach for Scrapy when the crawl needs scheduling and concurrency management",
    ],
    lessons: [
      "BeautifulSoup is not an alternative to Requests or Selenium — it parses what they fetch.",
      "Browser automation costs roughly an order of magnitude more per page.",
      "The right question is not which tool is best, but which layer renders the content.",
      "One source changing its rendering approach can invalidate a strategy that worked for months.",
    ],
    sections: [
      {
        heading: "They are not three options",
        body: [
          "The comparison is framed wrongly almost everywhere it appears. Requests and Selenium both fetch pages. BeautifulSoup parses HTML that something else fetched. You do not choose between BeautifulSoup and Requests — you use them together, or you use BeautifulSoup on markup that Selenium retrieved.",
          "The real decision is a fetching decision: does this content exist in the HTTP response, or does it only exist after JavaScript runs? Everything else follows.",
        ],
      },
      {
        heading: "Default to HTTP",
        body: [
          "A plain HTTP request costs a fraction of a browser page load in time, memory and CPU. It parallelises easily, has no driver to keep in sync with a browser version, and does not need a display server. For a large share of listing pages it is entirely sufficient.",
          "So it should be the default, with browser automation as the exception you justify per source. Reversing that default is how a crawl that should take fifteen minutes takes six hours.",
        ],
      },
      {
        heading: "When the browser is genuinely required",
        body: [
          "Some pages assemble their content client-side. The HTTP response contains a shell and a script bundle; the documents you want appear only after execution. No amount of parsing recovers content that is not in the response.",
          "That is the case a browser solves, and it is worth confirming rather than assuming — fetch the page with a plain request and look at what comes back. It takes a minute and it settles the question. The related case is a document behind a viewer, where the file URL is constructed at runtime and the anchor in the markup does not point at the file.",
        ],
      },
      {
        heading: "Where Scrapy fits",
        body: [
          "Scrapy is a different category from the other two: a crawling framework rather than a fetching library. It brings scheduling, concurrency management, retry handling and a pipeline structure.",
          "That framing is worth it when a source needs structured multi-page crawling and you would otherwise rebuild those mechanics yourself. For a handful of pages behind a simple listing, its structure is overhead. The decision is about how much crawl machinery the source demands, not about raw fetching speed.",
        ],
      },
      {
        heading: "Decide per source, and re-check",
        body: [
          "The practical approach is a per-source strategy setting, chosen after observing what the source actually returns. It also needs revisiting: a site that served static HTML for a year can be rebuilt as a client-rendered application, at which point a working crawler silently starts collecting nothing.",
          "Which returns to the point from the reliability note — that transition is invisible unless something is watching result counts per source.",
        ],
      },
    ],
    relatedProjects: ["government-tax-legal-crawling-platform"],
  },

  {
    slug: "postgresql-opensearch-for-searchable-document-platforms",
    title: "PostgreSQL + OpenSearch for Searchable Document Platforms",
    abstract:
      "Why a document platform wants both a relational store and a search index, why deciding which one is authoritative changes everything downstream, and how hybrid retrieval fixes what neither keyword nor vector search handles alone.",
    tech: ["PostgreSQL", "OpenSearch", "Python", "FastAPI"],
    date: "2026-01-28",
    readingMinutes: 9,
    problem:
      "Relational databases search text poorly; search indexes make weak systems of record. Using both means keeping them consistent.",
    approach: [
      "Make PostgreSQL authoritative and OpenSearch derived",
      "Allow exactly one writer into the index",
      "Use deterministic document IDs so indexing is idempotent",
      "Combine BM25 and vector scoring for queries where either alone is weak",
    ],
    lessons: [
      "Once the index is rebuildable, reindexing stops being frightening.",
      "Deterministic IDs are the cheapest reliability decision in the indexing layer.",
      "Explicit mappings, always. Dynamic inference guesses wrong once and then you reindex.",
      "Keyword and vector search fail on opposite query types, which is exactly why hybrid helps.",
    ],
    sections: [
      {
        heading: "Why both",
        body: [
          "PostgreSQL is excellent at what a system of record needs: constraints, transactions, relationships, and a schema that rejects bad data at write time. It is not built to rank documents by relevance across a large text corpus.",
          "OpenSearch is built for exactly that, and correspondingly weak as a system of record, no relational constraints, no transactional guarantees of the kind a write path wants to rely on.",
          "So a document platform generally ends up with both, and immediately acquires the problem of keeping two stores consistent.",
        ],
      },
      {
        heading: "Decide which one is authoritative",
        body: [
          "This is the decision everything else follows from, and it should be made explicitly and early. When PostgreSQL is authoritative and OpenSearch is derived, the index becomes disposable — rebuildable at any time from source data, without touching any external system.",
          "The consequences are larger than they first appear. Changing a mapping stops being a migration and becomes a rebuild. A corrupted index is an inconvenience rather than an incident. Adding a vector field to 200,000 documents is a reindex, not a data recovery exercise.",
          "The rule that protects this property is that exactly one process writes to the index, and it derives everything from PostgreSQL. Allow a second writer and the index can contain data that does not exist in the source of truth, at which point it is no longer derived and no longer safely rebuildable.",
        ],
      },
      {
        heading: "Idempotent indexing",
        body: [
          "Index documents under IDs derived deterministically from their identity in PostgreSQL rather than letting the index assign them. Re-indexing the same record then overwrites its document instead of creating a second one.",
          "That single choice makes the indexing stage idempotent, which means a partially failed run can simply be run again, no reconciliation, no cleanup, no wondering whether a half-finished batch left duplicates behind. For a stage that processes hundreds of thousands of documents and will absolutely fail partway at some point, that property is worth a great deal.",
        ],
      },
      {
        heading: "Duplicates are a product defect",
        body: [
          "A duplicate row in a database is a data quality issue that someone might notice during a review. The same duplicate in a search index is visible to users, who see the same document twice in their results and trust the system slightly less.",
          "This justifies enforcing deduplication at two layers: a unique constraint on the normalised source URL in PostgreSQL, and deterministic document IDs in the index. Independent mechanisms at different levels, so a gap in one does not reach a user.",
        ],
      },
      {
        heading: "Hybrid retrieval",
        body: [
          "Users search in two modes and expect both to work. Sometimes they know the exact term, a section number, a circular reference, a defined statutory phrase, and they want documents containing precisely that string. BM25 handles this well; vector search will cheerfully return something semantically adjacent that lacks the exact reference, which is useless when the reference is the point.",
          "Other times they describe what they want in their own words, using none of the document's terminology. Keyword search returns nothing. Vector search handles it.",
          "Combining both scores means a document strong on either signal can surface, and one strong on both ranks highest. The improvement concentrates exactly where single-method retrieval was weak, which, not coincidentally, is where the complaints come from.",
        ],
      },
      {
        heading: "Explicit mappings",
        body: [
          "Dynamic type inference works until a field that is usually a date arrives as a free-text string from one source. The mapping locks in the wrong type, and the fix is a reindex.",
          "Declaring mappings up front avoids the guess entirely. And because the index is derived and rebuildable, the day you do need to change one, it is a scheduled operation rather than an emergency.",
        ],
      },
    ],
    relatedProjects: ["opensearch-data-and-search-pipeline", "tax-browser-data-platform"],
  },

  {
    slug: "designing-failure-tolerant-crawling-pipelines",
    title: "Designing Failure-Tolerant Crawling Pipelines",
    abstract:
      "Every external call in a crawler will eventually fail. Notes on stage isolation, per-URL failure records, retry ceilings, and why the goal is not preventing failure but containing it.",
    tech: ["Python", "Prefect", "PostgreSQL"],
    date: "2025-12-15",
    readingMinutes: 7,
    problem:
      "Crawlers depend on infrastructure they do not control, so failure is a normal operating condition rather than an exception.",
    approach: [
      "Isolate stages so one failure cannot invalidate upstream work",
      "Record failures per URL with stage and reason",
      "Separate document-level retries from run-level retries",
      "Cap retries so permanent failures surface instead of looping",
    ],
    lessons: [
      "Persisting between stages means a parser bug never forces a re-crawl.",
      "A failure with a recorded reason is a task; a failure in a log is archaeology.",
      "Unbounded retries convert a permanent failure into permanent load.",
      "Partial success is the normal outcome and the pipeline should model it.",
    ],
    sections: [
      {
        heading: "Failure is the operating condition",
        body: [
          "A crawler depends on servers it does not own, networks it does not control, and markup that changes without notice. Over a long enough run it will encounter timeouts, partial responses, outages, protection layers and rate limits. This is not a degraded mode; it is the environment.",
          "Designing as though failures are exceptional produces pipelines that abort a six-hour run because one document in the middle returned a 503. The useful target is not preventing failure but containing it, so that a run completes, does the work it could, and reports precisely what it could not do.",
        ],
      },
      {
        heading: "Stage isolation",
        body: [
          "The single most valuable structural decision is persisting output between stages. Crawl results are stored before extraction runs. Extracted text is stored before indexing.",
          "This means a failure has a blast radius of one stage. When OCR fails on a batch of scans, the crawl results still exist and extraction can be re-run against them without touching the source site again, which matters for speed and for not hammering a government server because your extraction code had a bug.",
          "The alternative, one long process from fetch to index, means any failure anywhere discards everything before it. That is how you end up re-crawling an entire archive to fix a parsing mistake.",
        ],
      },
      {
        heading: "Failures need to be data",
        body: [
          "A failure written to a log file is effectively lost. Nobody greps logs to assemble a retry list.",
          "A failure written to a table with the document URL, the stage it failed at, the reason and a timestamp is a work queue. The next run drains it before crawling new content. Transient issues clear themselves. Persistent ones accumulate visibly and can be queried — 'what is failing, where, and why' becomes a question with an answer instead of an investigation.",
        ],
        bullets: [
          "Document URL and identity",
          "Stage at which it failed",
          "Reason, specific enough to act on",
          "Attempt count and timestamp",
        ],
      },
      {
        heading: "Two kinds of retry",
        body: [
          "These get conflated and they solve different problems. Document-level retry handles one document failing inside an otherwise healthy run, the run continues, the document goes in the queue. Run-level retry handles the whole pipeline failing to start or dying partway.",
          "Conflating them produces the worst behaviour: one malformed PDF fails an entire scheduled run, and the retry re-crawls everything to reach the same bad document again. Both mechanisms are needed, at different levels.",
        ],
      },
      {
        heading: "Cap the retries",
        body: [
          "Unbounded retries are appealing because transient failures do eventually clear. But a document failing identically on every attempt for two weeks is not transient. The file is corrupt, the URL is dead, or the parser has a bug.",
          "Retrying it forever converts a permanent failure into permanent load, and buries genuinely transient failures in noise. A ceiling, after which the document is marked for human attention, keeps the queue meaningful. Anything in it is either recent or worth a person's time.",
        ],
      },
    ],
    relatedProjects: ["incremental-crawling-pipeline", "tax-browser-data-platform"],
  },

  {
    slug: "deduplication-strategies-for-web-crawled-data",
    title: "Deduplication Strategies for Web-Crawled Data",
    abstract:
      "Deduplication looks like a solved problem until you ask what identity means for a document that a source publishes under two URLs, republishes with a correction, or serves with a session parameter attached.",
    tech: ["PostgreSQL", "Python", "OpenSearch"],
    date: "2025-11-20",
    readingMinutes: 7,
    problem:
      "Naive URL-based deduplication misses genuine duplicates and blocks legitimate updates.",
    approach: [
      "Normalise URLs before treating them as identity",
      "Enforce uniqueness as a database constraint",
      "Reinforce with deterministic IDs at the index layer",
      "Handle republished documents explicitly rather than assuming immutability",
    ],
    lessons: [
      "Identity is a decision you make, not a property you discover.",
      "Constraints beat checks, because constraints apply to write paths you have not written yet.",
      "Pure URL deduplication silently makes corrected documents invisible forever.",
      "Deduplicate at two layers, because users see index duplicates and never database ones.",
    ],
    sections: [
      {
        heading: "What counts as the same document?",
        body: [
          "The question sounds trivial and is not. The same circular can appear at two URLs on the same site. A source can republish a corrected version at the identical URL. A URL can carry a session parameter that differs on every request. A document can be reachable both directly and through a viewer endpoint.",
          "Each of these breaks a naive comparison in a different way, and the failures point in opposite directions: some create duplicates, others suppress legitimate updates. There is no universally right answer — identity is something you decide for your data, and the decision is worth writing down.",
        ],
      },
      {
        heading: "Normalisation first",
        body: [
          "Before URLs can serve as identity they need normalising: lowercase the host, strip known tracking and session parameters, resolve trailing-slash differences, and canonicalise where a source is known to serve one document at multiple paths.",
          "Skipping this produces duplicates that look obviously identical to a human reading the table and are entirely distinct to a string comparison, which is a frustrating class of bug to be told about.",
        ],
      },
      {
        heading: "Constraints, not checks",
        body: [
          "An application-level 'does this exist?' check is correct when it runs. The problem is the paths where it does not run, a backfill script, a manual import, a retry that enters lower down, a second service written later by someone who did not know the check existed.",
          "A unique constraint on the normalised URL applies to every write path, including the ones that do not exist yet. The database rejects the duplicate regardless of which code attempted it. This is the difference between deduplication being a property of the system and being a property of one function.",
        ],
      },
      {
        heading: "The immutability assumption",
        body: [
          "URL-based deduplication assumes a document never changes once stored. Sources violate this — corrected circulars, re-issued notifications, amended forms, all republished at the same address.",
          "Pure URL deduplication makes those updates invisible permanently, which is a worse failure than a duplicate: the system holds a superseded document and presents it as current, with no indication anything changed.",
          "Where a source exposes a last-modified signal or revision marker, storing it alongside the record and comparing on subsequent runs handles this. Where a source exposes nothing usable, the limitation should be recorded and covered by periodic re-checks at a cost chosen deliberately, rather than quietly assumed away.",
        ],
      },
      {
        heading: "Two layers",
        body: [
          "Deduplication at the database layer keeps the record set clean. Deterministic document IDs at the index layer mean re-indexing the same record overwrites rather than duplicates.",
          "Both, because they fail independently and because the consequences differ. A database duplicate is a data quality issue someone might catch in review. An index duplicate is a visible defect that costs user trust the moment it appears in results.",
        ],
      },
    ],
    relatedProjects: ["incremental-crawling-pipeline", "opensearch-data-and-search-pipeline"],
  },

  {
    slug: "processing-large-legal-document-collections",
    title: "Processing Large Legal Document Collections",
    abstract:
      "Legal and tax documents carry constraints that ordinary text corpora do not: citations must survive processing, taxonomies vary by authority, and a paraphrase is not an answer.",
    tech: ["Python", "PostgreSQL", "OpenSearch", "PyMuPDF"],
    date: "2025-10-30",
    readingMinutes: 7,
    problem:
      "Normalising documents from many legal authorities into one schema risks destroying the provenance that makes them useful.",
    approach: [
      "Shared core schema with domain-specific attributes retained alongside",
      "Preserve original source values through normalisation",
      "Keep every record traceable to its authoritative original",
      "Map each authority's taxonomy explicitly rather than inferring one",
    ],
    lessons: [
      "For legal content, the citation is the product.",
      "A shared core beats both a rigid universal table and a table per authority.",
      "Document type names collide across authorities and mean different things.",
      "Dates in legal documents are multiple distinct fields, not one.",
    ],
    sections: [
      {
        heading: "What makes legal content different",
        body: [
          "Most text processing optimises for retrieval and summarisation. Legal and tax content adds a constraint: the user needs the authoritative original. A professional citing a circular needs to reference the actual document issued by the actual authority, not a cleaned derivative of it.",
          "That reframes what the pipeline is for. Extracted text is an index into the corpus, not a replacement for it. Every processing decision has to preserve the path back to the source.",
        ],
      },
      {
        heading: "Taxonomies that do not align",
        body: [
          "Each authority has its own document vocabulary. 'Notification', 'Circular', 'Order', 'Master Direction', 'Guideline' — these appear across multiple sources and do not mean the same thing in each. Some publish document classes others have no equivalent for.",
          "Flattening everything into one generic 'document' type loses meaning users rely on for filtering. Keeping every source's taxonomy separate makes cross-source search a union of unlike things.",
          "An explicit mapping from each authority's types into a shared taxonomy, with the original type retained on the record, handles both. Cross-source search works on the shared layer; the specific original classification stays available where it matters.",
        ],
      },
      {
        heading: "Dates are plural",
        body: [
          "A legal document can have an issue date, a publication date, an effective date and an amendment date, and they are frequently different. Collapsing them into one 'date' field loses information that changes what the document means, a notification issued in March and effective from April is not correctly described by either date alone.",
          "Sources also format dates inconsistently, sometimes within the same site. Parsing into a single internal format is necessary; deciding which dates exist as distinct fields is a modelling decision that has to come first.",
        ],
      },
      {
        heading: "Provenance through normalisation",
        body: [
          "Normalisation exists to make documents comparable, and in doing so it can erase exactly the detail that makes a document citable. The resolution is to retain original values alongside normalised ones rather than replacing them.",
          "Every record keeps its resolved source URL, its original document type, its original identifier and its source authority. Search operates on the normalised layer; results present the original detail. Nothing is lost in translation: it is just kept in two forms.",
        ],
      },
      {
        heading: "Scale, honestly stated",
        body: [
          "Collections in this space run to substantial volumes, the platform I worked on crawled 20,000+ circular and notification records across its tax and legal sources, with pagination on the deepest listings extending beyond page 1,000.",
          "Figures like that are worth attributing to the system they came from. Presenting a single platform's throughput as a career-wide total is how a technically true claim becomes a misleading one, and the first interviewer who asks what the number refers to will find out.",
        ],
      },
    ],
    relatedProjects: ["government-tax-legal-crawling-platform", "tax-browser-data-platform"],
  },

  {
    slug: "building-a-production-oriented-document-ingestion-pipeline",
    title: "Building a Production-Oriented Document Ingestion Pipeline",
    abstract:
      "What separates a script that ingests documents from a pipeline that runs unattended: restartable stages, explicit terminal states, recorded run outcomes, and reproducible environments.",
    tech: ["Python", "Prefect", "Docker", "PostgreSQL", "OpenSearch"],
    date: "2025-09-25",
    readingMinutes: 8,
    problem:
      "A pipeline that needs someone to check on it every morning is a chore with a schedule attached.",
    approach: [
      "Linear, restartable stages that each persist their output",
      "Explicit terminal states for every document",
      "Orchestration that records outcomes, not just triggers runs",
      "Pin system binaries with application dependencies",
    ],
    lessons: [
      "Orchestration's value is run history and retry semantics, not cron replacement.",
      "'Works on my machine' is usually about system binaries, not Python packages.",
      "Every document should end in a state you can query.",
      "Consistent structure across pipelines beats each one being individually optimal.",
    ],
    sections: [
      {
        heading: "The gap between a script and a pipeline",
        body: [
          "A script that crawls a site, extracts documents and writes them to a database can be written in an afternoon and will work. The gap between that and something you can schedule and stop thinking about is almost entirely about what happens when things go wrong.",
          "Can it be re-run safely? Does it know what it already processed? When it fails halfway, what state is the data in? When it succeeds but produces nothing, does anyone find out? These questions are the actual engineering.",
        ],
      },
      {
        heading: "Restartable stages",
        body: [
          "Structure ingestion as a linear sequence, crawl, extract, normalise, store, index, where each stage persists output before the next begins.",
          "The benefit is that any stage can be re-run in isolation. A parser bug means fixing the parser and re-running extraction over stored crawl results, not re-crawling the source. On a pipeline reading from external websites, that difference is measured in hours and in goodwill from servers you do not own.",
        ],
      },
      {
        heading: "Explicit terminal states",
        body: [
          "Every document should end in a state you can query: stored successfully, stored via a fallback path, or failed with a reason. What must not exist is a fourth state where something produced nothing and moved on quietly.",
          "This is the single most common way ingestion pipelines rot. Nothing errors, runs complete, and the corpus slowly fills with records containing no usable content. By the time anyone notices, the question 'when did this start?' has no answer.",
        ],
      },
      {
        heading: "Orchestration is not scheduling",
        body: [
          "Cron triggers things on a schedule. That is the smallest part of what a pipeline needs.",
          "What an orchestrator adds is run history, every execution having a recorded outcome you can query, plus retry semantics at the run level and a place where failures are visible rather than inferred from missing data. The daily question stops being 'did anything break' and becomes 'here is what failed and why', which is answerable without re-running anything.",
        ],
      },
      {
        heading: "Reproducible environments",
        body: [
          "Document pipelines depend on system binaries — OCR engines and their language data, PDF rendering libraries, browser drivers. These are where environment drift actually bites; Python dependency pinning is comparatively well solved.",
          "Containerising the pipeline pins those binaries alongside application dependencies. Without it, extraction quality can differ between a developer machine and production because the OCR versions differ, and that is a genuinely unpleasant thing to debug: the code is identical and the output is not.",
        ],
      },
      {
        heading: "Uniformity over local optimality",
        body: [
          "Across several pipelines, a consistent internal structure, acquire, clean, load, is worth more than each pipeline being individually optimal.",
          "Consistency means anyone can read any pipeline, that a fix in one usually applies to others, and that failure modes are familiar rather than novel each time. Twenty bespoke scripts, each perfectly tuned to its source, is twenty things to learn.",
        ],
      },
    ],
    relatedProjects: ["tax-browser-data-platform", "asksolique-ai-backend", "pdf-document-extraction-pipeline"],
  },
];

export function getArticle(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug);
}

/** Newest first, for listings. */
export const articlesByDate = [...articles].sort((a, b) =>
  b.date.localeCompare(a.date)
);

export const articleTech = Array.from(
  new Set(articles.flatMap((a) => a.tech))
).sort();
