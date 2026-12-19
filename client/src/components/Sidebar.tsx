import {
  knowledgeGraph,
  personalInfo,
  projects,
  publications,
  travelStats,
} from "@/lib/data";
import { cn } from "@/lib/utils";
import { useTheme } from "@/contexts/ThemeContext";
import { motion } from "framer-motion";
import {
  FileText,
  Github,
  Mail,
  MapPin,
  Moon,
  Sun,
} from "lucide-react";
import { Link, useLocation } from "wouter";

const navItems = [
  {
    code: "00",
    name: "Graph & About",
    shortName: "Graph",
    href: "/",
    count: `${knowledgeGraph.nodes.length}N`,
  },
  {
    code: "01",
    name: "Projects",
    shortName: "Projects",
    href: "/projects",
    count: String(projects.length).padStart(2, "0"),
  },
  {
    code: "02",
    name: "Publications",
    shortName: "Papers",
    href: "/publications",
    count: String(publications.length).padStart(2, "0"),
  },
  {
    code: "03",
    name: "Travel Archive",
    shortName: "Travel",
    href: "/travel",
    count: `${travelStats.countries}C`,
  },
];

export function Sidebar() {
  const { theme, toggleTheme } = useTheme();
  const [location] = useLocation();

  const handleToggleTheme = () => {
    toggleTheme?.();
  };

  return (
    <aside className="sticky top-0 z-30 flex w-full flex-col justify-between border-b border-border/80 bg-background/85 backdrop-blur-xl lg:fixed lg:inset-y-0 lg:left-0 lg:h-screen lg:w-[300px] lg:border-b-0 lg:border-r">
      {/* Top Title Block */}
      <div className="p-4 lg:p-7">
        {/* Coordinate header bar (desktop) */}
        <div className="mb-5 hidden items-center justify-between border-b border-border/70 pb-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground lg:flex">
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-primary" />
            ARCH × AI
          </span>
          <span>THU · UCB</span>
        </div>

        {/* Identity */}
        <div className="flex items-center justify-between gap-3 lg:block lg:space-y-4">
          <div className="flex items-center gap-3.5 lg:block lg:space-y-4">
            <Link href="/" className="group relative block size-12 shrink-0 lg:size-20">
              <span className="absolute -inset-1 rounded-full border border-dashed border-primary/40 transition-transform duration-500 group-hover:rotate-45" />
              <div className="relative size-full overflow-hidden rounded-full border border-border bg-muted">
                <img
                  src={personalInfo.avatar}
                  alt={personalInfo.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            </Link>

            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight lg:text-2xl">
                {personalInfo.name}
              </h1>
              <p className="text-xs font-medium text-primary lg:mt-1 lg:text-sm">
                {personalInfo.title}
              </p>
              <p className="hidden text-xs text-muted-foreground lg:mt-0.5 lg:block">
                {personalInfo.institution}
              </p>
              <p className="hidden font-mono text-[10px] text-muted-foreground/80 lg:mt-1 lg:block">
                {personalInfo.visiting}
              </p>
            </div>
          </div>

          {/* Mobile quick actions */}
          <div className="flex items-center gap-1.5 lg:hidden">
            <a
              href={personalInfo.resumeUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Resume PDF"
              className="flex h-8 items-center gap-1 rounded-md border border-border bg-card/70 px-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              <FileText className="size-3.5" />
              CV
            </a>
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="flex size-8 items-center justify-center rounded-md border border-border bg-card/70 text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              {theme === "dark" ? (
                <Sun className="size-4" />
              ) : (
                <Moon className="size-4" />
              )}
            </button>
          </div>
        </div>

        {/* Topological Navigation Spine */}
        <nav
          aria-label="Primary navigation"
          className="mt-3.5 flex items-center gap-1 overflow-x-auto pb-0.5 lg:mt-8 lg:block lg:space-y-1.5 lg:overflow-visible lg:pb-0"
        >
          <p className="mb-2.5 hidden font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground/80 lg:block">
            Topology Spine
          </p>

          <div className="relative flex w-full gap-1 lg:block lg:space-y-1">
            {/* Vertical graph rail on desktop */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-4 left-[15px] top-4 hidden w-px bg-border lg:block"
            />

            {navItems.map(item => {
              const isActive =
                item.href === "/"
                  ? location === "/"
                  : location.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group relative flex shrink-0 items-center justify-between rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors lg:w-full lg:py-2 lg:pl-2.5 lg:pr-3 lg:text-sm",
                    isActive
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="spine-active-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-md border border-primary/30 bg-primary/10"
                    />
                  )}

                  <span className="flex items-center gap-2.5">
                    {/* Node dot */}
                    <span className="relative hidden size-3 items-center justify-center lg:flex">
                      {isActive && (
                        <span className="absolute size-3 animate-ping rounded-full bg-primary/30" />
                      )}
                      <span
                        className={cn(
                          "relative size-2 rounded-full border transition-all duration-200",
                          isActive
                            ? "scale-110 border-primary bg-primary"
                            : "border-muted-foreground/60 bg-background group-hover:border-primary",
                        )}
                      />
                    </span>

                    <span className="font-mono text-[10px] text-muted-foreground/75">
                      {item.code}
                    </span>
                    <span className="hidden lg:inline">{item.name}</span>
                    <span className="lg:hidden">{item.shortName}</span>
                  </span>

                  <span
                    className={cn(
                      "ml-2 hidden rounded px-1.5 py-0.5 font-mono text-[10px] transition-colors lg:inline-block",
                      isActive
                        ? "bg-primary/15 text-primary"
                        : "bg-muted/70 text-muted-foreground group-hover:text-foreground",
                    )}
                  >
                    {item.count}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Bottom Contact & Viewport Switch (Desktop) */}
      <div className="hidden border-t border-border/70 p-7 lg:block">
        <div className="space-y-2.5 text-xs text-muted-foreground">
          <a
            href={`mailto:${personalInfo.email}`}
            className="flex items-center gap-2.5 transition-colors hover:text-primary"
          >
            <Mail className="size-3.5 shrink-0" />
            <span className="truncate font-mono text-[11px]">{personalInfo.email}</span>
          </a>
          <div className="flex items-center gap-2.5">
            <MapPin className="size-3.5 shrink-0" />
            <span className="truncate">{personalInfo.location}</span>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <a
              href={personalInfo.github}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded border border-border/80 bg-card/60 px-2.5 py-1 font-mono text-[11px] transition-colors hover:border-primary/50 hover:text-primary"
            >
              <Github className="size-3.5" />
              GitHub
            </a>
            <a
              href={personalInfo.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded border border-border/80 bg-card/60 px-2.5 py-1 font-mono text-[11px] transition-colors hover:border-primary/50 hover:text-primary"
            >
              <FileText className="size-3.5" />
              CV / PDF
            </a>
          </div>
        </div>

        <button
          type="button"
          onClick={handleToggleTheme}
          className="mt-5 flex w-full items-center justify-between rounded-md border border-border/80 bg-card/70 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
        >
          <span>{theme === "dark" ? "CAD · Dark Mode" : "Vellum · Light Mode"}</span>
          {theme === "dark" ? (
            <Sun className="size-3.5 text-primary" />
          ) : (
            <Moon className="size-3.5 text-primary" />
          )}
        </button>
      </div>
    </aside>
  );
}
