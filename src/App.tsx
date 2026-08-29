import { useEffect, useMemo, useState } from "react";
import { StoreProvider, useStore } from "./store";
import { QueueView } from "./components/QueueView";
import { DetailDrawer } from "./components/DetailDrawer";
import { AnalyticsView } from "./components/AnalyticsView";
import { ApiView } from "./components/ApiView";
import { IconChart, IconCode, IconInbox, LogoMark, ToastStack } from "./components/ui";

type View = "queue" | "analytics" | "api";

const GLYPHS = [
  { t: "def", l: 6, tp: 18, d: 0, dur: 17, o: 0.07, c: "#FFD43B" },
  { t: ">>>", l: 14, tp: 72, d: 4, dur: 21, o: 0.055, c: "#6FA8DC" },
  { t: "{ }", l: 24, tp: 40, d: 9, dur: 19, o: 0.06, c: "#8CA0C3" },
  { t: "yield", l: 33, tp: 84, d: 2, dur: 23, o: 0.05, c: "#FFD43B" },
  { t: "λ", l: 44, tp: 12, d: 7, dur: 18, o: 0.07, c: "#6FA8DC" },
  { t: "#", l: 55, tp: 66, d: 12, dur: 20, o: 0.06, c: "#8CA0C3" },
  { t: "for", l: 63, tp: 30, d: 5, dur: 16, o: 0.055, c: "#FFD43B" },
  { t: "[ : ]", l: 72, tp: 78, d: 1, dur: 22, o: 0.05, c: "#6FA8DC" },
  { t: "in", l: 81, tp: 20, d: 10, dur: 19, o: 0.06, c: "#8CA0C3" },
  { t: ":=", l: 88, tp: 55, d: 6, dur: 17, o: 0.065, c: "#FFD43B" },
  { t: "async", l: 94, tp: 36, d: 13, dur: 24, o: 0.05, c: "#6FA8DC" },
  { t: "0x2F", l: 50, tp: 44, d: 15, dur: 26, o: 0.045, c: "#8CA0C3" },
];

const VIEW_META: Record<View, { kicker: string; title: string; blurb: string }> = {
  queue: {
    kicker: "inbox · triage · respond",
    title: "Review queue",
    blurb: "Every submission the pipeline ingests lands here, scored and waiting for a human verdict.",
  },
  analytics: {
    kicker: "GET /api/stats/*",
    title: "Cohort analytics",
    blurb: "Aggregates recomputed on every PATCH — distribution, volume, and the course-level pulse.",
  },
  api: {
    kicker: "python 3.12 · fastapi",
    title: "Service & source",
    blurb: "The FastAPI service behind this console — read the pipeline, hit the endpoints, watch it answer.",
  },
};

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const iv = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(iv);
  }, []);
  return (
    <span className="font-mono text-xs tabular-nums text-ink-300">
      {now.toLocaleTimeString(undefined, { hour12: false })}
    </span>
  );
}

