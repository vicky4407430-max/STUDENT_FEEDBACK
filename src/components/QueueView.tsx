import { useMemo, useState } from "react";
import { useStore } from "../store";
import type { Category, FeedbackItem, Sentiment, Status } from "../data";
import { MODEL_NAME, timeAgo } from "../data";
import { Counter, IconChevron, IconFlag, IconInbox, IconSearch, IconX, ScoreBadge, SentimentPill, StatusChip, sentimentSpine } from "./ui";

const CATEGORIES: ("All" | Category)[] = ["All", "Teaching", "Coursework", "Facilities", "Platform", "Curriculum", "Support"];
type SortKey = "newest" | "most-negative" | "confidence";

export function StatsStrip() {
  const { items } = useStore();
  const pending = items.filter((i) => i.status === "pending").length;
  const flagged = items.filter((i) => i.status === "flagged").length;
  const reviewed = items.filter((i) => i.status === "reviewed").length;
  const avg = items.reduce((a, i) => a + i.score, 0) / Math.max(1, items.length);
  const responded = items.filter((i) => i.replies.length > 0).length;
  const rate = Math.round((responded / Math.max(1, items.length)) * 100);

  const stats: { label: string; value: number; accent: string; note: string; fmt?: (n: number) => string; isAvg?: boolean }[] = [
    { label: "In queue", value: pending + flagged, accent: "text-gold-400", note: `${pending} pending · ${flagged} flagged` },
    { label: "Reviewed", value: reviewed, accent: "text-pos-400", note: "this term" },
    { label: "Avg sentiment", value: avg, accent: avg >= 0 ? "text-pos-400" : "text-neg-400", note: "pipeline mean", fmt: (n: number) => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n).toFixed(2), isAvg: true },
    { label: "Response rate", value: rate, accent: "text-py-300", note: `${responded}/${items.length} answered`, fmt: (n: number) => `${Math.round(n)}%` },
  ];

  return (
    <div className="grid grid-cols-2 divide-x divide-y divide-ink-700/70 overflow-hidden rounded-xl border border-ink-700/70 bg-ink-850/80 lg:grid-cols-4 lg:divide-y-0">
      {stats.map((s, i) => (
        <div key={s.label} className={`group relative px-5 py-4 transition-colors hover:bg-ink-800/70 ${i >= 2 ? "border-t border-ink-700/70 lg:border-t-0" : ""}`}>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-300">{s.label}</p>
          <p className={`mt-1 font-display text-3xl font-bold tabular-nums ${s.accent}`}>
            <Counter value={s.value} format={s.isAvg || s.fmt ? (n) => (s.fmt ?? ((x: number) => String(x)))(n) : undefined} />
          </p>
          <p className="mt-0.5 text-[11px] text-ink-300">{s.note}</p>
          <span className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-gold-400/70 transition-transform duration-300 group-hover:scale-x-100" />
        </div>
      ))}
    </div>
  );
}

