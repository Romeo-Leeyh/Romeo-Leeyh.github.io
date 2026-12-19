import { Button } from "@/components/ui/button";
import { Home, Network } from "lucide-react";
import { useLocation } from "wouter";

export default function NotFound() {
  const [, setLocation] = useLocation();

  return (
    <main className="flex min-h-[80vh] w-full items-center justify-center px-6 py-16">
      <div className="drafting-card w-full max-w-md rounded-lg p-8 text-center">
        <div className="mx-auto mb-5 flex size-12 items-center justify-center rounded-md border border-primary/40 bg-primary/10 text-primary">
          <Network className="size-6" />
        </div>
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          Error 404 · Disconnected Node
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight">Node Not Found</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          The route you requested is not connected to the current graph topology.
        </p>
        <div className="mt-6 flex justify-center">
          <Button onClick={() => setLocation("/")} className="gap-2 font-mono text-xs">
            <Home className="size-3.5" />
            Return to Graph Root
          </Button>
        </div>
      </div>
    </main>
  );
}
