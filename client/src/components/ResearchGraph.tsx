import {
  getDirectNeighbors,
  getGraphNode,
  getSemanticSubgraph,
  knowledgeGraph,
  projects,
  publications,
  researchInterests,
  type GraphEdge,
  type GraphNode,
} from "@/lib/data";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Copy,
  Layers,
  Network,
  RotateCcw,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";

interface NodeLayout {
  x: number;
  y: number;
  width: number;
  height: number;
}

const CANVAS_WIDTH = 960;
const CANVAS_HEIGHT = 600;

// Publication ids ordered to minimize edge crossings against their parent projects.
const ORDERED_PUBLICATION_IDS = [
  "pub-buildenv2026",
  "pub-ishvac2025",
  "pub-iaqvec2026",
  "pub-archintel2022",
  "pub-bs2025-crossscale",
  "pub-autcon2026",
  "pub-aei2026",
  "pub-bs2025-objidf",
  "pub-war2025",
  "pub-acadia2024",
  "pub-buildsim2025-pecs",
  "pub-asim2024",
  "pub-cie2025",
];

const NODE_LAYOUTS: Record<string, NodeLayout> = {
  // Column A: Research Domains
  "dom-graph": { x: 138, y: 136, width: 224, height: 76 },
  "dom-genai": { x: 138, y: 300, width: 224, height: 76 },
  "dom-systems": { x: 138, y: 464, width: 224, height: 76 },

  // Column B: Projects
  "proj-tanzhen": { x: 468, y: 98, width: 216, height: 60 },
  "proj-moosas": { x: 468, y: 200, width: 216, height: 60 },
  "proj-moosasqa": { x: 468, y: 302, width: 216, height: 60 },
  "proj-workstation": { x: 468, y: 404, width: 216, height: 60 },
  "proj-wearable": { x: 468, y: 506, width: 216, height: 60 },

  // Column C: Publications
  ...Object.fromEntries(
    ORDERED_PUBLICATION_IDS.map((id, idx) => [
      id,
      {
        x: 804,
        y: 52 + idx * 41.2,
        width: 268,
        height: 31,
      },
    ]),
  ),
};

const ACCENT_STROKE: Record<GraphNode["accent"], string> = {
  primary: "var(--primary)",
  cyan: "var(--graph-cyan)",
  amber: "var(--graph-amber)",
};

const ACCENT_BADGE_CLASS: Record<GraphNode["accent"], string> = {
  primary: "border-primary/40 bg-primary/10 text-primary",
  cyan: "border-graph-cyan/40 bg-graph-cyan/10 text-graph-cyan",
  amber: "border-graph-amber/40 bg-graph-amber/10 text-graph-amber",
};

function buildEdgePath(edge: GraphEdge): string {
  const src = NODE_LAYOUTS[edge.source];
  const tgt = NODE_LAYOUTS[edge.target];
  if (!src || !tgt) return "";

  if (Math.abs(src.x - tgt.x) < 10) {
    const startX = src.x - src.width / 2;
    const endX = tgt.x - tgt.width / 2;
    const midY = (src.y + tgt.y) / 2;
    return `M ${startX} ${src.y} Q ${startX - 46} ${midY} ${endX} ${tgt.y}`;
  }

  const leftToRight = src.x < tgt.x;
  const x1 = leftToRight ? src.x + src.width / 2 : src.x - src.width / 2;
  const x2 = leftToRight ? tgt.x - tgt.width / 2 : tgt.x + tgt.width / 2;
  const dx = Math.abs(x2 - x1) * 0.48;
  const cx1 = leftToRight ? x1 + dx : x1 - dx;
  const cx2 = leftToRight ? x2 - dx : x2 + dx;
  return `M ${x1} ${src.y} C ${cx1} ${src.y}, ${cx2} ${tgt.y}, ${x2} ${tgt.y}`;
}

const COLUMN_AXES = [
  { code: "A", label: "Research Domains", x: 138 },
  { code: "B", label: "Projects", x: 468 },
  { code: "C", label: "Publications", x: 804 },
];

interface ResearchGraphProps {
  externalSelectedId?: string | null;
  onSelectNode?: (nodeId: string | null) => void;
}

