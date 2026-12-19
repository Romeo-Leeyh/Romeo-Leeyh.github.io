import { ResearchGraph } from "@/components/ResearchGraph";
import {
  academicLeadership,
  awards,
  education,
  getProjectsForNode,
  getPublicationsForNode,
  personalInfo,
  projects,
  publications,
  researchInterests,
} from "@/lib/data";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { ArrowUpRight, FileText, Focus } from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "wouter";

const DOMAIN_ACCENT_STYLES = {
  primary: {
    bar: "bg-primary",
    badge: "border-primary/35 bg-primary/10 text-primary",
    ring: "hover:border-primary/50",
  },
  cyan: {
    bar: "bg-graph-cyan",
    badge: "border-graph-cyan/35 bg-graph-cyan/10 text-graph-cyan",
    ring: "hover:border-graph-cyan/50",
  },
  amber: {
    bar: "bg-graph-amber",
    badge: "border-graph-amber/35 bg-graph-amber/10 text-graph-amber",
    ring: "hover:border-graph-amber/50",
  },
};

export default function Home() {
  const [selectedGraphNode, setSelectedGraphNode] = useState<string | null>("proj-moosas");
  const graphSectionRef = useRef<HTMLElement>(null);

  const focusDomainInGraph = (domainId: string) => {
    setSelectedGraphNode(domainId);
    graphSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <main className="mx-auto max-w-6xl space-y-16 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
      {/* Hero Header */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 pb-3">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            <span className="inline-block size-1.5 rounded-full bg-primary" />
            <span>Sheet 00 / Spatial Graph Portfolio</span>
          </div>
          <span className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground">
            {personalInfo.coordinates}
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.85fr)] lg:items-end">
          <div className="space-y-4">
            <h2 className="text-3xl font-bold leading-[1.12] tracking-tight sm:text-4xl lg:text-[2.65rem]">
              Bridging <span className="text-primary">Architectural Geometry</span>,{" "}
              Spatial Graphs &amp; AI Reasoning.
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {personalInfo.bio}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 lg:justify-end">
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-2 font-mono text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Projects ({projects.length})
              <ArrowUpRight className="size-3.5" />
            </Link>
            <Link
              href="/publications"
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card/80 px-3.5 py-2 font-mono text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
            >
              Publications ({publications.length})
              <ArrowUpRight className="size-3.5" />
            </Link>
            <a
              href={personalInfo.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card/80 px-3.5 py-2 font-mono text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              <FileText className="size-3.5" />
              CV / PDF
            </a>
          </div>
        </div>
      </section>

      {/* Core Interactive Heterogeneous Research Graph */}
      <section ref={graphSectionRef} id="graph" className="space-y-3 scroll-mt-10">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="tech-label">01 / Interactive Knowledge Topology</p>
            <h3 className="mt-0.5 text-xl font-semibold tracking-tight sm:text-2xl">
              Research &amp; Systems
            </h3>
          </div>
          <p className="font-mono text-[10px] text-muted-foreground">
            Select any node to trace upstream domains &amp; downstream papers
          </p>
        </div>

        <ResearchGraph
          externalSelectedId={selectedGraphNode}
          onSelectNode={setSelectedGraphNode}
        />
      </section>

      {/* Research Pillars (Bidirectionally linked with Graph) */}
      <section id="research" className="space-y-6">
        <div className="flex items-end justify-between gap-4 border-b border-border/70 pb-3">
          <div>
            <p className="tech-label">02 / Research Domains</p>
            <h3 className="mt-0.5 text-xl font-semibold tracking-tight sm:text-2xl">
              Three Coupled Directions
            </h3>
          </div>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground sm:inline">
            Click to focus subgraph
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {researchInterests.map((domain, index) => {
            const styles = DOMAIN_ACCENT_STYLES[domain.accent];
            const relatedProjects = getProjectsForNode(domain.id);
            const relatedPubs = getPublicationsForNode(domain.id);

            return (
              <motion.article
                key={domain.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.4,
                  delay: index * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={cn(
                  "drafting-card group flex flex-col justify-between rounded-lg p-5",
                  styles.ring,
                )}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
                        styles.badge,
                      )}
                    >
                      {domain.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => focusDomainInGraph(domain.id)}
                      className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground transition-colors hover:text-primary"
                    >
                      <Focus className="size-3" />
                      Focus Graph
                    </button>
                  </div>

                  <h4 className="text-base font-semibold leading-snug text-foreground">
                    {domain.title}
                  </h4>

                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {domain.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {domain.keywords.map(kw => (
                      <span
                        key={kw}
                        className="rounded border border-border/70 bg-background/70 px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-3 font-mono text-[11px]">
                  <Link
                    href={`/projects?node=${domain.id}`}
                    className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-primary"
                  >
                    {relatedProjects.length} Projects
                    <ArrowUpRight className="size-3" />
                  </Link>
                  <Link
                    href={`/publications?node=${domain.id}`}
                    className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-primary"
                  >
                    {relatedPubs.length} Papers
                    <ArrowUpRight className="size-3" />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* Education & Honors Architectural Timeline */}
      <section id="background" className="grid gap-10 lg:grid-cols-2">
        {/* Education Spine */}
        <div className="space-y-5">
          <div className="border-b border-border/70 pb-3">
            <p className="tech-label">03 / Academic Trajectory</p>
            <h3 className="mt-0.5 text-xl font-semibold tracking-tight">Education</h3>
          </div>

          <div className="relative space-y-5 pl-6">
            <span
              aria-hidden="true"
              className="absolute bottom-2 left-[7px] top-2 w-px bg-border"
            />
            {education.map((edu, index) => (
              <motion.div
                key={edu.degree}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.35, delay: index * 0.08 }}
                className="drafting-card relative rounded-md p-4"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[22px] top-5 size-2.5 rounded-full border-2 border-primary bg-background"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-foreground">{edu.degree}</h4>
                  <span className="font-mono text-[10px] text-primary">{edu.year}</span>
                </div>
                <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                  {edu.school}
                </p>
                {edu.details && (
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground/90">
                    {edu.details}
                  </p>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Honors & Leadership */}
        <div className="space-y-8">
          <div className="space-y-5">
            <div className="border-b border-border/70 pb-3">
              <p className="tech-label">04 / Recognition</p>
              <h3 className="mt-0.5 text-xl font-semibold tracking-tight">
                Honors &amp; Awards
              </h3>
            </div>

            <ul className="divide-y divide-border/60 rounded-lg border border-border/75 bg-card/75">
              {awards.map((award, index) => (
                <motion.li
                  key={award.name}
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.3, delay: index * 0.04 }}
                  className="flex items-start justify-between gap-4 px-4 py-3 text-sm"
                >
                  <span className="flex items-start gap-2.5 text-foreground/90">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary/70" />
                    <span>{award.name}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                    {award.year}
                  </span>
                </motion.li>
              ))}
            </ul>
          </div>

          <div className="space-y-5">
            <div className="border-b border-border/70 pb-3">
              <p className="tech-label">05 / Community</p>
              <h3 className="mt-0.5 text-xl font-semibold tracking-tight">
                Academic Leadership
              </h3>
            </div>

            <div className="space-y-3">
              {academicLeadership.map(item => (
                <div
                  key={item.title}
                  className="drafting-card rounded-md p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-foreground">{item.title}</h4>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {item.period}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-primary">{item.role}</p>
                  <p className="mt-1.5 text-xs text-muted-foreground">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pb-6 pt-6 font-mono text-[11px] text-muted-foreground">
        <span>&copy; {new Date().getFullYear()} Yihui Li</span>
        <span>Architecture × Spatial Graph Intelligence</span>
      </footer>
    </main>
  );
}
