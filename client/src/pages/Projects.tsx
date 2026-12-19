import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  getGraphNode,
  getProjectsForNode,
  getPublicationsForNode,
  projects,
  researchInterests,
  type DomainId,
  type ProjectItem,
} from "@/lib/data";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Cpu, Layers, Network, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearch } from "wouter";

function TechnicalSchematic({ project }: { project: ProjectItem }) {
  return (
    <div className="drafting-surface relative flex h-full min-h-48 flex-col justify-between bg-muted/35 p-4">
      <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Cpu className="size-3 text-graph-amber" />
          Hardware Prototype
        </span>
        <span>{project.code}</span>
      </div>

      {/* Minimal architectural blueprint diagram */}
      <svg
        viewBox="0 0 200 100"
        className="my-2 h-24 w-full text-foreground/70"
        aria-hidden="true"
      >
        <rect
          x="24"
          y="18"
          width="152"
          height="64"
          rx="4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="4 3"
          opacity="0.45"
        />
        <rect
          x="44"
          y="30"
          width="112"
          height="40"
          rx="3"
          fill="none"
          stroke="var(--graph-amber)"
          strokeWidth="1.4"
        />
        <line x1="12" y1="50" x2="44" y2="50" stroke="var(--primary)" strokeWidth="1" />
        <line x1="156" y1="50" x2="188" y2="50" stroke="var(--primary)" strokeWidth="1" />
        <circle cx="44" cy="50" r="3" fill="var(--graph-amber)" />
        <circle cx="156" cy="50" r="3" fill="var(--graph-amber)" />
        <circle cx="100" cy="50" r="10" fill="none" stroke="var(--primary)" strokeWidth="1.2" />
        <circle cx="100" cy="50" r="3" fill="var(--primary)" />
      </svg>

      <div className="grid grid-cols-2 gap-1.5 border-t border-border/70 pt-2 font-mono text-[9px] text-muted-foreground">
        {project.metrics.slice(0, 2).map(m => (
          <span key={m} className="truncate text-foreground/90">
            · {m}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Projects() {
  const search = useSearch();
  const queryNodeId = useMemo(() => {
    const params = new URLSearchParams(search);
    return params.get("node");
  }, [search]);

  const [activeDomain, setActiveDomain] = useState<DomainId | "all">(() => {
    if (queryNodeId && researchInterests.some(d => d.id === queryNodeId)) {
      return queryNodeId as DomainId;
    }
    return "all";
  });
  const [clearedQuery, setClearedQuery] = useState(false);
  const [detailProject, setDetailProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    setClearedQuery(false);
    if (queryNodeId && researchInterests.some(d => d.id === queryNodeId)) {
      setActiveDomain(queryNodeId as DomainId);
    } else if (!queryNodeId) {
      setActiveDomain("all");
    }
  }, [queryNodeId]);

  const effectiveNodeId = clearedQuery ? null : queryNodeId;
  const activeQueryNode = effectiveNodeId ? getGraphNode(effectiveNodeId) : undefined;

  const visibleProjects = useMemo(() => {
    if (activeQueryNode && activeQueryNode.kind !== "domain") {
      return getProjectsForNode(activeQueryNode.id);
    }
    if (activeDomain === "all") return projects;
    return projects.filter(p => p.domainIds.includes(activeDomain));
  }, [activeDomain, activeQueryNode]);

  const filterOptions: Array<{ id: DomainId | "all"; code: string; label: string }> = [
    { id: "all", code: "ALL", label: `All (${projects.length})` },
    ...researchInterests.map(d => ({
      id: d.id,
      code: d.code,
      label: d.shortTitle,
    })),
  ];

  const handleSelectDomain = (domainId: DomainId | "all") => {
    setClearedQuery(true);
    setActiveDomain(domainId);
  };

  return (
    <main className="mx-auto max-w-5xl space-y-10 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
      {/* Header */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 pb-3">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            <Layers className="size-3.5 text-primary" />
            <span>Sheet 01 / Research &amp; Engineering Systems</span>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-primary"
          >
            <Network className="size-3" />
            Back to Full Graph
          </Link>
        </div>

        <div className="space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Selected Projects</h2>
          <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
            Systems, algorithms, and physical prototypes bridging computational architecture, graph learning, and sustainable building performance.
          </p>
        </div>

        {/* Active Subgraph Context Banner (when navigated from another page/node) */}
        {activeQueryNode && activeQueryNode.kind !== "domain" && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-primary/40 bg-primary/10 px-3.5 py-2.5">
            <div className="flex items-center gap-2 text-xs">
              <span className="rounded bg-primary px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary-foreground">
                SUBGRAPH
              </span>
              <span className="font-medium text-foreground">
                Connected to {activeQueryNode.code} · {activeQueryNode.label}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setClearedQuery(true);
                setActiveDomain("all");
              }}
              className="inline-flex items-center gap-1 rounded border border-primary/30 bg-background/70 px-2 py-0.5 font-mono text-[10px] text-foreground transition-colors hover:border-primary"
            >
              <X className="size-3" />
              Show All
            </button>
          </div>
        )}

        {/* Domain Filter Tabs with shared layoutId indicator */}
        <div className="flex flex-wrap gap-1.5">
          {filterOptions.map(opt => {
            const isActive =
              !(activeQueryNode && activeQueryNode.kind !== "domain") &&
              activeDomain === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectDomain(opt.id)}
                className={cn(
                  "relative inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors",
                  isActive
                    ? "border-primary/40 text-primary-foreground"
                    : "border-border/80 bg-card/70 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="project-domain-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-md bg-primary"
                  />
                )}
                <span className="font-mono text-[10px] opacity-80">{opt.code}</span>
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Project Plates */}
      <motion.section layout className="grid gap-6">
        <AnimatePresence mode="popLayout">
          {visibleProjects.map(project => {
            const relatedPubs = getPublicationsForNode(project.id);
            const domainObjects = researchInterests.filter(d =>
              project.domainIds.includes(d.id),
            );
            const siblingProjects = projects.filter(p =>
              project.relatedProjectIds?.includes(p.id),
            );
            const isHighlighted = effectiveNodeId === project.id;

            return (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  "drafting-card group overflow-hidden rounded-lg",
                  isHighlighted && "border-primary ring-1 ring-primary/40",
                )}
              >
                <div className="flex flex-col md:flex-row">
                  {/* Text & Graph Context */}
                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div className="space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded border border-primary/35 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
                            {project.code}
                          </span>
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {project.period}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setDetailProject(project)}
                          className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground transition-colors hover:text-primary"
                        >
                          Inspect Plate
                          <ArrowUpRight className="size-3" />
                        </button>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold leading-snug text-foreground transition-colors group-hover:text-primary sm:text-xl">
                          <button
                            type="button"
                            onClick={() => setDetailProject(project)}
                            className="text-left"
                          >
                            {project.title}
                          </button>
                        </h3>
                        <p className="mt-1 text-xs font-medium text-primary/90">
                          {project.role}
                        </p>
                      </div>

                      {/* Quantified Highlights */}
                      <div className="flex flex-wrap gap-1.5">
                        {project.metrics.map(metric => (
                          <span
                            key={metric}
                            className="rounded border border-border bg-secondary/75 px-2 py-0.5 font-mono text-[10px] font-medium text-foreground"
                          >
                            {metric}
                          </span>
                        ))}
                      </div>

                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {project.description}
                      </p>
                    </div>

                    {/* Connected Graph Footer */}
                    <div className="mt-5 space-y-2.5 border-t border-border/60 pt-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="mr-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                          Graph Links:
                        </span>

                        {domainObjects.map(dom => (
                          <button
                            key={dom.id}
                            type="button"
                            onClick={() => handleSelectDomain(dom.id)}
                            className="rounded border border-border/80 bg-background/80 px-2 py-0.5 font-mono text-[10px] text-foreground transition-colors hover:border-primary/60 hover:text-primary"
                          >
                            {dom.code} · {dom.shortTitle}
                          </button>
                        ))}

                        {siblingProjects.map(sib => (
                          <button
                            key={sib.id}
                            type="button"
                            onClick={() => setDetailProject(sib)}
                            className="rounded border border-dashed border-border bg-background/60 px-2 py-0.5 font-mono text-[10px] text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                          >
                            ↔ {sib.code} {sib.shortTitle}
                          </button>
                        ))}

                        {relatedPubs.length > 0 && (
                          <Link
                            href={`/publications?node=${project.id}`}
                            className="inline-flex items-center gap-1 rounded border border-primary/35 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                          >
                            {relatedPubs.length}{" "}
                            {relatedPubs.length === 1 ? "Paper" : "Papers"}
                            <ArrowUpRight className="size-3" />
                          </Link>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {project.tags.map(tag => (
                          <span
                            key={tag}
                            className="font-mono text-[10px] text-muted-foreground/80"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Visual Plate */}
                  <div className="border-t border-border/70 md:w-64 md:shrink-0 md:border-l md:border-t-0">
                    {project.image ? (
                      <button
                        type="button"
                        onClick={() => setDetailProject(project)}
                        className="block h-48 w-full overflow-hidden bg-muted/20 md:h-full"
                        aria-label={`Inspect image for ${project.title}`}
                      >
                        <img
                          src={project.image}
                          alt={project.title}
                          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        />
                      </button>
                    ) : (
                      <TechnicalSchematic project={project} />
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.section>

      {/* Project Detail Lightbox / Plate Inspector */}
      <Dialog
        open={Boolean(detailProject)}
        onOpenChange={open => {
          if (!open) setDetailProject(null);
        }}
      >
        {detailProject && (
          <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
            <DialogHeader>
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-primary">
                <span>{detailProject.code}</span>
                <span>·</span>
                <span>{detailProject.period}</span>
              </div>
              <DialogTitle className="text-xl leading-snug">
                {detailProject.title}
              </DialogTitle>
              <DialogDescription className="text-xs font-medium text-primary/90">
                {detailProject.role}
              </DialogDescription>
            </DialogHeader>

            {detailProject.image && (
              <div className="overflow-hidden rounded-md border border-border bg-muted/20">
                <img
                  src={detailProject.image}
                  alt={detailProject.title}
                  className="max-h-72 w-full object-contain bg-background/60"
                />
              </div>
            )}

            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {detailProject.metrics.map(m => (
                  <span
                    key={m}
                    className="rounded border border-border bg-secondary px-2.5 py-1 font-mono text-[11px] font-medium"
                  >
                    {m}
                  </span>
                ))}
              </div>

              <p className="text-sm leading-relaxed text-muted-foreground">
                {detailProject.description}
              </p>

              {/* Connected Publications inside Dialog */}
              {(() => {
                const pubs = getPublicationsForNode(detailProject.id);
                if (pubs.length === 0) return null;
                return (
                  <div className="space-y-2 border-t border-border pt-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                        Connected Publications ({pubs.length})
                      </span>
                      <Link
                        href={`/publications?node=${detailProject.id}`}
                        onClick={() => setDetailProject(null)}
                        className="inline-flex items-center gap-1 font-mono text-[10px] text-primary hover:underline"
                      >
                        Open subgraph in Publications
                        <ArrowUpRight className="size-3" />
                      </Link>
                    </div>
                    <ul className="space-y-1.5">
                      {pubs.map(pub => (
                        <li
                          key={pub.id}
                          className="rounded border border-border/70 bg-muted/30 px-3 py-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] text-primary">
                              {pub.code} · {pub.journal} ({pub.year})
                            </span>
                            {pub.link && (
                              <a
                                href={pub.link}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-0.5 font-mono text-[10px] text-muted-foreground hover:text-primary"
                              >
                                DOI
                                <ArrowUpRight className="size-3" />
                              </a>
                            )}
                          </div>
                          <p className="mt-1 font-medium text-foreground">{pub.title}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })()}
            </div>
          </DialogContent>
        )}
      </Dialog>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pb-6 pt-6 font-mono text-[11px] text-muted-foreground">
        <span>&copy; {new Date().getFullYear()} Yihui Li</span>
        <span>Sheet 01 · {visibleProjects.length} Active Project Nodes</span>
      </footer>
    </main>
  );
}