export function ResearchGraph({
  externalSelectedId,
  onSelectNode,
}: ResearchGraphProps) {
  const [, setLocation] = useLocation();
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>("proj-moosas");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [showConvexOverlay, setShowConvexOverlay] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedId = externalSelectedId !== undefined ? externalSelectedId : internalSelectedId;
  const focusId = hoveredId ?? selectedId;

  const setSelected = (id: string | null) => {
    setInternalSelectedId(id);
    onSelectNode?.(id);
  };

  const { activeNodeIds, activeEdgeIds } = useMemo(
    () =>
      focusId
        ? getSemanticSubgraph(focusId)
        : { activeNodeIds: new Set<string>(), activeEdgeIds: new Set<string>() },
    [focusId],
  );

  const inspectedNode = selectedId ? getGraphNode(selectedId) : undefined;

  const directNeighbors = useMemo(() => {
    if (!inspectedNode) return [];
    const { neighborIds } = getDirectNeighbors(inspectedNode.id);
    const kindOrder: Record<GraphNode["kind"], number> = {
      domain: 0,
      project: 1,
      publication: 2,
    };
    return Array.from(neighborIds)
      .map(id => getGraphNode(id))
      .filter((n): n is GraphNode => Boolean(n))
      .sort((a, b) => kindOrder[a.kind] - kindOrder[b.kind]);
  }, [inspectedNode]);

  const handleCopyBibtex = (node: GraphNode) => {
    if (!node.bibtex) return;
    navigator.clipboard.writeText(node.bibtex);
    setCopiedId(node.id);
    toast.success("BibTeX copied to clipboard");
    setTimeout(() => setCopiedId(null), 1800);
  };

  const quickFocusPresets: Array<{ id: string | null; label: string; code: string }> = [
    { id: null, label: "All Network", code: "ALL" },
    ...researchInterests.map(d => ({ id: d.id, label: d.shortTitle, code: d.code })),
  ];

  const isAllMode = focusId === null;

  return (
    <div className="drafting-card overflow-hidden rounded-lg">
      {/* Top Drafting Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 bg-card/90 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="flex size-7 items-center justify-center rounded border border-primary/30 bg-primary/10 text-primary">
            <Network className="size-3.5" />
          </span>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              Heterogeneous Knowledge Graph · G = (V, E)
            </p>
            <p className="text-xs font-medium text-foreground">
              {knowledgeGraph.nodes.length} Nodes · {knowledgeGraph.edges.length} Semantic Edges — Hover to propagate, click to inspect
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowConvexOverlay(v => !v)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors",
              showConvexOverlay
                ? "border-primary/40 bg-primary/10 text-primary"
                : "border-border bg-background/60 text-muted-foreground hover:text-foreground",
            )}
          >
            <Layers className="size-3" />
            Convex Grid
          </button>

          <button
            type="button"
            onClick={() => {
              setHoveredId(null);
              setSelected(null);
            }}
            className="inline-flex items-center gap-1 rounded border border-border bg-background/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            title="Show full graph"
          >
            <RotateCcw className="size-3" />
            Reset
          </button>
        </div>
      </div>

      {/* Subgraph Quick Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-border/60 bg-muted/30 px-4 py-2 sm:px-5">
        <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          Focus Subgraph:
        </span>
        {quickFocusPresets.map(preset => {
          const active = selectedId === preset.id;
          return (
            <button
              key={preset.code}
              type="button"
              onClick={() => setSelected(preset.id)}
              onMouseEnter={() => {
                if (preset.id) setHoveredId(preset.id);
              }}
              onMouseLeave={() => setHoveredId(null)}
              className={cn(
                "relative inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] font-medium transition-all",
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border/70 bg-card/70 text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              <span className="font-mono text-[9px] opacity-80">{preset.code}</span>
              <span>{preset.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Interactive SVG Graph Canvas */}
      <div className="drafting-surface relative overflow-x-auto bg-background/55">
        <div className="min-w-[640px] p-2.5 sm:p-4">
          <svg
            viewBox={`0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`}
            className="h-auto w-full select-none"
            role="img"
            aria-label="Interactive heterogeneous knowledge graph connecting research domains, projects, and publications"
          >
            <defs>
              <filter id="node-glow" x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Architectural Convex Partition Overlay */}
            {showConvexOverlay && (
              <g opacity="0.22" className="pointer-events-none">
                <polygon
                  points="18,62 262,62 288,216 18,216"
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="0.8"
                  strokeDasharray="3 5"
                />
                <polygon
                  points="18,224 288,224 262,378 18,378"
                  fill="none"
                  stroke="var(--graph-cyan)"
                  strokeWidth="0.8"
                  strokeDasharray="3 5"
                />
                <polygon
                  points="18,386 262,386 288,544 18,544"
                  fill="none"
                  stroke="var(--graph-amber)"
                  strokeWidth="0.8"
                  strokeDasharray="3 5"
                />
                <polygon
                  points="344,54 590,54 606,554 344,554"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.65"
                  strokeDasharray="2 6"
                  className="text-muted-foreground"
                />
              </g>
            )}

            {/* Vertical Architectural Axis Guides */}
            {COLUMN_AXES.map(axis => (
              <g key={axis.code} className="pointer-events-none">
                <line
                  x1={axis.x}
                  y1={28}
                  x2={axis.x}
                  y2={CANVAS_HEIGHT - 12}
                  stroke="currentColor"
                  strokeWidth="0.75"
                  strokeDasharray="2 6"
                  className="text-border"
                />
                <circle
                  cx={axis.x - 56}
                  cy={16}
                  r={9}
                  fill="var(--card)"
                  stroke="var(--border)"
                  strokeWidth="1"
                />
                <text
                  x={axis.x - 56}
                  y={19.5}
                  textAnchor="middle"
                  className="fill-muted-foreground font-mono text-[9px] font-semibold"
                >
                  {axis.code}
                </text>
                <text
                  x={axis.x - 41}
                  y={19.5}
                  className="fill-muted-foreground font-mono text-[9px] uppercase tracking-[0.14em]"
                >
                  {axis.label}
                </text>
              </g>
            ))}

            {/* Semantic Edges */}
            <g>
              {knowledgeGraph.edges.map((edge, edgeIdx) => {
                const pathD = buildEdgePath(edge);
                if (!pathD) return null;

                const isActive = isAllMode || activeEdgeIds.has(edge.id);
                const sourceNode = getGraphNode(edge.source);
                const targetNode = getGraphNode(edge.target);
                const strokeColor =
                  targetNode
                    ? ACCENT_STROKE[targetNode.accent]
                    : sourceNode
                      ? ACCENT_STROKE[sourceNode.accent]
                      : "var(--primary)";

                return (
                  <g key={edge.id}>
                    <path
                      d={pathD}
                      fill="none"
                      stroke={isActive ? strokeColor : "var(--border)"}
                      strokeWidth={isActive ? (isAllMode ? 1.3 : 1.95) : 0.9}
                      strokeDasharray={edge.kind === "extends" ? "4 4" : undefined}
                      opacity={isActive ? (isAllMode ? 0.58 : 0.92) : 0.14}
                      className="transition-all duration-300"
                    />

                    {/* GNN Message Passing Signal Pulse on Active Focused Edges */}
                    {!isAllMode && isActive && (
                      <>
                        <path
                          d={pathD}
                          fill="none"
                          stroke={strokeColor}
                          strokeWidth={2.2}
                          strokeDasharray="6 22"
                          opacity={0.75}
                          className="animate-edge-flow"
                        />
                        <circle
                          r={2.8}
                          fill={strokeColor}
                          filter="url(#node-glow)"
                          opacity={0.95}
                        >
                          <animateMotion
                            dur={`${1.6 + (edgeIdx % 5) * 0.25}s`}
                            repeatCount="indefinite"
                            path={pathD}
                          />
                        </circle>
                      </>
                    )}
                  </g>
                );
              })}
            </g>

            {/* Interactive Graph Nodes */}
            <g>
              {knowledgeGraph.nodes.map(node => {
                const layout = NODE_LAYOUTS[node.id];
                if (!layout) return null;

                const isFocused = focusId === node.id;
                const isSelected = selectedId === node.id;
                const isConnected = isAllMode || activeNodeIds.has(node.id);
                const strokeColor = ACCENT_STROKE[node.accent];
                const left = layout.x - layout.width / 2;
                const top = layout.y - layout.height / 2;
                const isCompact = node.kind === "publication";

                return (
                  <g
                    key={node.id}
                    transform={`translate(${left}, ${top})`}
                    onClick={() => setSelected(node.id)}
                    onMouseEnter={() => setHoveredId(node.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={e => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelected(node.id);
                      }
                    }}
                    aria-label={`${node.code} ${node.label}`}
                    style={{ cursor: "pointer" }}
                    opacity={isConnected ? 1 : 0.22}
                    className="transition-opacity duration-300 focus:outline-none"
                  >
                    {/* Focus Halo */}
                    {(isFocused || isSelected) && (
                      <rect
                        x={-3}
                        y={-3}
                        width={layout.width + 6}
                        height={layout.height + 6}
                        rx={isCompact ? 5 : 8}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth={1.5}
                        strokeDasharray="4 3"
                        opacity={0.85}
                      />
                    )}

                    {/* Node Body */}
                    <rect
                      x={0}
                      y={0}
                      width={layout.width}
                      height={layout.height}
                      rx={isCompact ? 4 : 6}
                      fill="var(--card)"
                      stroke={
                        isFocused || isSelected
                          ? strokeColor
                          : isConnected
                            ? strokeColor
                            : "var(--border)"
                      }
                      strokeWidth={isFocused || isSelected ? 1.8 : 1}
                      strokeOpacity={isFocused || isSelected ? 1 : isAllMode ? 0.55 : 0.85}
                    />

                    {/* Accent Left Spine */}
                    <rect
                      x={0}
                      y={isCompact ? 4 : 6}
                      width={3}
                      height={layout.height - (isCompact ? 8 : 12)}
                      rx={1.5}
                      fill={strokeColor}
                      opacity={isFocused || isSelected ? 1 : 0.75}
                    />

                    {/* Connection Ports */}
                    {node.kind !== "domain" && (
                      <circle
                        cx={0}
                        cy={layout.height / 2}
                        r={isFocused ? 3.5 : 2.5}
                        fill="var(--card)"
                        stroke={strokeColor}
                        strokeWidth={1.5}
                      />
                    )}
                    {node.kind !== "publication" && (
                      <circle
                        cx={layout.width}
                        cy={layout.height / 2}
                        r={isFocused ? 3.5 : 2.5}
                        fill={isFocused ? strokeColor : "var(--card)"}
                        stroke={strokeColor}
                        strokeWidth={1.5}
                      />
                    )}

                    {/* Node Typography */}
                    {isCompact ? (
                      <>
                        <text
                          x={11}
                          y={19.5}
                          className="font-mono text-[8.5px] font-semibold"
                          fill={strokeColor}
                        >
                          {node.code}
                        </text>
                        <text
                          x={40}
                          y={19.5}
                          className="fill-foreground text-[10.5px] font-medium"
                        >
                          {node.label.length > 36 ? `${node.label.slice(0, 35)}…` : node.label}
                        </text>
                      </>
                    ) : (
                      <>
                        <text
                          x={13}
                          y={18}
                          className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em]"
                          fill={strokeColor}
                        >
                          {node.code} · {node.kind}
                        </text>
                        <text
                          x={13}
                          y={37}
                          className="fill-foreground text-[12.5px] font-semibold"
                        >
                          {node.label}
                        </text>
                        <text
                          x={13}
                          y={layout.height - 11}
                          className="fill-muted-foreground font-mono text-[9px]"
                        >
                          {node.subtitle.length > 33
                            ? `${node.subtitle.slice(0, 32)}…`
                            : node.subtitle}
                        </text>
                      </>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>
        </div>
      </div>

      {/* Interactive Node Inspector Drawer */}
      <div className="border-t border-border/80 bg-card/95 px-4 py-4 sm:px-6 sm:py-5">
        <AnimatePresence mode="wait">
          {inspectedNode ? (
            <motion.div
              key={inspectedNode.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]"
            >
              {/* Left: Node Specification */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
                      ACCENT_BADGE_CLASS[inspectedNode.accent],
                    )}
                  >
                    {inspectedNode.code} · {inspectedNode.kind}
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {inspectedNode.subtitle}
                  </span>
                </div>

                <h3 className="text-lg font-semibold leading-snug text-foreground sm:text-xl">
                  {inspectedNode.kind === "publication"
                    ? inspectedNode.summary
                    : inspectedNode.label}
                </h3>

                {inspectedNode.kind !== "publication" && (
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {inspectedNode.summary}
                  </p>
                )}

                {inspectedNode.metrics && inspectedNode.metrics.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {inspectedNode.metrics.map(metric => (
                      <span
                        key={metric}
                        className="rounded border border-border bg-secondary/70 px-2 py-0.5 font-mono text-[10px] font-medium text-foreground"
                      >
                        {metric}
                      </span>
                    ))}
                  </div>
                )}

                {/* Inspector Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setLocation(inspectedNode.href)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 font-mono text-[11px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    Explore in {inspectedNode.kind === "publication" ? "Publications" : "Projects"}
                    <ArrowUpRight className="size-3.5" />
                  </button>

                  {inspectedNode.kind === "domain" && (
                    <button
                      type="button"
                      onClick={() => setLocation(`/publications?node=${inspectedNode.id}`)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background/80 px-3 py-1.5 font-mono text-[11px] text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                    >
                      Domain Papers
                      <ArrowUpRight className="size-3.5" />
                    </button>
                  )}

                  {inspectedNode.kind === "project" && (
                    <button
                      type="button"
                      onClick={() => setLocation(`/publications?node=${inspectedNode.id}`)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background/80 px-3 py-1.5 font-mono text-[11px] text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                    >
                      Related Papers
                      <ArrowUpRight className="size-3.5" />
                    </button>
                  )}

                  {inspectedNode.bibtex && (
                    <button
                      type="button"
                      onClick={() => handleCopyBibtex(inspectedNode)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background/80 px-3 py-1.5 font-mono text-[11px] text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                    >
                      {copiedId === inspectedNode.id ? (
                        <Check className="size-3.5 text-primary" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                      Copy BibTeX
                    </button>
                  )}

                  {inspectedNode.externalUrl && (
                    <a
                      href={inspectedNode.externalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-md border border-border bg-background/80 px-3 py-1.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                    >
                      DOI
                      <ArrowUpRight className="size-3.5" />
                    </a>
                  )}
                </div>
              </div>

              {/* Right: Connected Graph Neighbors */}
              <div className="rounded-md border border-border/70 bg-background/60 p-3.5">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                    Connected Nodes ({directNeighbors.length})
                  </span>
                  <span className="font-mono text-[9px] text-muted-foreground/75">
                    Click to traverse
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {directNeighbors.map(neighbor => (
                    <button
                      key={neighbor.id}
                      type="button"
                      onClick={() => setSelected(neighbor.id)}
                      onMouseEnter={() => setHoveredId(neighbor.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      className="group inline-flex items-center gap-1.5 rounded border border-border/80 bg-card/80 px-2 py-1 text-left text-[11px] transition-all hover:border-primary/60 hover:bg-primary/5"
                    >
                      <span
                        className="size-1.5 rounded-full"
                        style={{ backgroundColor: ACCENT_STROKE[neighbor.accent] }}
                      />
                      <span className="font-mono text-[9px] text-muted-foreground group-hover:text-primary">
                        {neighbor.code}
                      </span>
                      <span className="max-w-[170px] truncate text-foreground">
                        {neighbor.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="all-overview"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-primary">
                  Full Topology Active
                </p>
                <p className="text-sm text-muted-foreground">
                  {researchInterests.length} Research Domains · {projects.length} Systems ·{" "}
                  {publications.length} Publications — select any node above to inspect its subgraph.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {researchInterests.map(d => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelected(d.id)}
                    className="rounded border border-border bg-background/80 px-2.5 py-1 font-mono text-[10px] text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                  >
                    {d.code} · {d.shortTitle}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
