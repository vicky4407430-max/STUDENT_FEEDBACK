import { useEffect, useRef, useState } from "react";
import { useStore } from "../store";
import { ENDPOINTS, PY_FILES } from "../data";
import { IconCopy, IconTerminal, Reveal, highlightPython, REDUCED } from "./ui";

type TermLine = { text: string; cls: string };

const METHOD_TONE: Record<string, string> = {
  GET: "bg-pos-400/12 text-pos-400 border-pos-400/40",
  POST: "bg-py-400/12 text-py-300 border-py-400/40",
  PATCH: "bg-neu-400/12 text-neu-400 border-neu-400/40",
};

function CodePanel() {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const file = PY_FILES[active];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(file.code);
    } catch {
      /* clipboard unavailable in some contexts */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const lines = file.code.split("\n");

  return (
    <div className="overflow-hidden rounded-xl border border-ink-700/70 bg-ink-900">
      {/* tab bar */}
      <div className="flex items-center gap-1 border-b border-ink-700/70 bg-ink-850/90 px-3 pt-2.5">
        {PY_FILES.map((f, i) => (
          <button
            key={f.name}
            onClick={() => setActive(i)}
            className={`relative rounded-t-md px-3.5 py-2 font-mono text-xs transition-colors duration-200 ${
              i === active ? "bg-ink-900 text-gold-300" : "text-ink-300 hover:text-ink-100"
            }`}
          >
            {f.name}
            {i === active && <span className="absolute inset-x-2 -bottom-px h-0.5 bg-gold-400" />}
          </button>
        ))}
        <span className="ml-auto hidden pb-1.5 font-mono text-[10px] text-ink-500 sm:block">
          {lines.length} lines · utf-8 · python 3.12
        </span>
      </div>

      {/* code body */}
      <div className="relative max-h-[460px] overflow-auto">
        <pre className="code-scroll-hint min-w-max px-0 py-4 font-mono text-[12.5px] leading-[1.65] text-ink-200">
          {lines.map((_, i) => (
            <div key={i} className="flex hover:bg-ink-800/50">
              <span className="w-12 shrink-0 select-none pr-4 text-right text-ink-500/70">{i + 1}</span>
              <code className="pr-8 whitespace-pre">{highlightPython(lines[i])}</code>
            </div>
          ))}
        </pre>
      </div>

      {/* footer */}
      <div className="flex items-center justify-between border-t border-ink-700/70 bg-ink-850/90 px-4 py-2.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">
          backend/{file.name}
        </span>
        <button
          onClick={copy}
          className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-[11px] font-medium transition-all duration-200 ${
            copied
              ? "border-pos-400/60 bg-pos-400/10 text-pos-400"
              : "border-ink-500 text-ink-300 hover:border-gold-400/60 hover:text-gold-300"
          }`}
        >
          <IconCopy className="h-3.5 w-3.5" />
          {copied ? "copied ✓" : "copy file"}
        </button>
      </div>
    </div>
  );
}

function EndpointTable() {
  return (
    <div className="overflow-hidden rounded-xl border border-ink-700/70 bg-ink-850/80">
      <div className="border-b border-ink-700/70 px-5 py-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold-400/90">openapi 3.1</p>
        <h3 className="mt-1 font-display text-lg font-bold text-ink-100">Endpoint reference</h3>
      </div>
      <ul className="divide-y divide-ink-700/50">
        {ENDPOINTS.map((e) => (
          <li key={e.method + e.path} className="group flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 transition-colors hover:bg-ink-800/60">
            <span className={`w-16 shrink-0 rounded border px-2 py-0.5 text-center font-mono text-[10px] font-bold ${METHOD_TONE[e.method]}`}>
              {e.method}
            </span>
            <code className="font-mono text-[13px] text-ink-100 transition-colors group-hover:text-gold-300">{e.path}</code>
            <span className="ml-auto hidden font-mono text-[10px] text-ink-500 sm:block">→ {e.status}</span>
            <span className="w-full pl-0 text-xs leading-relaxed text-ink-300 sm:w-auto sm:flex-1 sm:pl-0">{e.desc}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Terminal() {
  const { items, notify } = useStore();
  const [lines, setLines] = useState<TermLine[]>([
    { text: "# PyReview sandbox terminal — responses reflect the live queue state.", cls: "text-ink-500 italic" },
  ]);
  const [busy, setBusy] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const timeouts = useRef<number[]>([]);

  useEffect(() => () => timeouts.current.forEach((t) => window.clearTimeout(t)), []);
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: REDUCED ? "auto" : "smooth" });
  }, [lines]);

  const push = (batch: TermLine[], step = REDUCED ? 0 : 160) => {
    if (REDUCED || step === 0) {
      setLines((l) => [...l, ...batch]);
      setBusy(false);
      return;
    }
    batch.forEach((ln, i) => {
      const t = window.setTimeout(() => setLines((l) => [...l, ln]), (i + 1) * step);
      timeouts.current.push(t);
    });
    const done = window.setTimeout(() => setBusy(false), (batch.length + 1) * step);
    timeouts.current.push(done);
  };

  const pending = items.filter((i) => i.status === "pending").length;
  const flagged = items.filter((i) => i.status === "flagged").length;

  const runServer = () => {
    if (busy) return;
    setBusy(true);
    setLines([{ text: "$ uvicorn main:app --reload --port 8000", cls: "text-ink-100" }]);
    push([
      { text: "INFO:     Will watch for changes in these directories: ['/srv/pyreview']", cls: "text-ink-500" },
      { text: "INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)", cls: "text-pos-400" },
      { text: "INFO:     Started reloader process [41207] using WatchFiles", cls: "text-ink-500" },
      { text: "INFO:     sentiment.py loaded — lexicon 12 positive / 12 negative terms", cls: "text-py-300" },
      { text: "INFO:     Application startup complete.", cls: "text-pos-400" },
    ]);
  };

  const getPending = () => {
    if (busy) return;
    setBusy(true);
    push([
      { text: '$ curl -s "localhost:8000/api/feedback?status=pending"', cls: "text-ink-100" },
      { text: "HTTP/1.1 200 OK · application/json · 3ms", cls: "text-ink-500" },
      { text: `{"count": ${pending}, "flagged_elsewhere": ${flagged}, "queue": "reviewer:dr-okafor"}`, cls: "text-gold-300" },
    ]);
    notify("system", "GET /api/feedback → 200", `${pending} pending · ${flagged} flagged in live store`);
  };

  const postSample = () => {
    if (busy) return;
    setBusy(true);
    push([
      { text: "$ curl -s -X POST localhost:8000/api/feedback \\", cls: "text-ink-100" },
      { text: "    -d '{\"course_code\": \"CS 1101\", \"student_id\": \"STU-2049\",", cls: "text-ink-100" },
      { text: "         \"category\": \"Coursework\", \"text\": \"Bridge sets before week 4 fixed my recursion block — exactly what was missing.\"}'", cls: "text-ink-100" },
      { text: "HTTP/1.1 201 Created · application/json · 41ms", cls: "text-ink-500" },
      { text: '{"id": "fb-0202", "score": 0.62, "sentiment": "positive", "status": "pending"}', cls: "text-gold-300" },
    ]);
    notify("system", "POST /api/feedback → 201", "Sample payload validated against FeedbackIn schema");
  };

  return (
    <div className="overflow-hidden rounded-xl border border-ink-700/70 bg-ink-950">
      <div className="flex items-center gap-2 border-b border-ink-700/70 bg-ink-850/90 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-neg-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-neu-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-pos-400/80" />
        <span className="ml-2 flex items-center gap-1.5 font-mono text-[11px] text-ink-300">
          <IconTerminal className="h-3.5 w-3.5" /> pyreview — zsh · python 3.12.4
        </span>
        <span className="ml-auto font-mono text-[10px] text-ink-500">{lines.length} lines</span>
      </div>

      <div ref={bodyRef} className="h-64 overflow-y-auto px-4 py-3 font-mono text-[12px] leading-[1.75]">
        {lines.map((l, i) => (
          <div key={i} className={`term-line whitespace-pre-wrap break-all ${l.cls}`}>{l.text}</div>
        ))}
        <span className="term-caret inline-block h-3.5 w-2 translate-y-0.5 bg-gold-400" />
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-ink-700/70 bg-ink-850/90 px-4 py-3">
        <button
          onClick={runServer}
          className="rounded-md bg-gold-400 px-3.5 py-2 font-mono text-[11px] font-bold text-ink-950 transition-all duration-200 hover:bg-gold-300 hover:shadow-[0_0_18px_rgba(255,212,59,0.3)] active:scale-95"
        >
          $ uvicorn main:app --reload
        </button>
        <button
          onClick={getPending}
          className="rounded-md border border-pos-400/50 bg-pos-400/10 px-3.5 py-2 font-mono text-[11px] font-semibold text-pos-400 transition-all duration-200 hover:bg-pos-400/20 active:scale-95"
        >
          GET /api/feedback?status=pending
        </button>
        <button
          onClick={postSample}
          className="rounded-md border border-py-400/50 bg-py-500/10 px-3.5 py-2 font-mono text-[11px] font-semibold text-py-300 transition-all duration-200 hover:bg-py-500/20 active:scale-95"
        >
          POST sample payload
        </button>
        {busy && <span className="ml-auto font-mono text-[10px] text-ink-500">executing…</span>}
      </div>
    </div>
  );
}

export function ApiView() {
  return (
    <div className="space-y-5">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-3 rounded-xl border border-ink-700/70 bg-ink-850/80 px-5 py-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold-400/90">the pipeline, in source</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink-100">Python service behind this console</h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-300">
              FastAPI ingests submissions, runs <code className="font-mono text-py-300">sentiment.analyze()</code>, auto-flags
              anything below −0.60 and hands the queue to reviewers. The console you're using reads and writes through these endpoints.
            </p>
          </div>
          <div className="flex items-center gap-2 font-mono text-[10px] text-ink-500">
            <span className="rounded border border-ink-700 bg-ink-900 px-2 py-1">fastapi 0.115</span>
            <span className="rounded border border-ink-700 bg-ink-900 px-2 py-1">pydantic 2.9</span>
            <span className="rounded border border-ink-700 bg-ink-900 px-2 py-1">uvicorn 0.30</span>
          </div>
        </div>
      </Reveal>

      <Reveal delay={80}>
        <CodePanel />
      </Reveal>

      <Reveal delay={120}>
        <div className="grid gap-5 xl:grid-cols-2">
          <EndpointTable />
          <Terminal />
        </div>
      </Reveal>
    </div>
  );
}