function FilterPill({ active, onClick, children, count }: { active: boolean; onClick: () => void; children: React.ReactNode; count?: number }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-all duration-200 ${
        active
          ? "border-gold-400/70 bg-gold-400/12 text-gold-300 shadow-[0_0_14px_rgba(255,212,59,0.15)]"
          : "border-ink-700 bg-ink-850 text-ink-300 hover:border-ink-500 hover:text-ink-100"
      }`}
    >
      {children}
      {count !== undefined && <span className={`font-mono text-[10px] ${active ? "text-gold-400" : "text-ink-500"}`}>{count}</span>}
    </button>
  );
}

function Row({ item, selected, onSelect }: { item: FeedbackItem; selected: boolean; onSelect: () => void }) {
  const { toggleFlag } = useStore();
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect()}
      className={`row-in group relative flex cursor-pointer gap-0 overflow-hidden rounded-lg border transition-all duration-200 ${
        selected
          ? "border-gold-400/50 bg-ink-800/90 shadow-[0_0_0_1px_rgba(255,212,59,0.25),0_10px_30px_rgba(0,0,0,0.35)]"
          : "border-ink-700/70 bg-ink-850/70 hover:translate-x-1 hover:border-ink-500/80 hover:bg-ink-800/80"
      }`}
    >
      <span className={`w-1 shrink-0 ${sentimentSpine(item.sentiment)}`} />
      <div className="min-w-0 flex-1 px-4 py-3.5">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <span className="font-mono text-[11px] font-medium text-gold-400">{item.courseCode}</span>
          <span className="rounded bg-ink-750 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-ink-200">{item.category}</span>
          <SentimentPill s={item.sentiment} />
          {item.replies.length > 0 && (
            <span className="font-mono text-[10px] text-py-300">{item.replies.length} repl{item.replies.length === 1 ? "y" : "ies"}</span>
          )}
          <span className="ml-auto flex items-center gap-2">
            <ScoreBadge score={item.score} />
            <StatusChip s={item.status} />
          </span>
        </div>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-200">{item.text}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-300">
          <span className="font-mono">{item.studentId}</span>
          <span aria-hidden className="text-ink-500">·</span>
          <span>{item.channel}</span>
          <span aria-hidden className="text-ink-500">·</span>
          <span>{timeAgo(item.submittedAt)}</span>
          {item.flagReason && (
            <>
              <span aria-hidden className="text-ink-500">·</span>
              <span className="text-neg-400">{item.flagReason}</span>
            </>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleFlag(item.id);
            }}
            aria-label={item.status === "flagged" ? "Clear flag" : "Flag submission"}
            className={`ml-auto rounded p-1 transition-all duration-200 hover:scale-110 ${
              item.status === "flagged" ? "text-neg-400 hover:bg-neg-400/10" : "text-ink-500 hover:bg-ink-750 hover:text-neg-400"
            }`}
          >
            <IconFlag className="h-3.5 w-3.5" filled={item.status === "flagged"} />
          </button>
          <IconChevron className={`h-3.5 w-3.5 text-ink-500 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-gold-400 ${selected ? "text-gold-400" : ""}`} />
        </div>
      </div>
    </div>
  );
}

export function QueueView({ selectedId, onSelect }: { selectedId: string | null; onSelect: (id: string) => void }) {
  const { items } = useStore();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"All" | Status>("All");
  const [sentiment, setSentiment] = useState<"All" | Sentiment>("All");
  const [category, setCategory] = useState<"All" | Category>("All");
  const [sort, setSort] = useState<SortKey>("newest");

  const counts = useMemo(
    () => ({
      all: items.length,
      pending: items.filter((i) => i.status === "pending").length,
      flagged: items.filter((i) => i.status === "flagged").length,
      reviewed: items.filter((i) => i.status === "reviewed").length,
      pos: items.filter((i) => i.sentiment === "positive").length,
      neu: items.filter((i) => i.sentiment === "neutral").length,
      neg: items.filter((i) => i.sentiment === "negative").length,
    }),
    [items]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = items.filter((i) => {
      if (status !== "All" && i.status !== status) return false;
      if (sentiment !== "All" && i.sentiment !== sentiment) return false;
      if (category !== "All" && i.category !== category) return false;
      if (q) {
        const hay = `${i.text} ${i.course} ${i.courseCode} ${i.studentId} ${i.keywords.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    rows.sort((a, b) => {
      if (sort === "most-negative") return a.score - b.score;
      if (sort === "confidence") return b.confidence - a.confidence;
      return b.submittedAt - a.submittedAt;
    });
    return rows;
  }, [items, query, status, sentiment, category, sort]);

  const hasFilters = query !== "" || status !== "All" || sentiment !== "All" || category !== "All";

  return (
    <div className="space-y-5">
      <StatsStrip />

      {/* filter deck */}
      <div className="rounded-xl border border-ink-700/70 bg-ink-850/80 p-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="relative min-w-[220px] flex-1">
            <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="search text, course, student id, keywords…"
              className="w-full rounded-md border border-ink-700 bg-ink-900/80 py-2 pl-9 pr-3 font-mono text-xs text-ink-100 placeholder:text-ink-500 outline-none transition-all duration-200 focus:border-gold-400/60 focus:shadow-[0_0_0_3px_rgba(255,212,59,0.1)]"
            />
          </label>

          <div className="flex items-center gap-1.5">
            {(["All", "pending", "flagged", "reviewed"] as const).map((s) => (
              <FilterPill key={s} active={status === s} onClick={() => setStatus(s)} count={counts[s === "All" ? "all" : s]}>
                {s === "All" ? "All" : s[0].toUpperCase() + s.slice(1)}
              </FilterPill>
            ))}
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as "All" | Category)}
            className="rounded-md border border-ink-700 bg-ink-900/80 px-2.5 py-2 text-xs font-medium text-ink-200 outline-none transition-colors hover:border-ink-500 focus:border-gold-400/60"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c === "All" ? "All categories" : c}</option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="rounded-md border border-ink-700 bg-ink-900/80 px-2.5 py-2 text-xs font-medium text-ink-200 outline-none transition-colors hover:border-ink-500 focus:border-gold-400/60"
          >
            <option value="newest">Newest first</option>
            <option value="most-negative">Most negative</option>
            <option value="confidence">Highest confidence</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-ink-700/60 pt-3">
          <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">sentiment</span>
          {([
            ["All", "All", counts.all, "text-ink-200"],
            ["positive", "Positive", counts.pos, "text-pos-400"],
            ["neutral", "Neutral", counts.neu, "text-neu-400"],
            ["negative", "Negative", counts.neg, "text-neg-400"],
          ] as const).map(([val, label, count, tone]) => (
            <FilterPill key={val} active={sentiment === val} onClick={() => setSentiment(val)} count={count}>
              <span className={sentiment === val ? undefined : tone}>{label}</span>
            </FilterPill>
          ))}
          {hasFilters && (
            <button
              onClick={() => { setQuery(""); setStatus("All"); setSentiment("All"); setCategory("All"); }}
              className="ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-[11px] font-medium text-ink-300 transition-colors hover:bg-ink-750 hover:text-gold-300"
            >
              <IconX className="h-3 w-3" /> Clear filters
            </button>
          )}
          <span className="font-mono text-[11px] text-ink-500">{filtered.length} shown</span>
        </div>
      </div>

      {/* queue */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-ink-700 bg-ink-850/40 px-6 py-16 text-center">
          <span className="text-ink-500"><IconInbox className="h-10 w-10" /></span>
          <p className="mt-4 font-display text-lg font-semibold text-ink-200">Queue is clear at this filter depth</p>
          <p className="mt-1 max-w-sm text-sm text-ink-300">No submissions match the current query. Loosen a filter, or wait for the pipeline — new feedback arrives on its own.</p>
          {hasFilters && (
            <button
              onClick={() => { setQuery(""); setStatus("All"); setSentiment("All"); setCategory("All"); }}
              className="mt-5 rounded-md border border-gold-400/50 bg-gold-400/10 px-4 py-2 text-sm font-semibold text-gold-300 transition-all hover:bg-gold-400/20 hover:shadow-[0_0_18px_rgba(255,212,59,0.2)]"
            >
              Clear all filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((item) => (
            <Row key={item.id} item={item} selected={item.id === selectedId} onSelect={() => onSelect(item.id)} />
          ))}
        </div>
      )}

      <p className="pb-2 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">
        scored by {MODEL_NAME} · median latency 40ms
      </p>
    </div>
  );
}
