import { useMemo } from "react";
import { useStore } from "../store";
import { WEEKLY_INTAKE, fmtScore } from "../data";
import { Donut, HBar, Reveal, Sparkline } from "./ui";

function Panel({ title, kicker, children, className }: { title: string; kicker: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-ink-700/70 bg-ink-850/80 p-5 ${className ?? ""}`}>
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold-400/90">{kicker}</p>
      <h3 className="mt-1 font-display text-lg font-bold text-ink-100">{title}</h3>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function AnalyticsView() {
  const { items } = useStore();

  const dist = useMemo(() => {
    const pos = items.filter((i) => i.sentiment === "positive").length;
    const neu = items.filter((i) => i.sentiment === "neutral").length;
    const neg = items.filter((i) => i.sentiment === "negative").length;
    return { pos, neu, neg, total: items.length };
  }, [items]);

  const byCategory = useMemo(() => {
    const cats = ["Teaching", "Coursework", "Facilities", "Platform", "Curriculum", "Support"] as const;
    return cats
      .map((c) => {
        const rows = items.filter((i) => i.category === c);
        const avg = rows.length ? rows.reduce((a, i) => a + i.score, 0) / rows.length : 0;
        return { category: c, count: rows.length, avg };
      })
      .filter((r) => r.count > 0)
      .sort((a, b) => b.count - a.count);
  }, [items]);

  const maxCat = Math.max(1, ...byCategory.map((c) => c.count));

  const keywords = useMemo(() => {
    const map = new Map<string, number>();
    items.forEach((i) => i.keywords.forEach((k) => map.set(k, (map.get(k) ?? 0) + 1)));
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
  }, [items]);

  const byCourse = useMemo(() => {
    const map = new Map<string, { code: string; name: string; count: number; sum: number; neg: number }>();
    items.forEach((i) => {
      const cur = map.get(i.courseCode) ?? { code: i.courseCode, name: i.course, count: 0, sum: 0, neg: 0 };
      cur.count += 1;
      cur.sum += i.score;
      if (i.sentiment === "negative") cur.neg += 1;
      map.set(i.courseCode, cur);
    });
    return [...map.values()]
      .map((c) => ({ ...c, avg: c.sum / c.count }))
      .sort((a, b) => a.avg - b.avg);
  }, [items]);

  const donutData = [
    { label: "Positive", value: dist.pos, color: "#3ECF8E" },
    { label: "Neutral", value: dist.neu, color: "#F5B84B" },
    { label: "Negative", value: dist.neg, color: "#F4645C" },
  ];

  return (
    <div className="space-y-5">
      <Reveal>
        <div className="grid gap-5 lg:grid-cols-5">
          {/* donut */}
          <Panel kicker="GET /api/stats/sentiment" title="Sentiment distribution" className="lg:col-span-2">
            <div className="flex items-center gap-6">
              <div className="relative shrink-0">
                <Donut data={donutData} />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-3xl font-bold text-ink-100">{dist.total}</span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-500">reports</span>
                </div>
              </div>
              <ul className="flex-1 space-y-2.5">
                {donutData.map((d) => (
                  <li key={d.label} className="flex items-center gap-2.5 text-sm">
                    <span className="h-2.5 w-2.5 rounded-sm" style={{ background: d.color }} />
                    <span className="text-ink-200">{d.label}</span>
                    <span className="ml-auto font-mono text-xs text-ink-300">{d.value}</span>
                    <span className="w-10 text-right font-mono text-[10px] text-ink-500">
                      {Math.round((d.value / Math.max(1, dist.total)) * 100)}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Panel>

          {/* category bars */}
          <Panel kicker="volume × category" title="Where feedback concentrates" className="lg:col-span-3">
            <ul className="space-y-3.5">
              {byCategory.map((c, i) => (
                <li key={c.category}>
                  <div className="mb-1.5 flex items-baseline gap-2.5">
                    <span className="w-24 shrink-0 text-sm font-medium text-ink-200">{c.category}</span>
                    <span className="font-mono text-xs text-ink-300">{c.count}</span>
                    <span className={`ml-auto font-mono text-xs tabular-nums ${c.avg > 0.15 ? "text-pos-400" : c.avg < -0.15 ? "text-neg-400" : "text-neu-400"}`}>
                      avg {fmtScore(c.avg)}
                    </span>
                  </div>
                  <HBar
                    pct={(c.count / maxCat) * 100}
                    delay={i * 90}
                    color={c.avg > 0.15 ? "#3ECF8E" : c.avg < -0.15 ? "#F4645C" : "#F5B84B"}
                  />
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </Reveal>

      <Reveal delay={100}>
        <Panel kicker="8-week window" title="Submissions ingested per week">
          <Sparkline data={WEEKLY_INTAKE} height={150} />
        </Panel>
      </Reveal>

      <Reveal delay={140}>
        <div className="grid gap-5 lg:grid-cols-5">
          {/* keywords */}
          <Panel kicker="extracted terms" title="Recurring keywords" className="lg:col-span-2">
            <div className="flex flex-wrap gap-2">
              {keywords.map(([k, n], i) => (
                <span
                  key={k}
                  className="inline-flex items-center gap-1.5 rounded-md border border-ink-700 bg-ink-800/80 px-2.5 py-1.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold-400/50"
                  style={{ fontSize: `${Math.min(15, 11 + n * 2)}px` }}
                >
                  <span className="font-medium text-ink-200">{k}</span>
                  <span className="font-mono text-[10px] text-gold-400">×{n}</span>
                  {i === 0 && <span className="h-1 w-1 rounded-full bg-gold-400" />}
                </span>
              ))}
            </div>
          </Panel>

          {/* course leaderboard */}
          <Panel kicker="avg score, ascending" title="Course pulse" className="lg:col-span-3">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ink-700/70 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">
                  <th className="pb-2 text-left font-medium">Course</th>
                  <th className="pb-2 text-center font-medium">Count</th>
                  <th className="pb-2 text-left font-medium pl-6">Avg sentiment</th>
                  <th className="pb-2 text-right font-medium">Neg.</th>
                </tr>
              </thead>
              <tbody>
                {byCourse.map((c) => {
                  const pct = ((c.avg + 1) / 2) * 100;
                  const tone = c.avg > 0.15 ? "#3ECF8E" : c.avg < -0.15 ? "#F4645C" : "#F5B84B";
                  return (
                    <tr key={c.code} className="group border-b border-ink-700/40 transition-colors last:border-0 hover:bg-ink-800/60">
                      <td className="py-2.5 pr-2">
                        <span className="font-mono text-[11px] text-gold-400">{c.code}</span>
                        <span className="ml-2 text-ink-200">{c.name}</span>
                      </td>
                      <td className="py-2.5 text-center font-mono text-xs text-ink-300">{c.count}</td>
                      <td className="py-2.5 pl-6">
                        <div className="flex items-center gap-2.5">
                          <div className="relative h-1.5 w-24 overflow-hidden rounded-full bg-ink-750">
                            <span className="absolute inset-y-0 left-1/2 w-px bg-ink-500/70" />
                            <span
                              className="absolute inset-y-0 rounded-full transition-all duration-700"
                              style={c.avg >= 0 ? { left: "50%", width: `${pct - 50}%`, background: tone } : { right: "50%", width: `${50 - pct}%`, background: tone }}
                            />
                          </div>
                          <span className="font-mono text-xs tabular-nums" style={{ color: tone }}>{fmtScore(c.avg)}</span>
                        </div>
                      </td>
                      <td className="py-2.5 text-right font-mono text-xs text-neg-400">{c.neg}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Panel>
        </div>
      </Reveal>

      <Reveal delay={180}>
        <p className="pb-2 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">
          aggregates refresh on every PATCH · served by /api/stats/*
        </p>
      </Reveal>
    </div>
  );
}