function Shell() {
  const { items, ingestLeft } = useStore();
  const [view, setView] = useState<View>("queue");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const openCount = items.filter((i) => i.status !== "reviewed").length;

  /* on wide screens, open straight into the first pending review */
  useEffect(() => {
    if (window.innerWidth >= 1280) {
      const first = items.find((i) => i.status === "pending") ?? items[0];
      if (first) setSelectedId(first.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nav: { key: View; label: string; icon: (p: { className?: string }) => JSX.Element; badge?: number }[] = useMemo(
    () => [
      { key: "queue", label: "Review queue", icon: IconInbox, badge: openCount },
      { key: "analytics", label: "Analytics", icon: IconChart },
      { key: "api", label: "Python API", icon: IconCode },
    ],
    [openCount]
  );

  const switchView = (v: View) => {
    setView(v);
    setSelectedId(null);
  };

  return (
    <div className="relative min-h-screen">
      {/* ambient background */}
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
        <div className="absolute inset-0 bg-dotgrid" />
        <div className="absolute -top-40 left-1/4 h-[480px] w-[620px] rounded-full bg-gold-400/[0.05] blur-[130px]" />
        <div className="absolute -right-32 top-1/3 h-[420px] w-[520px] rounded-full bg-py-500/[0.07] blur-[120px]" />
        <div className="absolute -bottom-40 left-8 h-[380px] w-[460px] rounded-full bg-neg-500/[0.04] blur-[120px]" />
        {GLYPHS.map((g, i) => (
          <span
            key={i}
            className="drift-glyph absolute font-mono text-lg font-bold select-none"
            style={{
              left: `${g.l}%`,
              top: `${g.tp}%`,
              color: g.c,
              "--g-dur": `${g.dur}s`,
              "--g-delay": `${g.d}s`,
              "--g-op": g.o,
            } as React.CSSProperties}
          >
            {g.t}
          </span>
        ))}
        <div className="noise-layer absolute inset-0" />
      </div>

      <div className="relative z-10 flex min-h-screen">
        {/* sidebar */}
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-ink-700/60 bg-ink-900/85 backdrop-blur-sm lg:flex">
          <div className="flex items-center gap-3 border-b border-ink-700/60 px-5 py-5">
            <LogoMark className="h-9 w-9" />
            <div>
              <p className="font-display text-lg font-bold leading-none text-ink-100">
                Py<span className="text-gold-400">Review</span>
              </p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-ink-500">feedback review sys</p>
            </div>
          </div>

          <nav className="flex-1 space-y-1 px-3 py-4">
            {nav.map((n) => {
              const active = view === n.key;
              const I = n.icon;
              return (
                <button
                  key={n.key}
                  onClick={() => switchView(n.key)}
                  className={`group flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                    active
                      ? "bg-gold-400/10 text-gold-300 shadow-[inset_0_0_0_1px_rgba(255,212,59,0.35)]"
                      : "text-ink-300 hover:bg-ink-800/80 hover:text-ink-100 hover:translate-x-0.5"
                  }`}
                >
                  <I className={`h-4.5 w-4.5 transition-colors ${active ? "text-gold-400" : "text-ink-500 group-hover:text-ink-200"}`} />
                  {n.label}
                  {n.badge !== undefined && n.badge > 0 && (
                    <span className={`ml-auto rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${active ? "bg-gold-400 text-ink-950" : "bg-ink-750 text-ink-200"}`}>
                      {n.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="space-y-3 border-t border-ink-700/60 px-4 py-4">
            <div className="flex items-center gap-2 rounded-lg border border-ink-700/70 bg-ink-850/70 px-3 py-2.5">
              <span className="live-dot h-2 w-2 shrink-0 rounded-full bg-pos-400" />
              <div className="min-w-0">
                <p className="font-mono text-[10px] leading-tight text-ink-200">ingest pipeline · live</p>
                <p className="font-mono text-[9px] leading-tight text-ink-500">{ingestLeft} buffered in pool</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold-400/40 bg-gold-400/10 font-mono text-xs font-bold text-gold-300">
                EO
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink-100">Dr. E. Okafor</p>
                <p className="font-mono text-[9px] uppercase tracking-wider text-ink-500">faculty reviewer</p>
              </div>
            </div>
            <p className="pt-1 font-mono text-[9px] leading-relaxed text-ink-500">
              py 3.12.4 · fastapi 0.115<br />console v1.4.2 · sqlite 3.45
            </p>
          </div>
        </aside>

        {/* main column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* header */}
          <header className="sticky top-0 z-30 border-b border-ink-700/60 bg-ink-900/85 backdrop-blur-md">
            <div className="flex items-center gap-4 px-4 py-3 sm:px-7">
              <span className="lg:hidden"><LogoMark className="h-8 w-8" /></span>
              <div className="hidden lg:block">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold-400">{VIEW_META[view].kicker}</p>
                <h1 className="font-display text-xl font-bold leading-tight text-ink-100">{VIEW_META[view].title}</h1>
              </div>

              <div className="ml-auto flex items-center gap-4">
                <span className="hidden items-center gap-2 rounded-md border border-ink-700 bg-ink-850/80 px-3 py-1.5 font-mono text-[10px] text-ink-300 md:flex">
                  <span className="live-dot h-1.5 w-1.5 rounded-full bg-pos-400" />
                  pipeline: live
                </span>
                <span className="hidden rounded-md border border-ink-700 bg-ink-850/80 px-3 py-1.5 font-mono text-[10px] text-ink-300 sm:block">
                  python 3.12 · uvicorn
                </span>
                <Clock />
              </div>
            </div>

            {/* mobile nav */}
            <div className="flex gap-1 border-t border-ink-700/50 px-4 py-2 lg:hidden">
              {nav.map((n) => {
                const active = view === n.key;
                const I = n.icon;
                return (
                  <button
                    key={n.key}
                    onClick={() => switchView(n.key)}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-md px-2 py-2 text-xs font-semibold transition-colors ${
                      active ? "bg-gold-400/12 text-gold-300" : "text-ink-300 hover:bg-ink-800"
                    }`}
                  >
                    <I className="h-4 w-4" />
                    {n.label.split(" ")[0]}
                    {n.badge !== undefined && n.badge > 0 && (
                      <span className="rounded-full bg-ink-750 px-1.5 font-mono text-[10px] text-gold-300">{n.badge}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </header>

          {/* content */}
          <main className="mx-auto w-full max-w-[1180px] flex-1 px-4 py-6 sm:px-7">
            <div className="mb-5 lg:hidden">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold-400">{VIEW_META[view].kicker}</p>
              <h1 className="font-display text-2xl font-bold text-ink-100">{VIEW_META[view].title}</h1>
            </div>
            <p className="sr-only">{VIEW_META[view].blurb}</p>

            <div key={view} className="row-in">
              {view === "queue" && <QueueView selectedId={selectedId} onSelect={setSelectedId} />}
              {view === "analytics" && <AnalyticsView />}
              {view === "api" && <ApiView />}
            </div>
          </main>

          <footer className="border-t border-ink-700/50 px-4 py-4 sm:px-7">
            <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-ink-500">
              <span>PyReview · student feedback review system · dept. of computer science</span>
              <span>
                <span className="text-gold-400/80">analyze()</span> runs locally · nothing leaves the room
              </span>
            </div>
          </footer>
        </div>
      </div>

      <DetailDrawer id={selectedId} onClose={() => setSelectedId(null)} />
      <ToastStack />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
