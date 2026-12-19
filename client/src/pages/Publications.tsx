import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getGraphNode,
  getPublicationsForNode,
  projects,
  publications,
  researchInterests,
  type PublicationItem,
} from "@/lib/data";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  Network,
  Quote,
  Search,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Link, useSearch } from "wouter";

function HighlightedAuthors({ authors }: { authors: string }) {
  const parts = authors.split(/(LI,\s*Y\.)/g);
  return (
    <p className="text-xs text-muted-foreground">
      {parts.map((part, idx) =>
        /^LI,\s*Y\.$/.test(part) ? (
          <span
            key={idx}
            className="font-semibold text-foreground underline decoration-primary/50 underline-offset-2"
          >
            {part}
          </span>
        ) : (
          <span key={idx}>{part}</span>
        ),
      )}
    </p>
  );
}

function PublicationCard({
  pub,
  isHighlighted,
}: {
  pub: PublicationItem;
  isHighlighted: boolean;
}) {
  const [copiedMode, setCopiedMode] = useState<"quick" | "bibtex" | "ieee" | null>(null);

  const handleCopy = (text: string, mode: "quick" | "bibtex" | "ieee") => {
    navigator.clipboard.writeText(text);
    setCopiedMode(mode);
    toast.success("Citation copied to clipboard");
    setTimeout(() => setCopiedMode(null), 1800);
  };

  const linkedProjects = projects.filter(p => pub.projectIds.includes(p.id));
  const linkedDomains = researchInterests.filter(d => pub.domainIds.includes(d.id));

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "drafting-card group overflow-hidden rounded-lg",
        isHighlighted && "border-primary ring-1 ring-primary/40",
      )}
    >
      <div className="flex flex-col md:flex-row">
        {pub.image && (
          <div className="border-b border-border/70 bg-muted/25 md:w-48 md:shrink-0 md:border-b-0 md:border-r">
            <img
              src={pub.image}
              alt={pub.title}
              className="h-36 w-full object-cover object-top transition-transform duration-500 group-hover:scale-105 md:h-full"
            />
          </div>
        )}

        <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded border border-primary/35 bg-primary/10 px-1.5 py-0.5 font-semibold text-primary">
                  {pub.code}
                </span>
                <span className="font-semibold text-foreground/90">{pub.journal}</span>
                {pub.volume && (
                  <span className="text-muted-foreground">Vol. {pub.volume}</span>
                )}
              </div>
              <span className="text-muted-foreground">{pub.year}</span>
            </div>

            <h3 className="text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-primary sm:text-base">
              {pub.link ? (
                <a
                  href={pub.link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-start gap-1"
                >
                  <span>{pub.title}</span>
                  <ArrowUpRight className="mt-1 size-3.5 shrink-0 opacity-60 transition-opacity group-hover:opacity-100" />
                </a>
              ) : (
                <span>{pub.title}</span>
              )}
            </h3>

            <HighlightedAuthors authors={pub.authors} />
          </div>

          {/* Connected Graph Nodes + Persistent Citation Actions */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {linkedDomains.map(dom => (
                <span
                  key={dom.id}
                  className="rounded border border-border/75 bg-background/70 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-muted-foreground"
                >
                  {dom.code}
                </span>
              ))}
              {linkedProjects.map(proj => (
                <Link
                  key={proj.id}
                  href={`/projects?node=${proj.id}`}
                  className="inline-flex items-center gap-1 rounded border border-border/80 bg-secondary/60 px-2 py-0.5 font-mono text-[10px] text-foreground transition-colors hover:border-primary/60 hover:text-primary"
                >
                  <span>{proj.code}</span>
                  <span className="hidden sm:inline">· {proj.shortTitle}</span>
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleCopy(pub.bibtex, "quick")}
                className="inline-flex h-7 items-center gap-1 rounded border border-border bg-background/80 px-2 font-mono text-[10px] text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
              >
                {copiedMode === "quick" ? (
                  <Check className="size-3 text-primary" />
                ) : (
                  <Copy className="size-3" />
                )}
                BibTeX
              </button>

              <Dialog>
                <DialogTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex h-7 items-center gap-1 rounded border border-border bg-background/80 px-2 font-mono text-[10px] text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
                  >
                    <Quote className="size-3" />
                    Cite
                  </button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Cite this publication</DialogTitle>
                    <DialogDescription>
                      Copy the citation in BibTeX or IEEE format.
                    </DialogDescription>
                  </DialogHeader>
                  <Tabs defaultValue="bibtex" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="bibtex">BibTeX</TabsTrigger>
                      <TabsTrigger value="ieee">IEEE</TabsTrigger>
                    </TabsList>
                    <TabsContent value="bibtex" className="mt-4">
                      <div className="relative rounded-md bg-muted p-4">
                        <pre className="whitespace-pre-wrap break-all pr-6 font-mono text-xs">
                          {pub.bibtex}
                        </pre>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="absolute right-2 top-2 h-6 w-6"
                          onClick={() => handleCopy(pub.bibtex, "bibtex")}
                        >
                          {copiedMode === "bibtex" ? (
                            <Check className="h-3 w-3" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </Button>
                      </div>
                    </TabsContent>
                    <TabsContent value="ieee" className="mt-4">
                      <div className="relative rounded-md bg-muted p-4">
                        <p className="pr-6 text-sm">{pub.ieee}</p>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="absolute right-2 top-2 h-6 w-6"
                          onClick={() => handleCopy(pub.ieee, "ieee")}
                        >
                          {copiedMode === "ieee" ? (
                            <Check className="h-3 w-3" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </Button>
                      </div>
                    </TabsContent>
                  </Tabs>
                </DialogContent>
              </Dialog>

              {pub.link && (
                <a
                  href={pub.link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-7 items-center gap-0.5 rounded border border-border bg-background/80 px-2 font-mono text-[10px] text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
                >
                  DOI
                  <ArrowUpRight className="size-3" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export default function Publications() {
  const search = useSearch();
  const queryNodeId = useMemo(() => {
    const params = new URLSearchParams(search);
    return params.get("node");
  }, [search]);

  const [activeNodeFilter, setActiveNodeFilter] = useState<string | null>(queryNodeId);
  const [activeType, setActiveType] = useState<"all" | PublicationItem["type"]>("all");
  const [keyword, setKeyword] = useState("");

  useEffect(() => {
    setActiveNodeFilter(queryNodeId);
  }, [queryNodeId]);

  const activeNode = activeNodeFilter ? getGraphNode(activeNodeFilter) : undefined;

  const filteredPublications = useMemo(() => {
    const base = activeNode ? getPublicationsForNode(activeNode.id) : publications;
    const q = keyword.trim().toLowerCase();

    return base.filter(pub => {
      if (activeType !== "all" && pub.type !== activeType) return false;
      if (!q) return true;
      return (
        pub.title.toLowerCase().includes(q) ||
        pub.journal.toLowerCase().includes(q) ||
        pub.authors.toLowerCase().includes(q) ||
        pub.year.includes(q)
      );
    });
  }, [activeNode, activeType, keyword]);

  const journalPapers = filteredPublications.filter(p => p.type === "journal");
  const conferencePapers = filteredPublications.filter(p => p.type === "conference");
  const workingPapers = filteredPublications.filter(p => p.type === "working");

  const typeTabs: Array<{ id: "all" | PublicationItem["type"]; label: string; count: number }> = [
    { id: "all", label: "All", count: publications.length },
    {
      id: "journal",
      label: "Journal",
      count: publications.filter(p => p.type === "journal").length,
    },
    {
      id: "conference",
      label: "Conference",
      count: publications.filter(p => p.type === "conference").length,
    },
    {
      id: "working",
      label: "Working",
      count: publications.filter(p => p.type === "working").length,
    },
  ];

  const nodeFilterChips = [
    ...researchInterests.map(d => ({ id: d.id, code: d.code, label: d.shortTitle })),
    ...projects.map(p => ({ id: p.id, code: p.code, label: p.shortTitle })),
  ];

  return (
    <main className="mx-auto max-w-5xl space-y-10 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
      {/* Header */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 pb-3">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            <BookOpen className="size-3.5 text-primary" />
            <span>Sheet 02 / Academic Publication Index</span>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-primary"
          >
            <Network className="size-3" />
            Back to Full Graph
          </Link>
        </div>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Publications</h2>
            <p className="max-w-xl text-sm text-muted-foreground sm:text-base">
              Peer-reviewed journal articles, conference proceedings, and working papers linked directly to their research domains and software systems.
            </p>
          </div>

          {/* Search input */}
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={keyword}
              onChange={e => setKeyword(e.target.value)}
              placeholder="Search title, venue, year..."
              className="h-9 w-full rounded-md border border-border bg-card/80 pl-8 pr-8 font-mono text-xs text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
            />
            {keyword && (
              <button
                type="button"
                onClick={() => setKeyword("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Active Subgraph Banner */}
        {activeNode && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-primary/40 bg-primary/10 px-3.5 py-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded bg-primary px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary-foreground">
                SUBGRAPH
              </span>
              <span className="font-medium text-foreground">
                {activeNode.code} · {activeNode.label}
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                ({filteredPublications.length}{" "}
                {filteredPublications.length === 1 ? "paper" : "papers"})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveNodeFilter(null)}
              className="inline-flex items-center gap-1 rounded border border-primary/30 bg-background/70 px-2 py-0.5 font-mono text-[10px] text-foreground transition-colors hover:border-primary"
            >
              <X className="size-3" />
              Clear Node
            </button>
          </div>
        )}

        {/* Type Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {typeTabs.map(tab => {
            const active = activeType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveType(tab.id)}
                className={cn(
                  "relative inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "border-primary/40 text-primary-foreground"
                    : "border-border/80 bg-card/70 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="pub-type-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-md bg-primary"
                  />
                )}
                <span>{tab.label}</span>
                <span className="font-mono text-[10px] opacity-80">{tab.count}</span>
              </button>
            );
          })}
        </div>

        {/* Graph Node Subgraph Chips */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-border/70 bg-card/55 p-2.5">
          <span className="mr-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            Graph Node:
          </span>
          {nodeFilterChips.map(chip => {
            const selected = activeNodeFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setActiveNodeFilter(selected ? null : chip.id)}
                className={cn(
                  "inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] transition-colors",
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border/70 bg-background/75 text-muted-foreground hover:border-primary/50 hover:text-foreground",
                )}
              >
                <span className="opacity-75">{chip.code}</span>
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Publication Groups */}
      <div className="space-y-10">
        {filteredPublications.length === 0 ? (
          <div className="drafting-card rounded-lg p-10 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
              No publications match the current subgraph filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveNodeFilter(null);
                setActiveType("all");
                setKeyword("");
              }}
              className="mt-3 rounded border border-border bg-card px-3 py-1.5 font-mono text-xs text-primary hover:border-primary"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <>
            {journalPapers.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between border-b border-border/70 pb-2">
                  <h3 className="text-base font-semibold tracking-tight">
                    Journal Articles
                  </h3>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {String(journalPapers.length).padStart(2, "0")}
                  </span>
                </div>
                <motion.div layout className="space-y-4">
                  <AnimatePresence mode="popLayout">
                    {journalPapers.map(pub => (
                      <PublicationCard
                        key={pub.id}
                        pub={pub}
                        isHighlighted={activeNodeFilter === pub.id}
                      />
                    ))}
                  </AnimatePresence>
                </motion.div>
              </section>
            )}

            {conferencePapers.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between border-b border-border/70 pb-2">
                  <h3 className="text-base font-semibold tracking-tight">
                    Conference Proceedings
                  </h3>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {String(conferencePapers.length).padStart(2, "0")}
                  </span>
                </div>
                <motion.div layout className="space-y-4">
                  <AnimatePresence mode="popLayout">
                    {conferencePapers.map(pub => (
                      <PublicationCard
                        key={pub.id}
                        pub={pub}
                        isHighlighted={activeNodeFilter === pub.id}
                      />
                    ))}
                  </AnimatePresence>
                </motion.div>
              </section>
            )}

            {workingPapers.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between border-b border-border/70 pb-2">
                  <h3 className="text-base font-semibold tracking-tight">
                    Working Papers
                  </h3>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {String(workingPapers.length).padStart(2, "0")}
                  </span>
                </div>
                <motion.div layout className="space-y-4">
                  <AnimatePresence mode="popLayout">
                    {workingPapers.map(pub => (
                      <PublicationCard
                        key={pub.id}
                        pub={pub}
                        isHighlighted={activeNodeFilter === pub.id}
                      />
                    ))}
                  </AnimatePresence>
                </motion.div>
              </section>
            )}
          </>
        )}
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pb-6 pt-6 font-mono text-[11px] text-muted-foreground">
        <span>&copy; {new Date().getFullYear()} Yihui Li</span>
        <span>Sheet 02 · {filteredPublications.length} Displayed Publication Nodes</span>
      </footer>
    </main>
  );
}
